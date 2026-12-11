import type { Sprite } from '../../art/sprite';
import { pipSprites } from '../../art/pip';

// Day 14 art: snowflake, golden snowflake, coal, and Pip holding his cocoa mug.

export const flakeSprite: Sprite = {
  palette: { W: '#F4F6FB', B: '#BFE3FF' },
  // six arms, like the day's own motif
  rows: [
    '................',
    '.......W........',
    '......WBW.......',
    '.W.....W.....W..',
    '..WW...W...WW...',
    '....WW.W.WW.....',
    '......WBW.......',
    '.......B........',
    '......WBW.......',
    '....WW.W.WW.....',
    '..WW...W...WW...',
    '.W.....W.....W..',
    '......WBW.......',
    '.......W........',
    '................',
    '................',
  ],
};

export const goldenFlakeSprite: Sprite = {
  palette: { W: '#FFE9A8', B: '#F2C14E' },
  rows: flakeSprite.rows,
};

export const coalSprite: Sprite = {
  palette: { K: '#26232A', D: '#3D3942', L: '#6B6573', R: '#B8323A' },
  rows: [
    '................',
    '................',
    '................',
    '.....KKKK.......',
    '....KDDLDKK.....',
    '...KDLDDDDDK....',
    '..KDDDDDLDDKK...',
    '..KDLDDDDDDDK...',
    '..KDDDDRDDLDK...',
    '...KDDDDDDDK....',
    '....KKDDDKK.....',
    '......KKK.......',
    '................',
    '................',
    '................',
    '................',
  ],
};

// Pip with the mug held in front of his belly (rows 9–13 replaced).
const mugRows = [
  '.KKKWMCCCCMWKKK.',
  '.KKWWMMMMMMMMKK.',
  'KKKWWMMMMMMWMKKK',
  '.KKWWMMMMMMMMKK.',
  '..KKWMMMMMMWKK..',
];
const withMug = (rows: string[]) => [...rows.slice(0, 9), ...mugRows, ...rows.slice(14)];
const mugPalette = { ...pipSprites.happy.palette, M: '#E5484D', C: '#8B5A2B' };

export const pipMugSprite: Sprite = { palette: mugPalette, rows: withMug(pipSprites.happy.rows) };
export const pipMugShockedSprite: Sprite = {
  palette: mugPalette,
  rows: withMug([
    ...pipSprites.shocked.rows.slice(0, 9),
    ...pipSprites.happy.rows.slice(9),
  ]),
};
