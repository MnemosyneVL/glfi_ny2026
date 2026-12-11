import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { checkAnswer, type LogicConfig } from '../src/games/logic/logic';

const cfg = entries.find((e) => e.id === 'D20')!.gameConfig as LogicConfig;
const perms = <T,>(a: T[]): T[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
type Sol = Record<string, { colour: string; gift: string }>;

// The four clues as predicates.
const clues: ((s: Sol) => boolean)[] = [
  (s) => Object.values(s).every((v) => v.colour !== 'blue' || v.gift === 'kite'),
  (s) => s.fizzwick.gift !== 'yoyo' && s.fizzwick.gift !== 'kite',
  (s) => Object.values(s).every((v) => v.gift !== 'yoyo' || v.colour === 'green'),
  (s) => s.bramble.colour !== 'green',
];
const extra = (s: Sol) => s.dottie.colour !== 'red';

describe('Day 20 elf logic', () => {
  it('exactly one of the 36 assignments satisfies the four clues, and it is the solution', () => {
    const ids = ['bramble', 'fizzwick', 'dottie'];
    const ok: Sol[] = [];
    let n = 0;
    for (const cs of perms(['red', 'green', 'blue']))
      for (const gs of perms(['yoyo', 'kite', 'drum'])) {
        n++;
        const s: Sol = Object.fromEntries(ids.map((id, i) => [id, { colour: cs[i], gift: gs[i] }]));
        if (clues.every((c) => c(s))) ok.push(s);
      }
    expect(n).toBe(36);
    expect(ok).toHaveLength(1);
    expect(ok[0]).toEqual(cfg.solution);
    expect(extra(cfg.solution)).toBe(true);
  });
  it('check messages', () => {
    expect(checkAnswer(cfg, {}).kind).toBe('unset');
    const dup = { bramble: { colour: 'red', gift: 'kite' }, fizzwick: { colour: 'red', gift: 'drum' }, dottie: { colour: 'green', gift: 'yoyo' } };
    expect(checkAnswer(cfg, dup).kind).toBe('duplicate');
    const wrong = { bramble: { colour: 'red', gift: 'drum' }, fizzwick: { colour: 'blue', gift: 'kite' }, dottie: { colour: 'green', gift: 'yoyo' } };
    expect(checkAnswer(cfg, wrong)).toEqual({ kind: 'wrong', right: 1, wrongElves: ['bramble', 'fizzwick'] });
    expect(checkAnswer(cfg, cfg.solution).kind).toBe('right');
  });
});
