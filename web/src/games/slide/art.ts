import type { Sprite } from '../../art/sprite';

// Day 22 art: a 48 x 48 picture, the reindeer in the middle column, and one large,
// obvious landmark in every one of the nine 16 x 16 cells (days20-24 revision 4):
//   branch with snow | antlers     | three birds
//   cabin, lit window| face + nose | snowy mountain
//   signpost         | scarf       | fence + footprints

export const reindeerPicture: Sprite = (() => {
  const W = 48;
  const g: string[][] = Array.from({ length: W }, () => Array(W).fill('N'));
  const px = (x: number, y: number, c: string) => { if (x >= 0 && y >= 0 && x < W && y < W) g[y][x] = c; };
  const rect = (x0: number, y0: number, x1: number, y1: number, c: string) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, c); };
  const disc = (cx: number, cy: number, rx: number, ry: number, c: string) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  };
  const line = (x0: number, y0: number, x1: number, y1: number, c: string) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
  };

  // snowy ground across the bottom row of cells
  for (let x = 0; x < W; x++) for (let y = 41 + Math.round(Math.sin(x / 5)); y < W; y++) px(x, y, 'S');

  // (0,0) a snow-laden branch reaching in from the corner
  for (let k = 0; k < 15; k++) {
    const y = 2 + Math.round(k * 0.55 + Math.sin(k / 3) * 1.5);
    rect(k, y, k, y + 1, 'D');
    rect(k, y - 1, k, y - 1, 'S');
  }
  line(4, 4, 8, 10, 'D'); line(9, 7, 12, 12, 'D'); line(6, 9, 4, 13, 'D');
  for (const [x, y] of [[4, 3], [8, 9], [12, 11], [4, 12]]) rect(x - 1, y - 1, x + 1, y - 1, 'S');

  // (1,0) the antlers, big and branching, inside the middle column
  const antler = (dir: number) => {
    const ox = dir < 0 ? 21 : 26;
    line(ox, 15, ox + dir * 4, 5, 'A');
    line(ox + dir * 1, 15, ox + dir * 5, 5, 'A');
    line(ox + dir * 2, 10, ox + dir * 5, 8, 'A');
    line(ox + dir * 3, 7, ox + dir * 2, 2, 'A');
    line(ox + dir * 4, 5, ox + dir * 5, 1, 'a');
  };
  antler(-1);
  antler(1);

  // (2,0) a flock of three birds
  const bird = (x: number, y: number) => {
    line(x - 4, y - 3, x, y, 'w'); line(x, y, x + 4, y - 3, 'w');
    line(x - 4, y - 2, x, y + 1, 'w'); line(x, y + 1, x + 4, y - 2, 'w');
  };
  bird(38, 5); bird(43, 10); bird(37, 13);

  // (0,1) a distant cabin with a lit window
  rect(2, 24, 13, 31, 'B');
  for (let k = 0; k <= 7; k++) rect(1 + k, 23 - k, 14 - k, 23 - k, k < 2 ? 'S' : 'r');
  rect(6, 26, 9, 29, 'Y'); px(7, 27, 'y'); px(8, 28, 'y');
  rect(11, 17, 12, 20, 'D'); // chimney

  // the reindeer, kept inside the middle column (x 16..31)
  disc(18, 18, 2.5, 1.6, 'B'); disc(29, 18, 2.5, 1.6, 'B'); // ears
  disc(23.5, 22, 7, 7, 'B'); // head
  rect(19, 26, 28, 40, 'B'); // neck
  disc(23.5, 27, 5, 3.6, 'M'); // muzzle
  // (1,1) the face: eyes and the red nose
  rect(19, 19, 21, 21, 'E'); rect(26, 19, 28, 21, 'E');
  rect(20, 20, 21, 21, 'K'); rect(27, 20, 28, 21, 'K');
  disc(23.5, 25.5, 2.4, 2, 'R'); px(23, 25, 'p');
  rect(21, 29, 26, 29, 'k'); // smile

  // (2,1) a snowy mountain peak
  for (let y = 18; y <= 31; y++) {
    const half = Math.round((y - 18) * 0.62);
    for (let x = 40 - half; x <= 40 + half; x++) px(x, y, y < 22 ? 'S' : x < 40 ? 'm' : 'n');
  }

  // (1,2) the scarf with a hanging end and fringe
  rect(18, 33, 29, 37, 'G');
  for (let x = 18; x <= 29; x += 3) rect(x, 33, x, 37, 'g');
  rect(25, 37, 28, 45, 'G');
  for (let x = 25; x <= 28; x++) px(x, 46, x % 2 ? 'g' : 'G');

  // (0,2) a signpost
  rect(6, 34, 7, 46, 'D');
  rect(1, 33, 14, 37, 'P'); rect(13, 34, 15, 36, 'P');
  rect(3, 35, 10, 35, 'k');

  // (2,2) a fence and footprints in the snow
  for (let x = 34; x <= 46; x += 4) rect(x, 33, x + 1, 42, 'D');
  rect(33, 35, 47, 35, 'D'); rect(33, 39, 47, 39, 'D');
  for (const [x, y] of [[35, 45], [38, 46], [41, 44], [44, 46], [46, 44]]) rect(x, y, x + 1, y, 'f');

  return {
    palette: {
      N: '#151C3B', S: '#E6EDFA', A: '#E2B47A', a: '#F3E3B5', B: '#A0673A', M: '#D9A86C', R: '#E5484D', p: '#FF9FB0',
      K: '#1B2140', E: '#FFFFFF', k: '#6E4226', G: '#3FA65A', g: '#2E7D45', D: '#6E4226', P: '#C48552',
      r: '#B8323A', w: '#E6EDFA', Y: '#F2C14E', y: '#FFE9A8', m: '#9AA3C7', n: '#6B7399', f: '#9AA3C7',
    },
    rows: g.map((r) => r.join('')),
  };
})();

export function reindeerCell(col: number, row: number): Sprite {
  return {
    palette: reindeerPicture.palette,
    rows: reindeerPicture.rows.slice(row * 16, row * 16 + 16).map((r) => r.slice(col * 16, col * 16 + 16)),
  };
}

/** The pixels of each cell (index = row * 3 + col), for comparing tiles by what they show. */
export const CELL_KEYS: string[] = Array.from({ length: 9 }, (_, i) => reindeerCell(i % 3, Math.floor(i / 3)).rows.join('|'));
