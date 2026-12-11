// Day 22 pure logic: the 3 x 3 sliding puzzle and its breadth-first solver.
// A state lists the tile in each cell; tile 8 is the gap. Solved = [0..8].

export type State = number[];
export const N = 3;
export const GAP = 8;
export const SOLVED: State = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export const isSolved = (s: State) => s.every((v, i) => v === i);

/**
 * Solved means the picture is right (days20-24 revision 4): every cell shows what the
 * finished picture has there. `keys[t]` is the pixel content of tile t; tiles that look
 * identical are interchangeable.
 */
export function pictureSolved(s: State, keys: string[]): boolean {
  return s.every((tile, pos) => keys[tile] === keys[pos]);
}

/** Cells next to the gap (single-tile moves). */
export function neighbours(s: State): number[] {
  const g = s.indexOf(GAP);
  const r = Math.floor(g / N), c = g % N;
  const out: number[] = [];
  if (r > 0) out.push(g - N);
  if (r < N - 1) out.push(g + N);
  if (c > 0) out.push(g - 1);
  if (c < N - 1) out.push(g + 1);
  return out;
}

/** Move the tile in `cell` into the gap (must be next to it). */
export function moveOne(s: State, cell: number): State {
  const g = s.indexOf(GAP);
  const t = [...s];
  [t[g], t[cell]] = [t[cell], t[g]];
  return t;
}

/**
 * Tap a cell in the gap's row or column: that tile and every tile between it and
 * the gap slide one step. Returns null for any other cell.
 */
export function slide(s: State, cell: number): State | null {
  const g = s.indexOf(GAP);
  const gr = Math.floor(g / N), gc = g % N, r = Math.floor(cell / N), c = cell % N;
  if (cell === g || (r !== gr && c !== gc)) return null;
  const step = r === gr ? (c > gc ? 1 : -1) : (r > gr ? N : -N);
  let cur = s;
  for (let k = g + step; ; k += step) {
    cur = moveOne(cur, k);
    if (k === cell) break;
  }
  return cur;
}

// ---- ranking permutations so the whole state space fits one typed array ----
const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
export function rank(s: State): number {
  let r = 0;
  for (let i = 0; i < 9; i++) {
    let smaller = 0;
    for (let j = i + 1; j < 9; j++) if (s[j] < s[i]) smaller++;
    r += smaller * FACT[8 - i];
  }
  return r;
}

let table: Int8Array | null = null;
/** Distance of every reachable state from solved (BFS once; 181 440 states). -1 = unreachable. */
export function distances(): Int8Array {
  if (table) return table;
  const d = new Int8Array(362880).fill(-1);
  const queue: State[] = [SOLVED];
  d[rank(SOLVED)] = 0;
  for (let head = 0; head < queue.length; head++) {
    const s = queue[head];
    const ds = d[rank(s)];
    for (const cell of neighbours(s)) {
      const t = moveOne(s, cell);
      const k = rank(t);
      if (d[k] < 0) { d[k] = ds + 1; queue.push(t); }
    }
  }
  table = d;
  return d;
}

export function distance(s: State): number {
  return distances()[rank(s)];
}

/** The cell whose tile should move next on a shortest path, or -1 if solved. */
export function nextMove(s: State): number {
  const ds = distance(s);
  if (ds <= 0) return -1;
  return neighbours(s).find((cell) => distance(moveOne(s, cell)) === ds - 1) ?? -1;
}

export function shuffle(rnd: () => number, moves = 60, minDistance = 12): State {
  for (;;) {
    let s = SOLVED;
    let prevGap = -1;
    for (let i = 0; i < moves; i++) {
      const opts = neighbours(s).filter((c) => c !== prevGap); // never undo the previous move
      const cell = opts[Math.floor(rnd() * opts.length)];
      prevGap = s.indexOf(GAP);
      s = moveOne(s, cell);
    }
    if (!isSolved(s) && distance(s) >= minDistance) return s;
  }
}
