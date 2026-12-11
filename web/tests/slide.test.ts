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

describe('Day 22 regression: every tile in the gap\'s row or column slides', () => {
  it('for all nine gap positions, tapping each other cell moves exactly the cells in the gap\'s row or column', () => {
    for (let gap = 0; gap < 9; gap++) {
      // a state with the gap at `gap`
      const s = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      [s[gap], s[8]] = [s[8], s[gap]];
      for (let cell = 0; cell < 9; cell++) {
        if (cell === gap) continue;
        const sameLine = Math.floor(cell / 3) === Math.floor(gap / 3) || cell % 3 === gap % 3;
        const next = slide(s, cell);
        if (!sameLine) {
          expect(next, `gap ${gap}, cell ${cell}`).toBeNull();
          continue;
        }
        expect(next, `gap ${gap}, cell ${cell}`).not.toBeNull();
        // the tapped tile moved one step toward the gap, and the gap is now where the tile was
        expect(next!.indexOf(8)).toBe(cell);
        // only cells on the line between the tap and the gap changed
        const lo = Math.min(cell, gap), hi = Math.max(cell, gap), step = Math.floor(cell / 3) === Math.floor(gap / 3) ? 1 : 3;
        const between = new Set<number>();
        for (let k = lo; k <= hi; k += step) between.add(k);
        for (let k = 0; k < 9; k++) if (!between.has(k)) expect(next![k]).toBe(s[k]);
      }
    }
  });
  it('the invisible ninth tile never catches taps (the bottom-right tile bug)', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync(new URL('../src/games/slide/slide.css', import.meta.url), 'utf8');
    expect(css).toMatch(/\.sl-ninth \{[^}]*pointer-events: none/);
  });
});

import { CELL_KEYS, reindeerCell } from '../src/games/slide/art';
import { pictureSolved } from '../src/games/slide/logic';
describe('Day 22 revision 4: every tile is unmistakable', () => {
  it('every pair of cells differs in at least 25 % of its pixels', () => {
    const cells = Array.from({ length: 9 }, (_, i) => reindeerCell(i % 3, Math.floor(i / 3)).rows.join(''));
    for (let a = 0; a < 9; a++)
      for (let b = a + 1; b < 9; b++) {
        let diff = 0;
        for (let k = 0; k < 256; k++) if (cells[a][k] !== cells[b][k]) diff++;
        expect(diff / 256, `cells ${a} and ${b}`).toBeGreaterThanOrEqual(0.25);
      }
  });
  it('the solved check accepts a swap of two cells only if their pixels are identical', () => {
    const solved = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    expect(pictureSolved(solved, CELL_KEYS)).toBe(true);
    const swapped = [1, 0, 2, 3, 4, 5, 6, 7, 8];
    expect(pictureSolved(swapped, CELL_KEYS)).toBe(false);
    // with two identical-looking tiles, swapping them counts as solved
    const keys = [...CELL_KEYS];
    keys[1] = keys[0];
    expect(pictureSolved(swapped, keys)).toBe(true);
  });
});
