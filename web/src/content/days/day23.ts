import type { Entry } from '../../games/types';

// Day 23: Sleigh Run (design/puzzles/days20-24.md).
const day23: Entry = {
  id: 'D23',
  kind: 'day',
  number: 23,
  date: '2026-12-23',
  title: 'Sleigh Run',
  hostIntro: [
    "Hop in, {name}! We're taking the sleigh for a spin over the rooftops.",
    'Touch to climb, let go to sink. Dodge the chimneys and grab ten stars.',
  ],
  gameType: 'sleigh',
  gameConfig: { stars: 10, seed: 2323 },
  bonus: { description: 'Collect all 10 stars without bumping into anything.' },
  hints: [
    { text: 'Climb early: the sleigh is heavier than it looks. Short touches for small corrections.' },
    { text: 'Easy mode: a slower sleigh, shorter chimneys and lower stars.', easyMode: true },
    { text: "It's the STAR. Open the box with the star on it." },
  ],
  revealText: ['Ten stars, one sleigh, zero insurance. And together they make… a STAR!', 'Your treat is in the box with the star on it.'],
  motif: { id: 'star', name: 'Star', emoji: '⭐' },
  code: 'CIDER',
  boxSize: 'LONG',
  slipLine: 'A soft landing.',
};

export default day23;
