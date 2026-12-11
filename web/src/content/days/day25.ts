import type { Entry } from '../../games/types';

// Day 25: This Is Us (design/puzzles/days20-24.md, revision 2). Moments: personal.ts, timeline25 and day25Note.
const day25: Entry = {
  id: 'D25',
  kind: 'day',
  number: 25,
  date: '2026-12-25',
  title: 'This Is Us',
  hostIntro: [
    'Last day, {name}. No tricks today. Well. One.',
    "Here are six moments from you and {me}. They're out of order.",
    'Tap them from the very first to the most recent.',
  ],
  gameType: 'timeline',
  gameConfig: { source: 'timeline25' },
  hints: [
    { text: 'Start with the easy ends: the very first one, and the very latest.' },
    { text: "I've written the dates on the cards. Don't tell {me}.", easyMode: true },
    { text: "It's the HEART. Open the box with the heart on it." },
  ],
  revealText: [
    'Six moments, in order. And together they make… a HEART.',
    'Your last treat is in the box with the heart on it. Then come back: I have RESULTS to announce!',
  ],
  motif: { id: 'heart', name: 'Heart', emoji: '❤️' },
  code: 'TOASTY',
  boxSize: 'L',
  slipLine: 'The best one was never in a box.',
};

export default day25;
