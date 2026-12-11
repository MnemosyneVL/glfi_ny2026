import type { Entry } from '../../games/types';

// Day 18: Spot the Difference (design/puzzles/days16-19.md).
const day18: Entry = {
  id: 'D18',
  kind: 'day',
  number: 18,
  date: '2026-12-18',
  title: 'Spot the Difference',
  hostIntro: [
    'Two pictures of my favourite cocoa stand. They look the same.',
    "They are NOT. I changed six things. I'm sneaky like that.",
    'Tap each difference in either picture. Every one uncovers a bit of today\'s secret picture.',
  ],
  gameType: 'spot',
  gameConfig: { scene: 'cocoa-stand', differences: 6 },
  hints: [
    { text: 'Check one thing at a time: the awning, the counter, the flags, the clock…' },
    { text: "I've made the suspicious spots shimmer a little.", easyMode: true },
    { text: "It's the GIFT. Open the box with the gift on it." },
  ],
  revealText: ['All six! And the secret picture is… a GIFT!', 'Your treat is in the box with the gift on it.'],
  motif: { id: 'gift', name: 'Gift', emoji: '🎁' },
  code: 'JINGLE',
  boxSize: 'LONG',
  slipLine: 'Spot on.',
};

export default day18;
