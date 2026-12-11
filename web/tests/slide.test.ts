import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/games/jigsaw/cut';
import { distance, isSolved, moveOne, nextMove, shuffle, slide, SOLVED } from '../src/games/slide/logic';

describe('Day 22 slide puzzle', () => {
  it('200 shuffles are all solvable and at least 12 moves from solved', () => {
    const rnd = mulberry32(22);
    for (let i = 0; i < 200; i++) {
      const s = shuffle(rnd, 60, 12);
      expect(isSolved(s)).toBe(false);
      const d = distance(s);
      expect(d).toBeGreaterThanOrEqual(12); // reachable (>= 0) and far enough
    }
  });
  it("the solver's first move reduces the distance by one, all the way home", () => {
    let s = shuffle(mulberry32(5), 60, 12);
    let d = distance(s);
    while (d > 0) {
      const c = nextMove(s);
      s = moveOne(s, c);
      expect(distance(s)).toBe(d - 1);
      d--;
    }
    expect(s).toEqual(SOLVED);
  });
  it('a multi-tile slide equals the same single slides in sequence', () => {
    // gap at 8: tapping cell 6 slides 7 then 6
    expect(slide(SOLVED, 6)).toEqual(moveOne(moveOne(SOLVED, 7), 6));
    expect(slide(SOLVED, 2)).toEqual(moveOne(moveOne(SOLVED, 5), 2));
    expect(slide(SOLVED, 0)).toBeNull(); // not in the gap's row or column
  });
});
