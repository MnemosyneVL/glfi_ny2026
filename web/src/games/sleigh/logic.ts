import { mulberry32 } from '../jigsaw/cut';

// Day 23 pure logic: the course, generated on the fly from a seed (design/puzzles/days20-24.md).

export const CHIMNEY_W = 34;
export const CLEAR_SKY = 190;

export interface Chimney {
  x: number; // left edge, world px
  roof: number; // roof height above the canvas bottom for this segment (40..90)
  roofStart: number; // this roof segment runs from here to the next chimney's roofStart (40 px before each chimney)
  h: number; // chimney height above its roof
  star: { x: number; alt: number }; // the star after this chimney; alt = height above the roofline
}

export interface Rules { minGap: number; maxGap: number; minH: number; maxH: number; starMin: number; starMax: number }

export const NORMAL: Rules = { minGap: 260, maxGap: 380, minH: 50, maxH: 130, starMin: 90, starMax: 230 };
export const EASY: Rules = { ...NORMAL, maxH: 80, starMax: 160 };

export const PHYSICS = {
  normal: { speed: 120, gravity: 900 },
  easy: { speed: 90, gravity: 650 },
  lift: 1500,
  maxVy: 320,
};

/** A course for a seed and attempt; call next(easy) for each following chimney. `height` is the canvas height. */
export function makeCourse(seed: number, attempt: number, height: number, startX = 420) {
  const rnd = mulberry32(seed * 1000 + attempt);
  const between = (a: number, b: number) => a + rnd() * (b - a);
  let x = startX;
  return {
    next(easy: boolean): Chimney {
      const r = easy ? EASY : NORMAL;
      // roofs 40..90 px; on a short canvas (under 330 px) the roofs come down so the clear sky still fits
      const roof = Math.round(between(40, Math.max(40, Math.min(90, height - CLEAR_SKY - r.minH))));
      // at least CLEAR_SKY px of open sky above the chimney top
      const maxH = Math.max(r.minH, Math.min(r.maxH, height - roof - CLEAR_SKY));
      const h = Math.round(between(r.minH, maxH));
      const gap = Math.round(between(r.minGap, r.maxGap));
      // the star sits half-way to the next chimney, well clear of both
      const starMax = Math.min(r.starMax, height - roof - 40);
      const star = { x: x + CHIMNEY_W + (gap - CHIMNEY_W) / 2, alt: Math.round(between(r.starMin, Math.max(r.starMin, starMax))) };
      const c: Chimney = { x, roof, roofStart: x - 40, h, star };
      x += gap;
      return c;
    },
  };
}

/** Bonus: all ten stars with no bump. */
export function earnsBonus(bumps: number): boolean {
  return bumps === 0;
}
