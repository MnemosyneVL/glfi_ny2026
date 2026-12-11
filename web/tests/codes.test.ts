import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { applyCode, classifyCode, normaliseCode } from '../src/state/codes';

const idx = (id: string) => entries.findIndex((e) => e.id === id);
const D11 = idx('D11'), D12 = idx('D12'), A2 = idx('A2'), A5 = idx('A5');

describe('code entry outcomes (engine spec 3.4)', () => {
  it('normalises input', () => {
    expect(normaliseCode(' fr-o st! ')).toBe('FROST');
  });

  it("own code on a box entry solves it", () => {
    expect(classifyCode(entries, 'frost', D11, D11, [])).toEqual({ kind: 'solved' });
    expect(classifyCode(entries, 'SLEIGH', A5, A5, [])).toEqual({ kind: 'solved' });
    const t = { progress: D11, entry: { hints: 0 as const, wrong: 0 as const, bonus: false }, wrongSeen: [] };
    expect(applyCode(t, { kind: 'solved' }, D11, 'FROST')).toBe(D11 + 1);
  });

  it("the chest's code during A1–A4 is 'vault early', no penalty", () => {
    const o = classifyCode(entries, 'SLEIGH', A2, A2, []);
    expect(o).toEqual({ kind: 'vaultEarly' });
    const t = { progress: A2, entry: { hints: 0 as const, wrong: 0 as const, bonus: false }, wrongSeen: [] as string[] };
    expect(applyCode(t, o, A2, 'SLEIGH')).toBe(A2);
    expect(t.entry.wrong).toBe(0);
    expect(t.wrongSeen).toEqual([]);
  });

  it('a later box is a wrong box, penalised once per code, capped at 3', () => {
    const t = { progress: D11, entry: { hints: 0 as 0 | 1 | 2 | 3, wrong: 0 as 0 | 1 | 2 | 3, bonus: false }, wrongSeen: [] as string[] };
    const o1 = classifyCode(entries, 'cocoa', D11, D11, t.wrongSeen);
    expect(o1).toEqual({ kind: 'wrongBox', entryIndex: D12 });
    applyCode(t, o1, D11, 'cocoa');
    expect(t.entry.wrong).toBe(1);
    expect(t.wrongSeen).toEqual(['COCOA']);
    const o2 = classifyCode(entries, 'COCOA', D11, D11, t.wrongSeen);
    expect(o2).toEqual({ kind: 'wrongAgain', entryIndex: D12 });
    applyCode(t, o2, D11, 'COCOA');
    expect(t.entry.wrong).toBe(1);
    for (const c of ['TINSEL', 'GINGER', 'MERRY', 'COMET']) applyCode(t, classifyCode(entries, c, D11, D11, t.wrongSeen), D11, c);
    expect(t.entry.wrong).toBe(3);
    expect(t.wrongSeen).toHaveLength(5);
  });

  it('a later box during the adventure is a wrong box too', () => {
    expect(classifyCode(entries, 'FROST', A2, A2, [])).toEqual({ kind: 'wrongBox', entryIndex: D11 });
  });

  it('an already solved code is "already", no penalty', () => {
    expect(classifyCode(entries, 'FROST', D12, D12, [])).toEqual({ kind: 'already', entryIndex: D11 });
    expect(classifyCode(entries, 'SLEIGH', D12, D12, [])).toEqual({ kind: 'already', entryIndex: A5 });
  });

  it('anything else is a typo', () => {
    expect(classifyCode(entries, 'FROSTY', D11, D11, [])).toEqual({ kind: 'typo' });
    expect(classifyCode(entries, '', D11, D11, [])).toEqual({ kind: 'typo' });
    expect(classifyCode(entries, '12345', D11, D11, [])).toEqual({ kind: 'typo' });
  });

  it('with everything solved, every code is "already"', () => {
    expect(classifyCode(entries, 'TOASTY', 20, 20, [])).toEqual({ kind: 'already', entryIndex: idx('D25') });
    expect(classifyCode(entries, 'ICICLE', 20, 20, [])).toEqual({ kind: 'already', entryIndex: idx('D24') });
  });
});

describe('rescue code (engine spec 12.3)', () => {
  it('is checked before box codes, on any unsolved entry, in any letter case', () => {
    expect(classifyCode(entries, 'mayday', D11, D11, [], 'MAYDAY')).toEqual({ kind: 'rescue' });
    expect(classifyCode(entries, 'May-Day', A2, A2, [], 'MAYDAY')).toEqual({ kind: 'rescue' });
    expect(classifyCode(entries, 'MAYDAY', D11, D11, [])).toEqual({ kind: 'typo' }); // without the rescue code configured
  });
  it('is not a box code and does nothing once everything is solved', () => {
    expect(entries.some((e) => e.code === 'MAYDAY')).toBe(false);
    expect(classifyCode(entries, 'MAYDAY', entries.length, entries.length, [], 'MAYDAY')).toEqual({ kind: 'typo' });
  });
});
