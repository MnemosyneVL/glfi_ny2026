import { describe, expect, it } from 'vitest';
import { FACE_IDS } from '../src/games/memory/art';
import { clearMiss, earnsBonus, makeDeck, newState, tap } from '../src/games/memory/logic';
import { mulberry32 } from '../src/games/jigsaw/cut';

describe('Day 15 memory', () => {
  it('the deck has exactly two of each of the eight faces', () => {
    const deck = makeDeck(FACE_IDS, 8, mulberry32(7));
    expect(deck).toHaveLength(16);
    const counts = new Map<string, number>();
    for (const f of deck) counts.set(f, (counts.get(f) ?? 0) + 1);
    expect(counts.size).toBe(8);
    for (const n of counts.values()) expect(n).toBe(2);
  });
  it('a mismatch counts a miss, a match does not', () => {
    const s = newState(['a', 'b', 'a', 'b']);
    expect(tap(s, 0)).toBe('flip');
    expect(tap(s, 1)).toBe('miss');
    expect(s.misses).toBe(1);
    expect(tap(s, 2)).toBe('ignored'); // two unmatched cards showing
    clearMiss(s);
    expect(tap(s, 0)).toBe('flip');
    expect(tap(s, 2)).toBe('match');
    expect(s.misses).toBe(1);
    expect(s.solved).toEqual([true, false, true, false]);
    expect(tap(s, 0)).toBe('ignored'); // solved
  });
  it('tapping the same card twice does nothing', () => {
    const s = newState(['a', 'a']);
    tap(s, 0);
    expect(tap(s, 0)).toBe('ignored');
  });
  it('bonus with 6 misses or fewer', () => {
    expect(earnsBonus(6, 6)).toBe(true);
    expect(earnsBonus(7, 6)).toBe(false);
    expect(earnsBonus(0, 6)).toBe(true);
  });
  it('none of the card faces is a box motif', () => {
    const motifs = ['key', 'moon', 'mitten', 'bell', 'snowflake', 'tree', 'candle', 'snowman', 'gift', 'note', 'stocking', 'candycane', 'reindeer', 'star', 'heart'];
    for (const f of FACE_IDS) expect(motifs).not.toContain(f);
  });
});
