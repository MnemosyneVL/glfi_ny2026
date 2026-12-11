import type { Sprite } from '../../art/sprite';

// Day 23 art: Pip in his little red sleigh, side view, propeller hat (22 x 14).

const base = {
  K: '#1B2140', W: '#F4F6FB', O: '#FF9F45', E: '#FFFFFF', P: '#0B1026',
  R: '#E5484D', D: '#A8323A', Y: '#F2C14E', G: '#9AA3C7', B: '#4E7FD6',
};

const rows = (eye: string) => [
  '......YYYYY...........',
  '........B.............',
  '.......KKKK...........',
  '......KKKK' + eye + 'K.........'.slice(0, 12),
  '......KKKWWOO.........',
  '......KKWWWO..........',
  '.R....KKWWW.......R...',
  '.RR..RRRRRRRRRRRRRR...',
  '..RRRRRRRRRRRRRRRRR...',
  '..RRYRRRRRRRRRRRYRR...',
  '...RRRRRRRRRRRRRRR....',
  '....DDDDDDDDDDDDD.....',
  '...G....G.....G...G...',
  '....GGGGGGGGGGGGGGGGG.',
];

export const sleighSprite: Sprite = { palette: base, rows: rows('EP') };
export const sleighShockSprite: Sprite = { palette: base, rows: rows('EE') };
