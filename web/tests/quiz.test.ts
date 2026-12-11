import { describe, expect, it } from 'vitest';
import { easyKeep, litLetters, shuffledOptions } from '../src/games/quiz/logic';

describe('Day 13 quiz', () => {
  it('the seeded shuffle keeps track of the right option', () => {
    const tops = new Set<number>();
    for (let q = 0; q < 8; q++) {
      for (let answer = 0; answer < 4; answer++) {
        const { order, right } = shuffledOptions(answer, 4, 1313 + q);
        expect([...order].sort()).toEqual([0, 1, 2, 3]);
        expect(order[right]).toBe(answer);
      }
      tops.add(shuffledOptions(0, 4, 1313 + q).right);
    }
    expect(tops.size).toBeGreaterThan(1); // the right answer is not always on top
  });
  it('is the same on every visit', () => {
    expect(shuffledOptions(0, 4, 1313)).toEqual(shuffledOptions(0, 4, 1313));
  });
  it('letters light after questions 2, 4, 6 and 8', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map((d) => litLetters(d, 8, 4))).toEqual([0, 1, 1, 2, 2, 3, 3, 4]);
  });
  it('easy mode keeps one wrong option, never the right one', () => {
    for (let s = 0; s < 50; s++) {
      const k = easyKeep(2, 4, s);
      expect(k).not.toBe(2);
      expect(k).toBeGreaterThanOrEqual(0);
      expect(k).toBeLessThan(4);
    }
  });
});

import { tileTexts } from '../src/games/quiz/logic';
describe('Day 13: the unlit letters are not readable', () => {
  it('before any answer the tiles show none of the word\'s letters', () => {
    const tiles = tileTexts('BELL', 0);
    expect(tiles).toEqual(['?', '?', '?', '?']);
    for (const ch of 'BEL') expect(tiles.join('')).not.toContain(ch);
  });
  it('a tile shows its letter only once it lights', () => {
    expect(tileTexts('BELL', 1)).toEqual(['B', '?', '?', '?']);
    expect(tileTexts('BELL', 4)).toEqual(['B', 'E', 'L', 'L']);
  });
});
