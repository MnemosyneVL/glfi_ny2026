import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { decode, encode } from '../src/games/cipher/logic';

const plain = 'LOOK FOR THE SNOWMAN';

describe('Day 17 cipher', () => {
  it('encode then decode at the right shift returns the plain text, for all 26 shifts', () => {
    for (let s = 0; s < 26; s++) expect(decode(encode(plain, s), s)).toBe(plain);
  });
  it('decoding at a wrong shift never gives the plain text', () => {
    for (let s = 0; s < 26; s++) {
      for (let k = 0; k < 26; k++) if (k !== s) expect(decode(encode(plain, s), k)).not.toBe(plain);
    }
  });
  it('the two configured lines round-trip', () => {
    const c = entries.find((e) => e.id === 'D17')!.gameConfig as { lines: { text: string; shift: number }[] };
    for (const l of c.lines) {
      expect(encode(l.text, l.shift)).not.toBe(l.text);
      expect(decode(encode(l.text, l.shift), l.shift)).toBe(l.text);
    }
    expect(encode('TURN', 3)).toBe('WXUQ');
  });
});
