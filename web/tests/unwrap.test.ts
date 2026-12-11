import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { brush, GRID, paperShare, thresholds, type UnwrapConfig } from '../src/games/unwrap/logic';

const cfg = entries.find((e) => e.id === 'D25')!.gameConfig as UnwrapConfig;

describe('Day 25 Christmas Morning', () => {
  it('step thresholds in both modes', () => {
    expect(thresholds(cfg, false)).toEqual({ paper: 0.6, bubbles: 12, lidTaps: 5 });
    expect(thresholds(cfg, true)).toEqual({ paper: 0.3, bubbles: 6, lidTaps: 2 });
  });
  it('the coarse-grid share is 0 at the start and 1 when every cell is cleared', () => {
    const cleared = new Array(GRID * GRID).fill(false);
    expect(paperShare(cleared)).toBe(0);
    for (let y = 0; y <= 1; y += 0.02) for (let x = 0; x <= 1; x += 0.02) brush(cleared, x, y, 0.05);
    expect(paperShare(cleared)).toBe(1);
  });
  it('a brush clears only the cells under it', () => {
    const cleared = new Array(GRID * GRID).fill(false);
    brush(cleared, 0.5, 0.5, 0.08);
    const share = paperShare(cleared);
    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThan(0.1);
  });
});
