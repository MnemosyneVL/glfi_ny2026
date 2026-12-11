import { config } from '../content/config';
import type { Entry } from '../games/types';
import type { EntryState } from './store';

// Pure scoring functions (engine spec 3.2).

export type Rank = 'S' | 'A' | 'B';

export function baseFor(e: Pick<Entry, 'kind'>): number {
  return e.kind === 'day' ? config.points.day : config.points.chapter;
}

export function hintCostFor(hints: number): number {
  let c = 0;
  for (let i = 0; i < hints; i++) c += config.hintCost[i];
  return c;
}

export function rawScore(base: number, es: EntryState): number {
  return base - hintCostFor(es.hints) - es.wrong * config.wrongBoxCost;
}

/** "Worth X right now" for the current entry. */
export function available(base: number, es: EntryState): number {
  return Math.max(config.solvedFloor, rawScore(base, es));
}

export function entryScore(base: number, es: EntryState, solved: boolean): number {
  if (!solved) return 0;
  return Math.max(config.solvedFloor, rawScore(base, es)) + (es.bonus ? config.bonusPoints : 0);
}

export interface ScoredSave {
  progress: number;
  entries: EntryState[]; // in entry order
}

export function baseMax(list: Pick<Entry, 'kind'>[]): number {
  return list.reduce((a, e) => a + baseFor(e), 0);
}

export function totalScore(list: Pick<Entry, 'kind'>[], save: ScoredSave): number {
  let t = 0;
  list.forEach((e, i) => (t += entryScore(baseFor(e), save.entries[i], i < save.progress)));
  return t;
}

export function rankFor(total: number, max: number): Rank {
  if (total >= config.rank.S * max) return 'S';
  if (total >= config.rank.A * max) return 'A';
  return 'B';
}
