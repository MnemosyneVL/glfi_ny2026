import type { Sprite } from '../../art/sprite';

// Day 15 art: eight card faces (none of them a box motif) and the 64 x 64 tree
// that the sixteen card backs form when every pair is found.

export const faceSprites: Record<string, Sprite> = {
  gingerbread: {
    palette: { B: '#B5733C', W: '#F4F6FB', R: '#E5484D' },
    rows: [
      '................',
      '......BBBB......',
      '.....BBBBBB.....',
      '.....BWBBWB.....',
      '.....BBBBBB.....',
      '.....BWWWWB.....',
      '......BBBB......',
      '..BBBBBBBBBBBB..',
      '.BWBBBBRBBBBBWB.',
      '..BBBBBBBBBBBB..',
      '.....BBRBBB.....',
      '.....BBBBBB.....',
      '....BBBBBBBB....',
      '...BBB....BBB...',
      '...BWB....BWB...',
      '................',
    ],
  },
  cocoa: {
    palette: { M: '#4E7FD6', C: '#8B5A2B', W: '#F4F6FB', D: '#9AA3C7' },
    rows: [
      '................',
      '.....W...W......',
      '......W...W.....',
      '.....W...W......',
      '................',
      '...MMMMMMMMM....',
      '...MCCWCCWCM....',
      '...MMMMMMMMMMM..',
      '...MMMMMMMMM..M.',
      '...MMMMMMMMM..M.',
      '...MMMMMMMMMMM..',
      '...MMMMMMMMM....',
      '....MMMMMMM.....',
      '..DDDDDDDDDDD...',
      '................',
      '................',
    ],
  },
  holly: {
    palette: { G: '#3FA65A', D: '#2E7D45', R: '#E5484D' },
    rows: [
      '................',
      '................',
      '..G.......G.....',
      '..GG.....GGG....',
      '.GGGG...GGGG.G..',
      '..GDGG.GGDGGG...',
      '.GGGDGGGDGGG....',
      '..GGGDRRDGG.....',
      '.GGGGRRRRG......',
      '..GG.RRRR.......',
      '......RR........',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  bauble: {
    palette: { Y: '#F2C14E', B: '#4E7FD6', D: '#3A5FA8', W: '#F4F6FB' },
    rows: [
      '.......YY.......',
      '......Y..Y......',
      '......YYYY......',
      '.....BBBBBB.....',
      '....BBBBBBBB....',
      '...BWWBBBBBBB...',
      '..BBWBBBBBBBBB..',
      '..BBBBBBBBBBBB..',
      '..YYYYYYYYYYYY..',
      '..BBBBBBBBBBDB..',
      '..BBBBBBBBBBDB..',
      '...BBBBBBBBDB...',
      '....BBBBBBDB....',
      '.....DDDDDD.....',
      '................',
      '................',
    ],
  },
  scarf: {
    // knitted, green with gold stripes, so it can't be mistaken for the candy cane
    palette: { G: '#3FA65A', D: '#2E7D45', Y: '#F2C14E' },
    rows: [
      '................',
      '...GGGGGGGGGG...',
      '..GGYYGGYYGGGG..',
      '..GG........GG..',
      '..GGDDDDDDDDGG..',
      '...GGGGGGGGGG...',
      '.....GG..GGG....',
      '.....YY...GG....',
      '.....GG...YY....',
      '.....GG...GG....',
      '.....YY...GG....',
      '.....GG...YY....',
      '.....GG...GG....',
      '....Y.Y..Y.Y....',
      '....Y.Y..Y.Y....',
      '................',
    ],
  },
  cookie: {
    palette: { T: '#D9A86C', D: '#B5733C', C: '#5A3A2A' },
    rows: [
      '................',
      '................',
      '.....TTTTT......',
      '...TTTTTTT..T...',
      '..TTCTTTTT......',
      '..TTTTTTCT..T...',
      '.TTTTTTTTTT.....',
      '.TTCTTTTTTTTTT..',
      '.TTTTTTCTTTTCT..',
      '.TTTTTTTTTTTTT..',
      '.TTTCTTTTTTTTT..',
      '..TTTTTTCTTTT...',
      '..DTTTTTTTTTD...',
      '...DDTTTTTDD....',
      '.....DDDDD......',
      '................',
    ],
  },
  sledge: {
    palette: { B: '#A0673A', L: '#C48552', K: '#6E4226', S: '#C9D3EE' },
    rows: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '..LLLLLLLLLLL...',
      '..BBBBBBBBBBB...',
      '..BBBBBBBBBBB...',
      '...K..K..K..K...',
      '...K..K..K..K...',
      '...K..K..K..K...',
      '.SSSSSSSSSSSSSS.',
      '..............S.',
      '.............S..',
      '................',
      '................',
    ],
  },
  sweet: {
    palette: { P: '#B05CC8', L: '#D58BE6', Y: '#F2C14E' },
    rows: [
      '................',
      '................',
      '................',
      '................',
      '.P..........P...',
      '.PP..PPPPP.PP...',
      '.PPPPLLPPPPPP...',
      '.PPPPLPYPPPPP...',
      '.PPPPPYPYPPPP...',
      '.PPPPPPYPPPPP...',
      '.PP..PPPPP.PP...',
      '.P..........P...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

export const FACE_IDS = Object.keys(faceSprites);

/** The 64 x 64 Christmas tree, drawn from a few deliberate shapes. */
export const treePicture: Sprite = (() => {
  const W = 64;
  const g: string[][] = Array.from({ length: W }, () => Array(W).fill('N'));
  const set = (x: number, y: number, c: string) => { if (x >= 0 && y >= 0 && x < W && y < W) g[y][x] = c; };
  // a few faint sky dots (not stars)
  for (const [x, y] of [[6, 8], [55, 5], [12, 30], [58, 26], [3, 46], [60, 44], [20, 3], [46, 14]]) set(x, y, 'F');
  // snowy ground
  for (let y = 54; y < W; y++) for (let x = 0; x < W; x++) {
    const crest = 54 + Math.round(Math.sin(x / 7) * 1.5);
    if (y >= crest) set(x, y, y === crest ? 'w' : 'W');
  }
  // trunk
  for (let y = 48; y < 58; y++) for (let x = 29; x <= 34; x++) set(x, y, x === 29 ? 'b' : 'T');
  // three tiers: [top y, bottom y, half width at bottom]
  const tiers: [number, number, number][] = [[6, 22, 11], [15, 36, 17], [27, 50, 24]];
  for (const [y0, y1, hw] of tiers) {
    for (let y = y0; y <= y1; y++) {
      const half = Math.round(((y - y0) / (y1 - y0)) * hw);
      for (let x = 31 - half; x <= 32 + half; x++) {
        const shade = x > 32 + half - 3 ? 'D' : x < 31 - half + 3 ? 'L' : 'G';
        set(x, y, shade);
      }
      if (y === y1) for (let x = 31 - half; x <= 32 + half; x++) set(x, y, (x + y) % 3 === 0 ? 'G' : 'W');
    }
  }
  // the lights
  const lights: [number, number, string][] = [
    [30, 14, 'R'], [35, 18, 'Y'], [27, 20, 'B'],
    [24, 27, 'Y'], [37, 25, 'R'], [31, 31, 'P'], [41, 33, 'B'], [20, 34, 'R'],
    [26, 39, 'B'], [36, 40, 'Y'], [16, 45, 'P'], [44, 44, 'R'], [31, 46, 'Y'], [22, 48, 'Y'], [40, 48, 'B'],
  ];
  for (const [x, y, c] of lights) { set(x, y, c); set(x + 1, y, c); set(x, y + 1, c); set(x + 1, y + 1, c); }
  // a small red bow at the tip (no star: that is another box's motif)
  for (const [x, y] of [[28, 3], [29, 3], [28, 4], [29, 4], [30, 4], [31, 4], [32, 4], [33, 4], [34, 4], [35, 4], [34, 3], [35, 3], [28, 5], [29, 5], [34, 5], [35, 5], [30, 6], [33, 6]]) set(x, y, 'R');
  set(31, 4, 'K'); set(32, 4, 'K');
  return {
    palette: {
      N: '#151C3B', F: '#3A4570', W: '#E6EDFA', w: '#F4F6FB', T: '#7A4E33', b: '#5A3A2A',
      G: '#2E8B57', D: '#1F6B42', L: '#46A86C', R: '#E5484D', K: '#B8323A', Y: '#F2C14E', B: '#6FA3F0', P: '#FF9FB0',
    },
    rows: g.map((r) => r.join('')),
  };
})();

/** The 16 x 16 piece of the tree for cell (col, row) of the 4 x 4 grid. */
export function treeCell(col: number, row: number): Sprite {
  return {
    palette: treePicture.palette,
    rows: treePicture.rows.slice(row * 16, row * 16 + 16).map((r) => r.slice(col * 16, col * 16 + 16)),
  };
}
