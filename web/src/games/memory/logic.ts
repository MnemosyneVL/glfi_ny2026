// Day 15 pure logic (design/puzzles/days12-15.md).

export interface MemoryState {
  faces: string[]; // face id per card position
  solved: boolean[];
  up: number[]; // face-up, not yet solved (0, 1 or 2 cards)
  misses: number;
}

export function makeDeck(faceIds: string[], pairs: number, rnd: () => number): string[] {
  const deck = faceIds.slice(0, pairs).flatMap((f) => [f, f]);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function newState(faces: string[]): MemoryState {
  return { faces, solved: faces.map(() => false), up: [], misses: 0 };
}

export type TapResult = 'ignored' | 'flip' | 'match' | 'miss';

/** Tap card i. Mutates the state. Taps are ignored while two unmatched cards are showing. */
export function tap(s: MemoryState, i: number): TapResult {
  if (s.up.length >= 2 || s.solved[i] || s.up.includes(i)) return 'ignored';
  s.up.push(i);
  if (s.up.length < 2) return 'flip';
  const [a, b] = s.up;
  if (s.faces[a] === s.faces[b]) {
    s.solved[a] = s.solved[b] = true;
    s.up = [];
    return 'match';
  }
  s.misses++;
  return 'miss';
}

/** After a miss has been shown: turn the two cards back. */
export function clearMiss(s: MemoryState) {
  s.up = [];
}

export function allSolved(s: MemoryState): boolean {
  return s.solved.every(Boolean);
}

export function earnsBonus(misses: number, maxMisses: number): boolean {
  return misses <= maxMisses;
}
