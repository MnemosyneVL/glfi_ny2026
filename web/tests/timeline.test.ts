import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/games/jigsaw/cut';
import { isNext, shuffleOrder } from '../src/games/timeline/logic';

describe('Day 24 timeline', () => {
  it('only the next card in order is accepted', () => {
    expect(isNext(0, 0)).toBe(true);
    expect(isNext(0, 1)).toBe(false);
    expect(isNext(3, 3)).toBe(true);
    expect(isNext(3, 2)).toBe(false);
    expect(isNext(3, 5)).toBe(false);
  });
  it('the shuffle never starts already in order', () => {
    const rnd = mulberry32(24);
    for (let i = 0; i < 2000; i++) {
      const o = shuffleOrder(6, rnd);
      expect([...o].sort()).toEqual([0, 1, 2, 3, 4, 5]);
      expect(o).not.toEqual([0, 1, 2, 3, 4, 5]);
    }
    // even a random source that always returns "keep in place" is reshuffled until it isn't
    let k = 0;
    const sticky = () => (k++ < 5 ? 0.9999 : 0);
    expect(shuffleOrder(6, sticky)).not.toEqual([0, 1, 2, 3, 4, 5]);
  });
});
