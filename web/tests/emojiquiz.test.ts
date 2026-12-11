import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { shuffledOptions } from '../src/games/quiz/logic';
import { stripeCount } from '../src/games/emojiquiz/cane';

const cfg = entries.find((e) => e.id === 'D21')!.gameConfig as { rounds: { emoji: string[]; answer: string; wrong: string[] }[]; seed: number };

describe('Day 21 emoji quiz', () => {
  it('six rounds, four distinct options, the answer among them after shuffling', () => {
    expect(cfg.rounds).toHaveLength(6);
    cfg.rounds.forEach((r, i) => {
      const options = [r.answer, ...r.wrong];
      expect(new Set(options).size).toBe(4);
      const { order, right } = shuffledOptions(0, 4, cfg.seed + i);
      expect(options[order[right]]).toBe(r.answer);
      expect(r.emoji).toHaveLength(4);
    });
  });
  it("no round's answer is one of its own wrong titles", () => {
    for (const r of cfg.rounds) expect(r.wrong).not.toContain(r.answer);
  });
  it('the cane has exactly six stripes', () => {
    expect(stripeCount()).toBe(6);
  });
});
