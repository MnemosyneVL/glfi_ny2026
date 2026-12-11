import type { EntryId } from '../games/types';
import { entries } from '../content/entries';

// The only module that touches localStorage. Key 'glfi.v1' (engine spec 3.1).

export interface EntryState {
  hints: 0 | 1 | 2 | 3;
  wrong: 0 | 1 | 2 | 3;
  bonus: boolean;
}

export interface GameState {
  progress: number;
  entries: Record<EntryId, EntryState>;
  local: {
    wrongSeen: Record<EntryId, string[]>;
    earlyOk: EntryId[];
    muted: boolean;
    started: boolean;
    introSeen: boolean;
  };
}

export const STORAGE_KEY = 'glfi.v1';

export function freshEntryState(): EntryState {
  return { hints: 0, wrong: 0, bonus: false };
}

export function freshState(): GameState {
  const es = {} as Record<EntryId, EntryState>;
  const ws = {} as Record<EntryId, string[]>;
  for (const e of entries) {
    es[e.id] = freshEntryState();
    ws[e.id] = [];
  }
  return { progress: 0, entries: es, local: { wrongSeen: ws, earlyOk: [], muted: false, started: false, introSeen: false } };
}

const int03 = (v: unknown): 0 | 1 | 2 | 3 =>
  (typeof v === 'number' && v >= 0 && v <= 3 ? Math.floor(v) : 0) as 0 | 1 | 2 | 3;

/** Parse stored JSON leniently; anything unusable becomes a fresh state. */
export function parseState(raw: string | null): GameState {
  const s = freshState();
  if (!raw) return s;
  try {
    const o = JSON.parse(raw);
    if (!o || typeof o !== 'object') return s;
    if (typeof o.progress === 'number' && o.progress >= 0 && o.progress <= entries.length) {
      s.progress = Math.floor(o.progress);
    } else return freshState();
    for (const e of entries) {
      const v = o.entries?.[e.id];
      if (v) s.entries[e.id] = { hints: int03(v.hints), wrong: int03(v.wrong), bonus: !!v.bonus };
      const w = o.local?.wrongSeen?.[e.id];
      if (Array.isArray(w)) s.local.wrongSeen[e.id] = w.filter((x: unknown) => typeof x === 'string');
    }
    if (Array.isArray(o.local?.earlyOk)) {
      s.local.earlyOk = o.local.earlyOk.filter((x: unknown) => entries.some((e) => e.id === x));
    }
    s.local.muted = !!o.local?.muted;
    s.local.started = !!o.local?.started;
    s.local.introSeen = !!o.local?.introSeen;
    return s;
  } catch {
    return freshState();
  }
}

export function cloneState(s: GameState): GameState {
  return JSON.parse(JSON.stringify(s));
}

function storage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadState(): GameState {
  return parseState(storage()?.getItem(STORAGE_KEY) ?? null);
}

export function saveState(s: GameState): void {
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: nothing we can do */
  }
}

/**
 * A "session" is the state an entry screen works on: the real save, or an
 * in-memory sandbox copy for GM play. `commit()` persists only the real one.
 */
export interface Session {
  state: GameState;
  sandbox: boolean;
  commit(): void;
}

let realState: GameState | null = null;

export function realSession(): Session {
  if (!realState) realState = loadState();
  const session: Session = {
    get state() {
      return realState!;
    },
    set state(v: GameState) {
      realState = v;
    },
    sandbox: false,
    commit() {
      saveState(realState!);
    },
  };
  return session;
}

export function sandboxSession(progress: number): Session {
  const s = freshState();
  s.progress = progress;
  s.local.started = true;
  s.local.introSeen = true;
  s.local.muted = realSession().state.local.muted;
  return { state: s, sandbox: true, commit() {} };
}
