// Day 25 pure logic: Christmas Morning (design/puzzles/days20-24.md, revision 3).

export interface Steps { paper: number; bubbles: number; lidTaps: number }
export interface UnwrapConfig extends Steps { easy: Steps }

export function thresholds(cfg: UnwrapConfig, easy: boolean): Steps {
  return easy ? cfg.easy : { paper: cfg.paper, bubbles: cfg.bubbles, lidTaps: cfg.lidTaps };
}

export const GRID = 20; // the paper is measured on a coarse 20 x 20 grid

/** Share of the paper removed: cleared cells over all cells. */
export function paperShare(cleared: boolean[]): number {
  return cleared.filter(Boolean).length / cleared.length;
}

/**
 * Clear every grid cell whose centre lies inside a round brush at (x, y) with radius r,
 * all in 0..1 units of the present's width. Mutates `cleared`; returns how many cells changed.
 */
export function brush(cleared: boolean[], x: number, y: number, r: number): number {
  let n = 0;
  for (let gy = 0; gy < GRID; gy++)
    for (let gx = 0; gx < GRID; gx++) {
      const i = gy * GRID + gx;
      if (cleared[i]) continue;
      const cx = (gx + 0.5) / GRID, cy = (gy + 0.5) / GRID;
      if ((cx - x) ** 2 + (cy - y) ** 2 <= r * r) { cleared[i] = true; n++; }
    }
  return n;
}
