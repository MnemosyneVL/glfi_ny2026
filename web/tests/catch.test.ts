import { describe, expect, it } from 'vitest';
import { applyCatch, roundResult, slowFactor, targetFor } from '../src/games/catch/logic';

const cfg = { target: 20, easyTarget: 12 };

describe('Day 14 catch', () => {
  it('scores +1, +3 and −2, never below 0', () => {
    expect(applyCatch(5, 'flake')).toBe(6);
    expect(applyCatch(5, 'golden')).toBe(8);
    expect(applyCatch(5, 'coal')).toBe(3);
    expect(applyCatch(1, 'coal')).toBe(0);
    expect(applyCatch(0, 'coal')).toBe(0);
  });
  it('wins at 20, bonus at 35', () => {
    expect(roundResult(19, 20, 35)).toEqual({ won: false, bonus: false });
    expect(roundResult(20, 20, 35)).toEqual({ won: true, bonus: false });
    expect(roundResult(34, 20, 35)).toEqual({ won: true, bonus: false });
    expect(roundResult(35, 20, 35)).toEqual({ won: true, bonus: true });
  });
  it('easy mode needs 12', () => {
    expect(targetFor(true, cfg)).toBe(12);
    expect(targetFor(false, cfg)).toBe(20);
    expect(roundResult(12, targetFor(true, cfg), 35).won).toBe(true);
  });
  it('slows 8 % per lost round, never below 70 %', () => {
    expect(slowFactor(0)).toBe(1);
    expect(slowFactor(1)).toBeCloseTo(0.92);
    expect(slowFactor(3)).toBeCloseTo(0.76);
    for (let n = 0; n < 50; n++) expect(slowFactor(n)).toBeGreaterThanOrEqual(0.7);
    expect(slowFactor(10)).toBe(0.7);
  });
});

import { sweptCatch } from '../src/games/catch/logic';
describe('Day 14 revision 2: catching at the rim', () => {
  const rim = 300, mouth = 100;
  it('an item crossing the band inside the mouth is caught at the rim, not at the bottom', () => {
    expect(sweptCatch(280, 290, 110, mouth, 50, rim)).toBe(true); // just above the rim (within 14 px)
    expect(sweptCatch(250, 270, 110, mouth, 50, rim)).toBe(false); // still well above
    expect(sweptCatch(330, 345, 110, mouth, 50, rim)).toBe(false); // already below the band: missed
  });
  it('an item just outside the mouth is not caught', () => {
    expect(sweptCatch(290, 300, 126, mouth, 50, rim)).toBe(false);
    expect(sweptCatch(290, 300, 125, mouth, 50, rim)).toBe(true);
    expect(sweptCatch(290, 300, 132, mouth, 60, rim)).toBe(false);
    expect(sweptCatch(290, 300, 129, mouth, 60, rim)).toBe(true);
  });
  it('a fast item that jumps the whole band in one frame is still caught', () => {
    expect(sweptCatch(270, 340, 100, mouth, 50, rim)).toBe(true);
  });
});
