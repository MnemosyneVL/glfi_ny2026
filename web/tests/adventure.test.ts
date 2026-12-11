import { describe, expect, it } from 'vitest';
import { entries } from '../src/content/entries';
import { compassDirection, hiddenWord, normaliseAnswer, pollyAnswer, pollyTells } from '../src/games/adventure/logic';
import { flow, generateBoard, isSolvedRotation, type Board, type Cell } from '../src/games/adventure/pipes-logic';

const cfg = <T,>(id: string) => entries.find((e) => e.id === id)!.gameConfig as T;

describe('A1 hidden word', () => {
  it('the bracketed letters spell the answer', () => {
    const c = cfg<{ lines: string[]; answer: string }>('A1');
    expect(hiddenWord(c.lines)).toBe(c.answer);
    expect(c.answer).toBe('COMPASS');
  });
  it('answers are compared upper-cased, A–Z and 0–9 only', () => {
    expect(normaliseAnswer(' com-pass! ')).toBe('COMPASS');
    expect(normaliseAnswer('5 8 6')).toBe('586');
  });
});

describe('A2 pipes', () => {
  it('seeds 1 to 200: solvable, never solved at the start, path 10–16 cells, three tees', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const b = generateBoard(5, 5, seed);
      expect(b.path.length).toBeGreaterThanOrEqual(10);
      expect(b.path.length).toBeLessThanOrEqual(16);
      expect(b.path[0]).toBe(0);
      expect(b.path[b.path.length - 1]).toBe(24);
      expect(flow(b).solved, `seed ${seed} starts solved`).toBe(false);
      for (const i of b.path) expect(isSolvedRotation(b, i)).toBe(false);
      for (const i of b.path) b.cells[i].rot = b.solvedRot[i][0];
      expect(flow(b).solved, `seed ${seed} unsolvable`).toBe(true);
    }
  });
  it('the shipped board (seed 205) has three tees on its path', () => {
    const b = generateBoard(5, 5, 205);
    expect(b.path.filter((i) => b.cells[i].kind === 'tee').length).toBe(3);
  });

  // brute force: repeat "a cell is filled if a filled neighbour faces it with matching openings" until stable
  const OPEN: Record<Cell['kind'], number[]> = { straight: [0, 2], elbow: [0, 1], tee: [0, 1, 2] };
  const open = (c: Cell) => OPEN[c.kind].map((d) => (d + c.rot) % 4);
  function brute(b: Pick<Board, 'cols' | 'rows' | 'cells'>) {
    const f = new Array(b.cells.length).fill(false);
    f[0] = open(b.cells[0]).includes(3);
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < b.cells.length; i++) {
        if (f[i]) continue;
        const x = i % b.cols, y = Math.floor(i / b.cols);
        const nb: [number, number, number][] = [[x, y - 1, 0], [x + 1, y, 1], [x, y + 1, 2], [x - 1, y, 3]];
        for (const [nx, ny, d] of nb) {
          if (nx < 0 || ny < 0 || nx >= b.cols || ny >= b.rows) continue;
          const j = ny * b.cols + nx;
          if (f[j] && open(b.cells[i]).includes(d) && open(b.cells[j]).includes((d + 2) % 4)) { f[i] = true; changed = true; }
        }
      }
    }
    return f;
  }
  const mk = (cells: [Cell['kind'], number][]) => ({ cols: 3, rows: 3, cells: cells.map(([kind, rot]) => ({ kind, rot })) });
  const boards = [
    // straight across the top, down the right: solved
    mk([['straight', 1], ['straight', 1], ['elbow', 2], ['tee', 0], ['elbow', 0], ['straight', 0], ['elbow', 1], ['straight', 1], ['elbow', 0]]),
    // kettle side closed: nothing filled
    mk([['straight', 0], ['straight', 1], ['elbow', 2], ['tee', 0], ['elbow', 0], ['straight', 0], ['elbow', 1], ['straight', 1], ['straight', 1]]),
    // a tee branch
    mk([['tee', 1], ['straight', 1], ['elbow', 3], ['elbow', 0], ['tee', 2], ['straight', 0], ['straight', 0], ['elbow', 1], ['straight', 1]]),
  ];
  it('flow agrees with a brute-force check on hand-made boards', () => {
    for (const b of boards) {
      const { filled } = flow(b);
      const bf = brute(b);
      bf.forEach((v, i) => expect(filled.has(i), `cell ${i}`).toBe(v));
    }
    for (let seed = 1; seed <= 30; seed++) {
      const b = generateBoard(5, 5, seed);
      const { filled } = flow(b);
      brute(b).forEach((v, i) => expect(filled.has(i)).toBe(v));
    }
  });
  it('first board is solved, second is not', () => {
    expect(flow(boards[0]).solved).toBe(true);
    expect(flow(boards[1]).filled.size).toBe(0);
  });
});

describe('A3 riddles', () => {
  it('the riddle answers equal the chest number in A5', () => {
    const a3 = cfg<{ riddles: { answer: number }[] }>('A3');
    expect(a3.riddles.map((r) => r.answer).join('')).toBe(cfg<{ number: string }>('A5').number);
  });
});

describe('A4 Polly', () => {
  it('tells the truth on odd answers and lies on even ones, for the first ten', () => {
    const expected = [true, false, true, false, true, false, true, false, true, false];
    expect(Array.from({ length: 10 }, (_, i) => pollyTells(i + 1))).toEqual(expected);
    expect(pollyAnswer(1, true)).toBe(true);
    expect(pollyAnswer(2, true)).toBe(false);
    expect(pollyAnswer(2, false)).toBe(true);
    expect(pollyAnswer(3, false)).toBe(false);
  });
  it("A5's word is Polly's password", () => {
    expect(cfg<{ word: string }>('A5').word).toBe(cfg<{ answer: string }>('A4').answer);
  });
});

describe('A5 compass', () => {
  const chest: [number, number] = [5, 3];
  it('points from the dug tile toward the chest', () => {
    expect(compassDirection([1, 1], chest).name).toBe('South-east');
    expect(compassDirection([5, 1], chest).name).toBe('South');
    expect(compassDirection([1, 3], chest).name).toBe('East');
    expect(compassDirection([6, 4], chest).name).toBe('North-west');
    expect(compassDirection([6, 3], chest).name).toBe('West');
    expect(compassDirection([5, 4], chest).name).toBe('North');
    expect(compassDirection([4, 4], chest).name).toBe('North-east');
    expect(compassDirection([6, 1], chest).name).toBe('South-west');
  });
});
