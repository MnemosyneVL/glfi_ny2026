import { describe, expect, it } from 'vitest';
import { makeCut, pieceOutline } from '../src/games/jigsaw/cut';

describe('jigsaw cut', () => {
  it('is identical for the same seed and different for another', () => {
    expect(makeCut(4, 4, 1111)).toEqual(makeCut(4, 4, 1111));
    expect(makeCut(4, 4, 1111)).not.toEqual(makeCut(4, 4, 1112));
  });
  it('has 24 inner edges within the spec ranges', () => {
    const c = makeCut(4, 4, 1111);
    const all = [...c.vertical.flat(), ...c.horizontal.flat()];
    expect(all).toHaveLength(24);
    for (const e of all) {
      expect(Math.abs(e.off)).toBeLessThanOrEqual(0.08);
      expect(e.size).toBeGreaterThanOrEqual(0.9);
      expect(e.size).toBeLessThanOrEqual(1.1);
    }
  });
  it('neighbouring pieces share the same edge curve', () => {
    const c = makeCut(4, 4, 1111);
    const a = pieceOutline(c, 1, 1, 100); // right edge = segments 3..5
    const b = pieceOutline(c, 2, 1, 100); // left edge = segments 9..11, reversed
    const right = a.slice(3, 6);
    const left = b.slice(9, 12).reverse().map(([s, c1, c2, e]) => [e, c2, c1, s]);
    expect(left).toEqual(right);
  });
  it('outer edges are straight', () => {
    const c = makeCut(4, 4, 1111);
    const corner = pieceOutline(c, 0, 0, 100);
    expect(corner[0]).toEqual([[0, 0], [0, 0], [100, 0], [100, 0]]); // top: one straight segment
  });
});
