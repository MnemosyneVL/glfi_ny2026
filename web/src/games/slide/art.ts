import type { Sprite } from '../../art/sprite';

// Day 22 art: a 48 x 48 reindeer head and neck facing the viewer, with a detail in every cell.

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
  // snow dots in the sky (a different scatter per cell), snowy ground at the bottom
  for (const [x, y] of [[3, 13], [12, 4], [21, 2], [27, 9], [35, 3], [44, 12], [2, 22], [45, 26], [6, 30], [42, 33], [10, 20], [38, 19]]) px(x, y, 'w');
  for (let x = 0; x < W; x++) for (let y = 43 + Math.round(Math.sin(x / 5)); y < W; y++) px(x, y, 'S');
  // antlers: branching, tips reaching the two top corners
  const antler = (dir: number) => {
    const ox = dir < 0 ? 18 : 29;
    const pts: [number, number][] = [];
    for (let k = 0; k < 9; k++) pts.push([ox + dir * Math.round(k * 0.9), 14 - k]);
    for (let k = 0; k < 7; k++) pts.push([ox + dir * (8 + k), 6 - Math.round(k * 0.7)]);
    for (let k = 0; k < 4; k++) pts.push([ox + dir * (3 + k), 9 - k - 3]);
    for (let k = 0; k < 4; k++) pts.push([ox + dir * (10 + k), 5 + k]);
    for (const [x, y] of pts) { px(x, y, 'A'); px(x + dir, y, 'A'); }
    px(ox + dir * 15, 1, 'a'); px(ox + dir * 16, 0, 'a'); // tips
  };
  antler(-1);
  antler(1);
  // ears
  disc(14, 17, 3.5, 2, 'B'); disc(33, 17, 3.5, 2, 'B');
  disc(14, 17, 2, 1, 'b'); disc(33, 17, 2, 1, 'b');
  // head and neck
  disc(23.5, 21, 7.5, 7.5, 'B');
  rect(18, 24, 29, 40, 'B');
  disc(23.5, 30, 5.5, 4.5, 'M'); // muzzle
  disc(23.5, 27.5, 2.2, 1.8, 'R'); // red nose
  px(23, 27, 'r');
  rect(18, 18, 21, 21, 'E'); rect(26, 18, 29, 21, 'E'); // eyes
  rect(19, 19, 20, 21, 'K'); rect(27, 19, 28, 21, 'K');
  px(19, 19, 'E'); px(27, 19, 'E');
  rect(21, 32, 26, 32, 'k'); // smile
  // scarf with a hanging end and fringe
  rect(17, 35, 30, 38, 'G');
  for (let x = 17; x <= 30; x += 3) rect(x, 35, x, 38, 'g');
  rect(26, 38, 29, 45, 'G');
  for (let x = 26; x <= 29; x++) px(x, 46, x % 2 ? 'g' : 'G');
  // a little signpost on the left, a lantern-less fence on the right
  rect(5, 34, 5, 44, 'D'); rect(2, 33, 11, 36, 'P'); px(10, 34, 'D'); px(11, 35, 'D');
  for (let x = 37; x <= 46; x += 4) rect(x, 36, x, 44, 'D');
  rect(36, 38, 47, 38, 'D'); rect(36, 41, 47, 41, 'D');
  return {
    palette: {
      N: '#151C3B', w: '#C9D3EE', S: '#E6EDFA', A: '#E2B47A', a: '#F3E3B5', B: '#A0673A', b: '#E2B47A', M: '#D9A86C',
      R: '#E5484D', r: '#FF9FB0', K: '#1B2140', E: '#FFFFFF', k: '#6E4226', G: '#3FA65A', g: '#2E7D45', D: '#6E4226', P: '#C48552',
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
