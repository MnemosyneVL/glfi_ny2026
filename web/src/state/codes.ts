import { config } from '../content/config';
import type { Entry } from '../games/types';
import type { EntryState } from './store';

// Box-code entry (engine spec 3.4), as pure functions.

export type CodeOutcome =
  | { kind: 'rescue' } // engine spec 12.3
  | { kind: 'solved' }
  | { kind: 'vaultEarly' }
  | { kind: 'wrongBox'; entryIndex: number } // first time: penalised
  | { kind: 'wrongAgain'; entryIndex: number } // already penalised: free
  | { kind: 'already'; entryIndex: number }
  | { kind: 'typo' };

export function normaliseCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z]/g, '');
}

/** The code that solves entry i: A1–A4 use the chest's (A5's) code. */
export function ownCodeOf(list: Entry[], i: number): string | undefined {
  const e = list[i];
  if (!e) return undefined;
  if (e.kind === 'chapter' && !e.code) return list.find((x) => x.kind === 'chapter' && x.code)?.code;
  return e.code;
}

/**
 * Classify an input against the entry `cur` (normally `progress`).
 * `progress` decides what counts as solved; `wrongSeen` is the list for `cur`.
 */
export function classifyCode(
  list: Entry[],
  input: string,
  cur: number,
  progress: number,
  wrongSeen: string[],
  rescueCode?: string,
): CodeOutcome {
  const code = normaliseCode(input);
  if (!code) return { kind: 'typo' };
  // the rescue code is checked before any box code
  if (rescueCode && code === normaliseCode(rescueCode) && cur < list.length) return { kind: 'rescue' };
  if (cur < list.length) {
    const own = ownCodeOf(list, cur);
    if (own && code === own) {
      return list[cur].code ? { kind: 'solved' } : { kind: 'vaultEarly' };
    }
  }
  const j = list.findIndex((e) => e.code === code);
  if (j < 0) return { kind: 'typo' };
  if (j < progress) return { kind: 'already', entryIndex: j };
  return wrongSeen.includes(code) ? { kind: 'wrongAgain', entryIndex: j } : { kind: 'wrongBox', entryIndex: j };
}

export interface CodeTarget {
  progress: number;
  entry: EntryState; // state of `cur`
  wrongSeen: string[]; // list for `cur`
}

/** Apply an outcome to the state of `cur` (mutates). Returns the new progress. */
export function applyCode(t: CodeTarget, outcome: CodeOutcome, cur: number, input: string): number {
  if (outcome.kind === 'solved') return Math.max(t.progress, cur + 1);
  if (outcome.kind === 'wrongBox') {
    t.wrongSeen.push(normaliseCode(input));
    t.entry.wrong = Math.min(config.wrongBoxCap, t.entry.wrong + 1) as EntryState['wrong'];
  }
  return t.progress;
}
