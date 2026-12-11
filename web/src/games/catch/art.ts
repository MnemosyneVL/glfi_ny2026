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

// Pip holding his mug UP beside his head (days12-15 revision 2): the mug's rim is
// the highest point of the sprite. MUG_MOUTH gives the mouth's columns (sprite pixels).
export const MUG_MOUTH = { from: 9, to: 12 }; // cocoa columns, inside the rim
const mugPalette = { ...pipSprites.happy.palette, M: '#E5484D', C: '#8B5A2B' };
const mugRows = (eyes: [string, string]) => [
  '........MCCCCM..',
  '........MMMMMMMM',
  '........MMMMMM.M',
  '...KKKK.MMMMMMMM',
  '..KKKKKK.MMMM...',
  '.KK' + eyes[0] + 'K.KK....',
  '.KK' + eyes[1] + 'K.KK....',
  '.KKBWOOWBKK.....',
  '.KKKWOOWKKK.....',
  'KKKWRRRRWKK.....',
  '.KKWWWWWWKK.....',
  '.KKWWWWWWKK.....',
  '.KKWWWWWWKK.....',
  '..KKWWWWKK......',
  '..KKKKKKKK......',
  '..OOO..OOO......',
];
export const pipMugSprite: Sprite = { palette: mugPalette, rows: mugRows(['EEKEE', 'EPKEP']) };
export const pipMugShockedSprite: Sprite = { palette: mugPalette, rows: mugRows(['EEKEE', 'EEKEE']) };
