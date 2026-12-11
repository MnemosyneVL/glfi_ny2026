// Seeded jigsaw cut. Pure geometry: the same seed always gives the same pieces.

export type Pt = [number, number];
export type Seg = [Pt, Pt, Pt, Pt]; // cubic bezier: start, c1, c2, end

export interface EdgeParams {
  dir: 1 | -1; // which neighbour the tab pokes into (+1: right/down, -1: left/up)
  off: number; // tab position offset along the edge, fraction of the cell (±0.08)
  size: number; // tab scale (0.9..1.1)
}

export interface Cut {
  cols: number;
  rows: number;
  // vertical[r][c]: edge between (c, r) and (c+1, r), c in 0..cols-2
  vertical: EdgeParams[][];
  // horizontal[r][c]: edge between (c, r) and (c, r+1), r in 0..rows-2
  horizontal: EdgeParams[][];
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCut(cols: number, rows: number, seed: number): Cut {
  const rnd = mulberry32(seed);
  const edge = (): EdgeParams => ({
    dir: rnd() < 0.5 ? 1 : -1,
    off: (rnd() * 2 - 1) * 0.08,
    size: 0.9 + rnd() * 0.2,
  });
  const vertical: EdgeParams[][] = [];
  const horizontal: EdgeParams[][] = [];
  for (let r = 0; r < rows; r++) {
    vertical.push([]);
    for (let c = 0; c < cols - 1; c++) vertical[r].push(edge());
  }
  for (let r = 0; r < rows - 1; r++) {
    horizontal.push([]);
    for (let c = 0; c < cols; c++) horizontal[r].push(edge());
  }
  return { cols, rows, vertical, horizontal };
}

/**
 * Bezier segments for one edge from A to B (board units, cell size `cell`).
 * The tab bulges along `normal` (unit vector) by about 22 % of the cell.
 */
export function edgeSegments(a: Pt, b: Pt, normal: Pt, p: EdgeParams | null, cell: number): Seg[] {
  if (!p) return [[a, a, b, b]];
  const t = 0.088 * p.size; // the bulge peaks at 2.5 t, about 22 % of the cell
  const o = p.off;
  // local (u along the edge 0..1, v outward in cell units)
  const local: Pt[] = [
    [0, 0],
    [0.2, 0],
    [0.5 + o + 0.02, -t * 0.6],
    [0.5 + o - t, t],
    [0.5 + o - 2 * t, 3 * t],
    [0.5 + o + 2 * t, 3 * t],
    [0.5 + o + t, t],
    [0.5 + o - 0.02, -t * 0.6],
    [0.8, 0],
    [1, 0],
  ];
  const n: Pt = [normal[0] * p.dir, normal[1] * p.dir];
  const map = ([u, v]: Pt): Pt => [
    a[0] + (b[0] - a[0]) * u + n[0] * v * cell,
    a[1] + (b[1] - a[1]) * u + n[1] * v * cell,
  ];
  const P = local.map(map);
  return [
    [P[0], P[1], P[2], P[3]],
    [P[3], P[4], P[5], P[6]],
    [P[6], P[7], P[8], P[9]],
  ];
}

function reverse(segs: Seg[]): Seg[] {
  return segs
    .slice()
    .reverse()
    .map(([s, c1, c2, e]) => [e, c2, c1, s] as Seg);
}

/** Closed outline of piece (col, row) in board coordinates, clockwise. */
export function pieceOutline(cut: Cut, col: number, row: number, cell: number): Seg[] {
  const x0 = col * cell, y0 = row * cell, x1 = x0 + cell, y1 = y0 + cell;
  // Each shared edge is defined once (left->right / top->bottom) with normal +x / +y.
  const hEdge = (r: number, c: number) => (r >= 0 && r < cut.rows - 1 ? cut.horizontal[r][c] : null);
  const vEdge = (r: number, c: number) => (c >= 0 && c < cut.cols - 1 ? cut.vertical[r][c] : null);
  const top = edgeSegments([x0, y0], [x1, y0], [0, 1], hEdge(row - 1, col), cell);
  const right = edgeSegments([x1, y0], [x1, y1], [1, 0], vEdge(row, col), cell);
  const bottom = reverse(edgeSegments([x0, y1], [x1, y1], [0, 1], hEdge(row, col), cell));
  const left = reverse(edgeSegments([x0, y0], [x0, y1], [1, 0], vEdge(row, col - 1), cell));
  return [...top, ...right, ...bottom, ...left];
}

/** Trace an outline into a canvas path (or Path2D), shifted by (dx, dy). */
export function tracePath(ctx: CanvasRenderingContext2D | Path2D, segs: Seg[], dx: number, dy: number) {
  ctx.moveTo(segs[0][0][0] + dx, segs[0][0][1] + dy);
  for (const [, c1, c2, e] of segs) {
    ctx.bezierCurveTo(c1[0] + dx, c1[1] + dy, c2[0] + dx, c2[1] + dy, e[0] + dx, e[1] + dy);
  }
  ctx.closePath();
}

/** Tab margin around a cell, as a fraction of the cell. */
export const TAB_MARGIN = 0.26;
