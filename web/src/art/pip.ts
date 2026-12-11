import { spriteSvg, type Sprite } from './sprite';

// Pip, the penguin host. 16 x 16, one sprite per pose.
// K body, W belly, E eye white, P pupil, O beak/feet, R bow tie, B blush.
const palette = {
  K: '#1B2140',
  W: '#F4F6FB',
  E: '#FFFFFF',
  P: '#0B1026',
  O: '#FF9F45',
  R: '#E5484D',
  B: '#FF9FB0',
};

export type PipPose = 'happy' | 'shocked' | 'thinking' | 'cheering';

export const pipSprites: Record<PipPose, Sprite> = {
  happy: {
    palette,
    rows: [
      '......KKKK......',
      '....KKKKKKKK....',
      '...KKKKKKKKKK...',
      '..KKKEEKKEEKKK..',
      '..KKEEPEEPEEKK..',
      '..KKEEPEEPEEKK..',
      '..KKBWWOOWWBKK..',
      '..KKKWWOOWWKKK..',
      '..KKWRRWWRRWKK..',
      '.KKKWRRRRRRWKKK.',
      '.KKWWRRWWRRWWKK.',
      'KKKWWWWWWWWWWKKK',
      '.KKWWWWWWWWWWKK.',
      '..KKWWWWWWWWKK..',
      '...KKKKKKKKKK...',
      '...OOO....OOO...',
    ],
  },
  shocked: {
    palette,
    rows: [
      '......KKKK......',
      '....KKKKKKKK....',
      'K..KKKKKKKKKK..K',
      'KK.KEEEKKEEEK.KK',
      'KK.KEPEEEEPEK.KK',
      'KK.KEEEOOEEEK.KK',
      '.K.KBWOPPOWBK.K.',
      '.KKKKWWOOWWKKKK.',
      '..KKWRRWWRRWKK..',
      '..KKWRRRRRRWKK..',
      '..KKWRRWWRRWKK..',
      '..KKWWWWWWWWKK..',
      '..KKWWWWWWWWKK..',
      '...KKWWWWWWKK...',
      '...KKKKKKKKKK...',
      '...OOO....OOO...',
    ],
  },
  thinking: {
    palette,
    rows: [
      '......KKKK......',
      '....KKKKKKKK....',
      '...KKKKKKKKKK...',
      '..KKKEEKKEEKKK..',
      '..KKEPEEPEEEKK..',
      '..KKEEEEEEEEKK..',
      '..KKBWWOOKKKKK..',
      '..KKKWWWKKKKKKK.',
      '..KKWRRWWRRWKKK.',
      '.KKKWRRRRRRWKKK.',
      '.KKWWRRWWRRWWKK.',
      'KKKWWWWWWWWWWKK.',
      '.KKWWWWWWWWWWKK.',
      '..KKWWWWWWWWKK..',
      '...KKKKKKKKKK...',
      '...OOO....OOO...',
    ],
  },
  cheering: {
    palette,
    rows: [
      '......KKKK......',
      '....KKKKKKKK....',
      'K..KKKKKKKKKK..K',
      'KK.KKEEKKEEKK.KK',
      'KK.KEPEEEEPEK.KK',
      'KK.KPEPEEPEPK.KK',
      '.K.KBWWOOWWBK.K.',
      '.KKKKWWOOWWKKKK.',
      '..KKWRRWWRRWKK..',
      '..KKWRRRRRRWKK..',
      '..KKWRRWWRRWKK..',
      '..KKWWWWWWWWKK..',
      '..KKWWWWWWWWKK..',
      '...KKWWWWWWKK...',
      '...KKKKKKKKKK...',
      '..OOO......OOO..',
    ],
  },
};

export function pipSvg(pose: PipPose = 'happy', size = 96): string {
  return spriteSvg(pipSprites[pose], size, 'class="pip-svg" aria-hidden="true"');
}
