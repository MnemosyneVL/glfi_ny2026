import type { Entry } from '../../games/types';

// Day 17: Secret Message (design/puzzles/days16-19.md).
const day17: Entry = {
  id: 'D17',
  kind: 'day',
  number: 17,
  date: '2026-12-17',
  title: 'Secret Message',
  hostIntro: [
    'The elves sent today\'s clue in SECRET CODE. Very professional.',
    "Every letter has been slid along the alphabet. Their decoder wheel undoes it, but it's set wrong.",
    'Turn the wheel until the nonsense turns into words.',
  ],
  gameType: 'cipher',
  gameConfig: {
    lines: [
      { text: 'TURN THE WHEEL TO SEVEN', shift: 11 },
      { text: 'LOOK FOR THE SNOWMAN', shift: 7 },
    ],
  },
  hints: [
    { text: 'One click at a time, and watch the line underneath. At exactly one setting it becomes real words.' },
    { text: "I've worked out the first word of each line for you. Line the wheel up with it.", easyMode: true },
    { text: 'It says: LOOK FOR THE SNOWMAN. Open the box with the snowman on it.' },
  ],
  revealText: ['LOOK FOR THE SNOWMAN! Message received!', 'Your treat is in the box with the snowman on it.'],
  motif: { id: 'snowman', name: 'Snowman', emoji: '⛄' },
  code: 'HOLLY',
  boxSize: 'S',
  slipLine: 'Decoded. Do not melt.',
};

export default day17;
