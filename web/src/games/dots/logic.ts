// Day 24 pure logic: Pip's Fairy Lights (design/puzzles/days20-24.md, revision 2).

export type Pt = [number, number]; // 0..100 grid, x right, y down

/** Index of the nearest bulb within `radius` grid units of (x, y), or -1. */
export function nearestBulb(points: Pt[], x: number, y: number, radius: number): number {
  let best = -1, bestD = Infinity;
  points.forEach(([px, py], i) => {
    const d = Math.hypot(px - x, py - y);
    if (d <= radius && d < bestD) { best = i; bestD = d; }
  });
  return best;
}

/** A tap on bulb `index` when `lit` bulbs are already on: only the next number counts. */
export function tapBulb(lit: number, index: number): 'next' | 'other' {
  return index === lit ? 'next' : 'other';
}

/** The smallest distance between any two bulbs, in grid units. */
export function minSpacing(points: Pt[]): number {
  let m = Infinity;
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++) m = Math.min(m, Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]));
  return m;
}
