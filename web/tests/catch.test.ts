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
