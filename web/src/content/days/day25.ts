import type { Entry } from '../../games/types';

// Day 25: Christmas Morning (design/puzzles/days20-24.md, revision 3).
const day25: Entry = {
  id: 'D25',
  kind: 'day',
  number: 25,
  date: '2026-12-25',
  title: 'Christmas Morning',
  hostIntro: [
    'MERRY CHRISTMAS, {name}!',
    'There is one present left under my tree. It has your name on it.',
    'Go on. Unwrap it.',
  ],
  gameType: 'unwrap',
  gameConfig: { paper: 0.6, bubbles: 12, lidTaps: 5, easy: { paper: 0.3, bubbles: 6, lidTaps: 2 } },
  hints: [
    { text: 'Rub the paper with your finger, like a scratch card. Then keep tapping whatever is in the way.' },
    { text: "I've loosened everything. It all comes off much faster now.", easyMode: true },
    { text: "It's the HEART. Open the box with the heart on it." },
  ],
  revealText: [
    'Inside: a HEART. Because that is what this whole calendar was made with.',
    'Your last treat is in the box with the heart on it. Then come back: I have RESULTS to announce!',
  ],
  motif: { id: 'heart', name: 'Heart', emoji: '❤️' },
  code: 'TOASTY',
  boxSize: 'L',
  slipLine: 'The best one was never in a box.',
};

export default day25;
