import { mulberry32 } from '../jigsaw/cut';

// Day 19 pure logic (design/puzzles/days16-19.md).

/** The fixed song: `length` voices from 0..voices-1, never the same one three times running. */
export function makeSequence(seed: number, length = 9, voices = 4): number[] {
  const rnd = mulberry32(seed);
  const seq: number[] = [];
  while (seq.length < length) {
    const v = Math.floor(rnd() * voices);
    const n = seq.length;
    if (n >= 2 && seq[n - 1] === v && seq[n - 2] === v) continue;
    seq.push(v);
  }
  return seq;
}

export type Press = 'right' | 'roundDone' | 'wrong';

/** She taps `voice` as note number `pos` (0-based) of round `round` (which plays the first `round` notes). */
export function press(seq: number[], round: number, pos: number, voice: number): Press {
  if (seq[pos] !== voice) return 'wrong';
  return pos === round - 1 ? 'roundDone' : 'right';
}

/** After a wrong tap: up to the target the same round replays; in the encore it ends kindly. */
export function afterWrong(round: number, target: number): { replayRound: number } | { endEncore: true } {
  return round <= target ? { replayRound: round } : { endEncore: true };
}

export function earnsBonus(roundsCompleted: number, bonusAt: number): boolean {
  return roundsCompleted >= bonusAt;
}
