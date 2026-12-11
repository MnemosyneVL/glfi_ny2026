import { describe, expect, it } from 'vitest';
import { ALPHABET, crc16, decodeMessages, decodeSave, encodeSave, formatCode, type SaveData } from '../src/state/savecode';
import type { EntryState } from '../src/state/store';

const N = 20;
const all = (e: EntryState, progress: number): SaveData => ({ progress, entries: Array.from({ length: N }, () => ({ ...e })) });
// chapters (the first five) never carry a bonus in version 2
const daysBonus = (s: SaveData): SaveData => ({ ...s, entries: s.entries.map((e, i) => (i < 5 ? { ...e, bonus: false } : e)) });
const roundTrip = (s: SaveData) => {
  const code = encodeSave(s);
  expect(code).toHaveLength(24);
  for (const ch of code) expect(ALPHABET).toContain(ch);
  const r = decodeSave(code);
  expect(r.ok).toBe(true);
  if (r.ok) expect(r.save).toEqual(s);
  return code;
};

function rng(seed: number) {
  let a = seed;
  return () => ((a = (a * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
}

describe('save code', () => {
  it('CRC-16/CCITT-FALSE check value', () => {
    expect(crc16([...'123456789'].map((c) => c.charCodeAt(0)))).toBe(0x29b1);
  });

  it('round-trips an empty game', () => {
    roundTrip(all({ hints: 0, wrong: 0, bonus: false }, 0));
  });

  it('round-trips everything solved with nothing used', () => {
    roundTrip(all({ hints: 0, wrong: 0, bonus: false }, 20));
  });

  it('round-trips everything solved with 3 hints + 3 wrong + bonus everywhere', () => {
    roundTrip(daysBonus(all({ hints: 3, wrong: 3, bonus: true }, 20)));
  });

  it('round-trips random states', () => {
    const r = rng(42);
    for (let k = 0; k < 50; k++) {
      const s: SaveData = {
        progress: Math.floor(r() * 21),
        entries: Array.from({ length: N }, () => ({
          hints: Math.floor(r() * 4) as EntryState['hints'],
          wrong: Math.floor(r() * 4) as EntryState['wrong'],
          bonus: r() < 0.3,
        })),
      };
      roundTrip(daysBonus(s));
    }
  });

  it('rejects any single changed character', () => {
    const r = rng(7);
    const codes = [
      encodeSave(all({ hints: 0, wrong: 0, bonus: false }, 0)),
      encodeSave(daysBonus(all({ hints: 3, wrong: 3, bonus: true }, 20))),
      encodeSave({ progress: 6, entries: Array.from({ length: N }, (_, i) => ({ hints: (i % 4) as 0, wrong: ((i * 7) % 4) as 0, bonus: i % 3 === 0 })) }),
    ];
    for (const code of codes) {
      for (let i = 0; i < 24; i++) {
        for (let t = 0; t < 31; t++) {
          const ch = ALPHABET[(ALPHABET.indexOf(code[i]) + 1 + t) % 32];
          const bad = code.slice(0, i) + ch + code.slice(i + 1);
          expect(decodeSave(bad).ok, `${bad} should fail`).toBe(false);
        }
      }
      void r;
    }
  });

  it('accepts O/I/L, lower case, spaces and dashes', () => {
    // Find a code that contains 0 and 1 so the look-alike mapping is exercised.
    const r = rng(3);
    let code = '';
    for (let k = 0; k < 2000 && !(code.includes('0') && code.includes('1')); k++) {
      code = encodeSave({
        progress: Math.floor(r() * 21),
        entries: Array.from({ length: N }, () => ({ hints: Math.floor(r() * 4) as 0, wrong: Math.floor(r() * 4) as 0, bonus: r() < 0.5 })),
      });
    }
    expect(code).toMatch(/0/);
    expect(code).toMatch(/1/);
    const messy = formatCode(code).replace(/0/g, 'O').replace(/1/g, (_, i: number) => (i % 2 ? 'I' : 'l')).toLowerCase().replace(/-/g, ' - ');
    const r1 = decodeSave(messy);
    const r2 = decodeSave(code);
    expect(r1.ok).toBe(true);
    expect(r1).toEqual(r2);
    expect(decodeSave(formatCode(code)).ok).toBe(true);
  });

  it('gives a distinct error per failure', () => {
    const code = encodeSave(all({ hints: 0, wrong: 0, bonus: false }, 0));
    expect(decodeSave(code.slice(1))).toEqual({ ok: false, error: 'length' });
    expect(decodeSave('U' + code.slice(1))).toEqual({ ok: false, error: 'char' });
    expect(decodeSave((code[0] === '2' ? '3' : '2') + code.slice(1))).toEqual({ ok: false, error: 'checksum' });
  });

  const handMade = (version: number) => {
    // a code with a valid CRC and the given version, built by hand
    const bits: number[] = [];
    const push = (v: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
    push(version, 4); push(0, 5); push(0, 80); push(0, 15);
    const bytes: number[] = [];
    for (let i = 0; i < 104; i += 8) bytes.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    push(crc16(bytes), 16);
    let code = '';
    for (let i = 0; i < 120; i += 5) code += ALPHABET[parseInt(bits.slice(i, i + 5).join(''), 2)];
    return code;
  };
  it('reports a newer version', () => {
    expect(decodeSave(handMade(3))).toEqual({ ok: false, error: 'version' });
  });
  it('rejects version 1 codes as old', () => {
    expect(decodeSave(handMade(1))).toEqual({ ok: false, error: 'old' });
    expect(decodeSave('2000-0000-0000-0000-0000-0FNR')).toEqual({ ok: false, error: 'old' }); // the old empty-game code
    expect(decodeMessages.old).toBe('That code is from an older version of the game. Ask {me} for help.');
  });
});
