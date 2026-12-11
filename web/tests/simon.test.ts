import { describe, expect, it } from 'vitest';
import { afterWrong, earnsBonus, makeSequence, press } from '../src/games/simon/logic';

describe('Day 19 choir', () => {
  it('the song is deterministic, 9 long, and never the same penguin three times running', () => {
    expect(makeSequence(1919)).toEqual(makeSequence(1919));
    for (let seed = 1; seed <= 300; seed++) {
      const s = makeSequence(seed);
      expect(s).toHaveLength(9);
      for (const v of s) expect(v >= 0 && v < 4).toBe(true);
      for (let i = 2; i < s.length; i++) expect(s[i] === s[i - 1] && s[i] === s[i - 2]).toBe(false);
    }
  });
  it('presses: right, round done, wrong', () => {
    const s = makeSequence(1919);
    expect(press(s, 3, 0, s[0])).toBe('right');
    expect(press(s, 3, 2, s[2])).toBe('roundDone');
    expect(press(s, 3, 1, (s[1] + 1) % 4)).toBe('wrong');
  });
  it('a wrong tap in rounds 1–6 keeps the round number', () => {
    for (let r = 1; r <= 6; r++) expect(afterWrong(r, 6)).toEqual({ replayRound: r });
    expect(afterWrong(7, 6)).toEqual({ endEncore: true });
  });
  it('the bonus needs all nine', () => {
    expect(earnsBonus(8, 9)).toBe(false);
    expect(earnsBonus(9, 9)).toBe(true);
  });
});
