import { describe, expect, it } from 'vitest';
import { CHIMNEY_W, CLEAR_SKY, earnsBonus, EASY, makeCourse, NORMAL } from '../src/games/sleigh/logic';

describe('Day 23 sleigh course', () => {
  for (const [name, easy, rules] of [['normal', false, NORMAL], ['easy', true, EASY]] as const) {
    for (const H of [420, 320]) {
      it(`${name} mode at ${H} px: 500 chimneys keep the gaps, heights, clearance and star rules`, () => {
        const c = makeCourse(2323, 0, H);
        let prev = c.next(easy);
        for (let i = 0; i < 500; i++) {
          const cur = c.next(easy);
          const gap = cur.x - prev.x;
          expect(gap).toBeGreaterThanOrEqual(rules.minGap);
          expect(gap).toBeLessThanOrEqual(rules.maxGap);
          for (const ch of [prev, cur]) {
            expect(ch.roof).toBeGreaterThanOrEqual(40);
            expect(ch.roof).toBeLessThanOrEqual(90);
            expect(ch.h).toBeGreaterThanOrEqual(rules.minH);
            expect(ch.h).toBeLessThanOrEqual(rules.maxH);
            expect(H - ch.roof - ch.h).toBeGreaterThanOrEqual(CLEAR_SKY); // clear sky above the chimney
          }
          // the star: in the reachable band, between the chimneys, never above one, inside the sky
          const s = prev.star;
          expect(s.alt).toBeGreaterThanOrEqual(rules.starMin);
          expect(s.alt).toBeLessThanOrEqual(rules.starMax);
          expect(s.x).toBeGreaterThan(prev.x + CHIMNEY_W + 40);
          expect(s.x).toBeLessThan(cur.x - 40);
          expect(s.x).toBeGreaterThanOrEqual(cur.roofStart - (cur.x - prev.x)); // over prev's roof segment
          expect(s.x).toBeLessThan(cur.roofStart);
          expect(H - prev.roof - s.alt).toBeGreaterThanOrEqual(20);
          prev = cur;
        }
      });
    }
  }
  it('the same seed and attempt give the same course; another attempt differs', () => {
    const a = makeCourse(2323, 0, 420), b = makeCourse(2323, 0, 420), c = makeCourse(2323, 1, 420);
    const xa = [a.next(false), a.next(false)], xb = [b.next(false), b.next(false)], xc = [c.next(false), c.next(false)];
    expect(xa).toEqual(xb);
    expect(xa).not.toEqual(xc);
  });
  it('the bonus is lost after one bump', () => {
    expect(earnsBonus(0)).toBe(true);
    expect(earnsBonus(1)).toBe(false);
  });
});
