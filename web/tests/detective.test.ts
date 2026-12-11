import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { accuse, lookedAroundEnough, type DetectiveConfig } from '../src/games/detective/logic';

const cfg = entries.find((e) => e.id === 'D12')!.gameConfig as DetectiveConfig;

describe('Day 12 detective', () => {
  it('has exactly one culprit among the suspects', () => {
    expect(cfg.suspects.filter((s) => s.id === cfg.culprit)).toHaveLength(1);
    expect(cfg.suspects.filter((s) => accuse(cfg, s.id).correct)).toHaveLength(1);
  });
  it('every suspect has three questions', () => {
    for (const s of cfg.suspects) expect(s.questions).toHaveLength(3);
  });
  it('every wrong accusation has its own reply', () => {
    for (const s of cfg.suspects.filter((x) => x.id !== cfg.culprit)) {
      expect(cfg.wrongReplies[s.id]?.length).toBeGreaterThan(0);
      expect(accuse(cfg, s.id)).toEqual({ correct: false, reply: cfg.wrongReplies[s.id] });
    }
  });
  it('"Already?" until two clues are read and all three elves questioned', () => {
    const all = new Set(cfg.suspects.map((s) => s.id));
    expect(lookedAroundEnough(cfg, new Set(['plate']), all)).toBe(false);
    expect(lookedAroundEnough(cfg, new Set(['plate', 'mitten']), new Set(['bramble', 'dottie']))).toBe(false);
    expect(lookedAroundEnough(cfg, new Set(['plate', 'mitten']), all)).toBe(true);
  });
});
