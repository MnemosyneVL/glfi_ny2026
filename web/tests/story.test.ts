import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { allPaths, ratingFor, referencedScenes, type StoryConfig } from '../src/games/story/logic';
import { fillVars } from '../src/ui/dom';

const cfg = entries.find((e) => e.id === 'D16')!.gameConfig as StoryConfig;

describe('Day 16 story', () => {
  it('every referenced scene exists', () => {
    for (const id of referencedScenes(cfg)) expect(cfg.scenes[id], id).toBeDefined();
  });
  it('every path from S1 reaches S6', () => {
    const paths = allPaths(cfg);
    expect(paths.length).toBe(81); // 3 x 3 x 3 x 3
    for (const p of paths) expect(p.scenes[p.scenes.length - 1]).toBe('S6');
  });
  it('the chaos of every path is between 3 and 9', () => {
    for (const p of allPaths(cfg)) {
      expect(p.chaos).toBeGreaterThanOrEqual(3);
      expect(p.chaos).toBeLessThanOrEqual(9);
    }
  });
  it('ratings', () => {
    expect(ratingFor(cfg, 3)).toBe('Practically tidy.');
    expect(ratingFor(cfg, 4)).toBe('Practically tidy.');
    expect(ratingFor(cfg, 5)).toBe('A triumph.');
    expect(ratingFor(cfg, 7)).toBe('A triumph.');
    expect(ratingFor(cfg, 9)).toBe('Legendary. The fire brigade sends its regards.');
  });
});

describe('placeholder capitalisation', () => {
  it('capitalises a substituted name only at the start of a sentence', () => {
    expect(fillVars('{me} is late.', { me: 'your favourite person' })).toBe('Your favourite person is late.');
    expect(fillVars('Ooh. {me} is going to hear about that.', { me: 'your favourite person' })).toBe('Ooh. Your favourite person is going to hear about that.');
    expect(fillVars('Ask {me} about it.', { me: 'your favourite person' })).toBe('Ask your favourite person about it.');
    expect(fillVars('Psst, {name}!', { name: 'sam' })).toBe('Psst, sam!');
  });
});
