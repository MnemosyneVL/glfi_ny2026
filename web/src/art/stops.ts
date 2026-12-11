import { spriteSvg, type Sprite } from './sprite';

// Treasure-trail stop icons (engine spec 10.3) and Polly the parrot (adventure spec 5).
// 16 x 16 each, same technique as Pip and the motifs.

const wood = '#A0673A';
const woodDark = '#6E4226';
const gold = '#F2C14E';
const parchment = '#F3E3B5';
const ink = '#5B3A1E';

export const stopSprites: Record<string, Sprite> = {
  bottle: {
    palette: { C: wood, G: '#8FD3C8', L: '#3C6E78', P: parchment, I: ink },
    rows: [
      '......CCC.......',
      '......CCC.......',
      '......GLG.......',
      '......GLG.......',
      '.....GLLLG......',
      '....GLLLLLG.....',
      '...GLLLLLLLG....',
      '...GLPPPPPLG....',
      '...GLPIIIPLG....',
      '...GLPPPPPLG....',
      '...GLPIIPPLG....',
      '...GLPPPPPLG....',
      '...GLLLLLLLG....',
      '...GLLLLLLLG....',
      '....GGGGGGG.....',
      '................',
    ],
  },
  boathouse: {
    palette: { R: '#B8323A', S: '#F4F6FB', B: wood, D: woodDark, W: '#6FA3F0' },
    rows: [
      '.......SS.......',
      '......SSSS......',
      '.....SRRRRS.....',
      '....SRRRRRRS....',
      '...RRRRRRRRRR...',
      '..RRRRRRRRRRRR..',
      '...BBBBBBBBBB...',
      '...DDDDDDDDDD...',
      '...BBB....BBB...',
      '...DDD....DDD...',
      '...BBB....BBB...',
      '...DDD....DDD...',
      '...BBB....BBB...',
      '.WWWWWWWWWWWWWW.',
      '..W.WW.WW.WW.W..',
      '................',
    ],
  },
  logbook: {
    palette: { B: '#8A4B2A', D: '#5A2E18', P: parchment, G: gold },
    rows: [
      '................',
      '..DDDDDDDDDDD...',
      '..DBBBBBBBBBDP..',
      '..DBBBBBBBBBDP..',
      '..DBBPPPPPBBDP..',
      '..DBBPDDDPBBDP..',
      '..DBBPPPPPBBDP..',
      '..DBBBBBBBBBGG..',
      '..DBBBBBBBBBGG..',
      '..DBBBBBBBBBDP..',
      '..DBBBBBBBBBDP..',
      '..DBBBBBBBBBDP..',
      '..DBBBBBBBBBDP..',
      '..DDDDDDDDDDDP..',
      '...PPPPPPPPPPP..',
      '................',
    ],
  },
  parrot: {
    palette: { R: '#E5484D', G: '#3FA65A', L: '#7ED18F', Y: gold, K: '#0B1026', W: '#FFFFFF', B: '#4E7FD6' },
    rows: [
      '......RRRR......',
      '....RRRRKRRR....',
      '...RRRRKRRRRR...',
      '..RRRRKRRRRRR...',
      '..RKKKRRRWWRR...',
      '..RKKKRRRWKRR...',
      '..RRKRYYYYRRRR..',
      '...RRRYYYYRRR...',
      '...GGGGYYGGGG...',
      '..GGGGGGGGGGGG..',
      '.GGLGGGGGGGGLGG.',
      '.GGLLGGGGGGLLGG.',
      '..GLLGGGGGGLLG..',
      '...GGGGGGGGGG...',
      '.....BB.BB......',
      '....YY....YY....',
    ],
  },
  chest: {
    palette: { B: wood, D: woodDark, G: gold, K: '#3A2414' },
    rows: [
      '................',
      '................',
      '...DDDDDDDDDD...',
      '..DBBBBBBBBBBD..',
      '.DBBGBBBBBBGBBD.',
      '.DBBGBBBBBBGBBD.',
      '.DDDGDDDDDDGDDD.',
      '.GGGGGGGGGGGGGG.',
      '.DBBGBBGGBBGBBD.',
      '.DBBGBBGKBBGBBD.',
      '.DBBGBBBBBBGBBD.',
      '.DBBGBBBBBBGBBD.',
      '.DBBGBBBBBBGBBD.',
      '.DDDGDDDDDDGDDD.',
      '................',
      '................',
    ],
  },
};

/** The chest drawn open (home map tile once the treasure is found). */
export const chestOpen: Sprite = {
  palette: { B: wood, D: woodDark, G: gold, Y: '#FFE9A8', K: '#3A2414' },
  rows: [
    '..DDDDDDDDDDDD..',
    '.DBBBBBBBBBBBBD.',
    '.DBBGBBBBBBGBBD.',
    '.DDDGDDDDDDGDDD.',
    '..KKKKKKKKKKKK..',
    '.GYGYGGYGYGGYGG.',
    '.YGGYGYGGYGYGYG.',
    '.GGGGGGGGGGGGGG.',
    '.DBBGBBGGBBGBBD.',
    '.DBBGBBGKBBGBBD.',
    '.DBBGBBBBBBGBBD.',
    '.DBBGBBBBBBGBBD.',
    '.DBBGBBBBBBGBBD.',
    '.DDDGDDDDDDGDDD.',
    '................',
    '................',
  ],
};

export const pollySprite: Sprite = stopSprites.parrot;

export function stopSvg(id: string, size = 28): string {
  const s = stopSprites[id];
  return s ? spriteSvg(s, size, 'class="stop-svg" aria-hidden="true"') : '';
}
