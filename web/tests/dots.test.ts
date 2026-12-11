import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { minSpacing, nearestBulb, tapBulb, type Pt } from '../src/games/dots/logic';

const cfg = entries.find((e) => e.id === 'D24')!.gameConfig as { points: Pt[]; outline: number };

describe("Day 24 fairy lights", () => {
  it('only the next number is accepted', () => {
    expect(tapBulb(0, 0)).toBe('next');
    expect(tapBulb(0, 1)).toBe('other');
    expect(tapBulb(7, 7)).toBe('next');
    expect(tapBulb(7, 8)).toBe('other');
    expect(tapBulb(7, 3)).toBe('other');
  });
  it('no two bulbs are closer than 10 grid units', () => {
    expect(minSpacing(cfg.points)).toBeGreaterThanOrEqual(10);
  });
  it('the outline has 16 points and the jewels 3', () => {
    expect(cfg.outline).toBe(16);
    expect(cfg.points.length - cfg.outline).toBe(3);
  });
  it('a tap counts for the nearest bulb within the radius', () => {
    expect(nearestBulb(cfg.points, 19, 80, 8)).toBe(0);
    expect(nearestBulb(cfg.points, 50, 40, 8)).toBe(-1);
  });
});
