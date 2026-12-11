import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { available, baseMax, entryScore, rankFor, totalScore } from '../src/state/scoring';
import { syntheticSave } from '../src/ui/results';

const es = (hints: number, wrong: number, bonus = false) => ({ hints: hints as 0, wrong: wrong as 0, bonus });

describe('scoring', () => {
  it('base maximum is 1700', () => {
    expect(baseMax(entries)).toBe(1700);
  });
  it('hint costs are cumulative 10, 10, 20', () => {
    expect(entryScore(100, es(1, 0), true)).toBe(90);
    expect(entryScore(100, es(2, 0), true)).toBe(80);
    expect(entryScore(100, es(3, 0), true)).toBe(60);
  });
  it('wrong boxes cost 50 each and the solved floor is 10', () => {
    expect(entryScore(100, es(0, 1), true)).toBe(50);
    expect(entryScore(100, es(0, 2), true)).toBe(10);
    expect(entryScore(100, es(3, 3), true)).toBe(10);
    expect(entryScore(60, es(1, 1), true)).toBe(10);
    expect(available(100, es(3, 3))).toBe(10);
    expect(available(100, es(1, 0))).toBe(90);
  });
  it('bonus adds 10 on top of the floor', () => {
    expect(entryScore(100, es(0, 0, true), true)).toBe(110);
    expect(entryScore(100, es(3, 3, true), true)).toBe(20);
  });
  it('unsolved scores 0, even with a bonus flag', () => {
    expect(entryScore(100, es(0, 0, true), false)).toBe(0);
    expect(entryScore(100, es(2, 1), false)).toBe(0);
  });
  it('rank boundaries at exactly 85 % and 65 %', () => {
    expect(rankFor(1445, 1700)).toBe('S'); // 0.85 * 1700
    expect(rankFor(1444, 1700)).toBe('A');
    expect(rankFor(1105, 1700)).toBe('A'); // 0.65 * 1700
    expect(rankFor(1104, 1700)).toBe('B');
    expect(rankFor(0, 1700)).toBe('B');
    expect(rankFor(1800, 1700)).toBe('S');
  });
  it('total sums solved entries only', () => {
    const save = { progress: 2, entries: entries.map(() => es(0, 0)) };
    expect(totalScore(entries, save)).toBe(120);
  });
  it('GM synthetic saves land on their rank', () => {
    for (const r of ['B', 'A', 'S'] as const) {
      expect(rankFor(totalScore(entries, syntheticSave(r)), 1700)).toBe(r);
    }
  });
});
