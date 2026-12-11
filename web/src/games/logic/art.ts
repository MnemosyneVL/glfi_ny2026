import type { Sprite } from '../../art/sprite';

// Day 20 art: the three gifts, and a stocking shape tinted per colour (this day's own motif).

export const giftSprites: Record<string, Sprite> = {
  yoyo: {
    palette: { R: '#B05CC8', D: '#7E3D96', W: '#F4F6FB', S: '#C9D3EE' },
    rows: [
      '........S.......',
      '........S.......',
      '........S.......',
      '........S.......',
      '........S.......',
      '.....RRRSRR.....',
      '....RRRRRRRR....',
      '...RRWRRRRRRR...',
      '...RWRRDDRRRR...',
      '...RRRRDDRRRR...',
      '...RRRRRRRRRR...',
      '....RRRRRRRR....',
      '.....RRRRRR.....',
      '................',
      '................',
      '................',
    ],
  },
  kite: {
    palette: { Y: '#4E7FD6', O: '#F4F6FB', S: '#C9D3EE', R: '#E5484D' }, // blue, so it can't pass for a gold star
    rows: [
      '.........Y......',
      '........YYY.....',
      '.......YYYYY....',
      '......YYYOYYY...',
      '.....OOOOOOOOO..',
      '......YYYOYYY...',
      '.......YYOYY....',
      '........YOY.....',
      '.........Y......',
      '.........S......',
      '........SR......',
      '........S.......',
      '.......RS.......',
      '.......S........',
      '......SR........',
      '......S.........',
    ],
  },
  drum: {
    palette: { R: '#E5484D', W: '#F4F6FB', Y: '#F2C14E', B: '#A0673A' },
    rows: [
      '................',
      '..B.........B...',
      '...B.......B....',
      '....B.....B.....',
      '....WWWWWWWW....',
      '..WWWWWWWWWWWW..',
      '..YWWWWWWWWWWY..',
      '..RYYYYYYYYYYR..',
      '..RRYRRYRRYRRR..',
      '..RRRYRRYRRYRR..',
      '..RRYRRYRRYRRR..',
      '..RYRRYRRYRRYR..',
      '..YYYYYYYYYYYY..',
      '...RRRRRRRRRR...',
      '................',
      '................',
    ],
  },
};

const stockingRows = [
  '................',
  '.....WWWWWW.....',
  '.....WWWWWW.....',
  '......SSSS......',
  '......SSSS......',
  '......SSSS......',
  '......SSSS......',
  '......SSSS......',
  '.....SSSSS......',
  '...SSSSSSS......',
  '..SSSSSSSS......',
  '..SSSSSSS.......',
  '..SSSSSS........',
  '...SSS..........',
  '................',
  '................',
];

export const COLOURS: Record<string, string> = { red: '#E5484D', green: '#3FA65A', blue: '#4E7FD6' };

export function stockingSprite(colour: string): Sprite {
  return { palette: { W: '#F4F6FB', S: COLOURS[colour] ?? colour }, rows: stockingRows };
}
