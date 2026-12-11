import { mulberry32 } from '../jigsaw/cut';

// Pipes board: generation and flow (design/puzzles/adventure.md, section 3).
// Directions: 0 = N, 1 = E, 2 = S, 3 = W. Rotation r turns a piece r quarter turns clockwise.

export type Kind = 'straight' | 'elbow' | 'tee';
export interface Cell {
  kind: Kind;
  rot: number;
}
export interface Board {
  cols: number;
  rows: number;
  cells: Cell[]; // row-major
  path: number[]; // cell indices of the solution path, kettle to valve
  solvedRot: Record<number, number[]>; // path cell -> rotations that solve it
}

const BASE: Record<Kind, number[]> = { straight: [0, 2], elbow: [0, 1], tee: [0, 1, 2] };
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

export function openings(c: Cell): number[] {
  return BASE[c.kind].map((d) => (d + c.rot) % 4);
}

/** Every cell reached by cocoa from the kettle (left side of the top-left cell). */
export function flow(b: Pick<Board, 'cols' | 'rows' | 'cells'>): { filled: Set<number>; solved: boolean } {
  const filled = new Set<number>();
  if (!openings(b.cells[0]).includes(3)) return { filled, solved: false };
  const queue = [0];
  filled.add(0);
  while (queue.length) {
    const i = queue.shift()!;
    const x = i % b.cols, y = Math.floor(i / b.cols);
    for (const d of openings(b.cells[i])) {
      const nx = x + DX[d], ny = y + DY[d];
      if (nx < 0 || ny < 0 || nx >= b.cols || ny >= b.rows) continue;
      const j = ny * b.cols + nx;
      if (filled.has(j)) continue;
      if (openings(b.cells[j]).includes((d + 2) % 4)) {
        filled.add(j);
        queue.push(j);
      }
    }
  }
  const last = b.cols * b.rows - 1;
  return { filled, solved: filled.has(last) && openings(b.cells[last]).includes(1) };
}

function rotationsFor(kind: Kind, need: number[]): number[] {
  const r: number[] = [];
  for (let rot = 0; rot < 4; rot++) {
    const o = openings({ kind, rot });
    if (need.every((d) => o.includes(d))) r.push(rot);
  }
  return r;
}

export function generateBoard(cols: number, rows: number, seed: number): Board {
  const rnd = mulberry32(seed);
  const pick = <T,>(a: T[]): T => a[Math.floor(rnd() * a.length)];
  const n = cols * rows;
  const end = n - 1;

  // 1. random self-avoiding path, 10 to 16 cells
  let path: number[] = [];
  for (let tries = 0; tries < 100000; tries++) {
    const p = [0];
    const seen = new Set([0]);
    while (p[p.length - 1] !== end && p.length <= 16) {
      const i = p[p.length - 1];
      const x = i % cols, y = Math.floor(i / cols);
      const next = [0, 1, 2, 3]
        .map((d) => [x + DX[d], y + DY[d]])
        .filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < cols && ny < rows)
        .map(([nx, ny]) => ny * cols + nx)
        .filter((j) => !seen.has(j));
      if (!next.length) break;
      const j = pick(next);
      p.push(j);
      seen.add(j);
    }
    if (p[p.length - 1] === end && p.length >= 10 && p.length <= 16) {
      path = p;
      break;
    }
  }

  const dirBetween = (a: number, b: number) => {
    const dx = (b % cols) - (a % cols), dy = Math.floor(b / cols) - Math.floor(a / cols);
    return [0, 1, 2, 3].find((d) => DX[d] === dx && DY[d] === dy)!;
  };
  // in/out openings of each path cell
  const need: Record<number, number[]> = {};
  path.forEach((c, k) => {
    const inn = k === 0 ? 3 : (dirBetween(path[k - 1], c) + 2) % 4;
    const out = k === path.length - 1 ? 1 : dirBetween(c, path[k + 1]);
    need[c] = [inn, out];
  });

  const cells: Cell[] = [];
  const kinds: Kind[] = ['straight', 'elbow', 'tee'];
  for (let i = 0; i < n; i++) cells.push({ kind: pick(kinds), rot: Math.floor(rnd() * 4) });

  // 2. path pieces in their solved rotation
  const onPath = new Set(path);
  for (const c of path) {
    const [a, b] = need[c];
    const kind: Kind = (a + 2) % 4 === b ? 'straight' : 'elbow';
    cells[c] = { kind, rot: rotationsFor(kind, need[c])[0] };
  }
  // three tees with an extra opening toward a free neighbour
  const candidates = path.filter((c) => {
    const x = c % cols, y = Math.floor(c / cols);
    return [0, 1, 2, 3].some((d) => {
      if (need[c].includes(d)) return false;
      const nx = x + DX[d], ny = y + DY[d];
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !onPath.has(ny * cols + nx);
    });
  });
  for (let k = 0; k < 3 && candidates.length; k++) {
    const c = candidates.splice(Math.floor(rnd() * candidates.length), 1)[0];
    const x = c % cols, y = Math.floor(c / cols);
    const extra = pick(
      [0, 1, 2, 3].filter((d) => {
        if (need[c].includes(d)) return false;
        const nx = x + DX[d], ny = y + DY[d];
        return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !onPath.has(ny * cols + nx);
      }),
    );
    cells[c] = { kind: 'tee', rot: rotationsFor('tee', [...need[c], extra])[0] };
  }
  const solvedRot: Record<number, number[]> = {};
  for (const c of path) solvedRot[c] = rotationsFor(cells[c].kind, need[c]);

  // 4. scramble the path cells out of every solving rotation
  const board: Board = { cols, rows, cells, path, solvedRot };
  for (let tries = 0; tries < 50; tries++) {
    for (const c of path) {
      const bad = [0, 1, 2, 3].filter((r) => !solvedRot[c].includes(r));
      cells[c].rot = pick(bad);
    }
    if (!flow(board).solved) break;
  }
  return board;
}

export function isSolvedRotation(b: Board, i: number): boolean {
  return !!b.solvedRot[i]?.includes(b.cells[i].rot);
}
