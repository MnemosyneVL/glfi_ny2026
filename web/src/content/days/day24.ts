import type { Entry } from '../../games/types';

// Day 24: Pip's Fairy Lights (design/puzzles/days20-24.md, revision 2).
const day24: Entry = {
  id: 'D24',
  kind: 'day',
  number: 24,
  date: '2026-12-24',
  title: "Pip's Fairy Lights",
  hostIntro: [
    'I hung fairy lights on the wall in a VERY special shape.',
    'Then I unplugged them. By accident. With my face.',
    'Switch them back on in order: tap 1, then 2, then 3…',
  ],
  gameType: 'dots',
  gameConfig: {
    points: [
      [18, 82], [18, 66], [10, 36], [28, 54], [33, 26], [42, 50], [50, 16], [58, 50], [67, 26], [72, 54],
      [90, 36], [82, 66], [82, 82], [66, 82], [50, 82], [34, 82], [34, 71], [50, 71], [66, 71],
    ],
    outline: 16,
  },
  hints: [
    { text: 'The numbers go in order all the way round. After 9 comes 10. I checked.' },
    { text: "I'll make the next light blink for you.", easyMode: true },
    { text: "It's the CROWN. Open the box with the crown on it." },
  ],
  revealText: ['All lit! And the shape is… a CROWN!', 'Your treat is in the box with the crown on it. Very royal.'],
  motif: { id: 'crown', name: 'Crown', emoji: '👑' },
  code: 'ICICLE',
  boxSize: 'M',
  slipLine: 'Fit for a queen. Wear it at dinner.',
};

export default day24;
