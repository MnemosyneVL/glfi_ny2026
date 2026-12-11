import type { Entry } from '../../games/types';

// Day 22: Slide Puzzle (design/puzzles/days20-24.md).
const day22: Entry = {
  id: 'D22',
  kind: 'day',
  number: 22,
  date: '2026-12-22',
  title: 'Slide Puzzle',
  hostIntro: [
    'I drew a lovely picture, cut it into nine squares… and lost one. Then I shuffled the rest. Oops.',
    'Slide the tiles back into place. Tap a tile next to the gap to move it.',
  ],
  gameType: 'slide',
  gameConfig: { size: 3, shuffleMoves: 60, minDistance: 12 },
  hints: [
    { text: "Finish the top row first, then the left column. Never break a row you've finished." },
    { text: "I've numbered the tiles, and there's a button that shows you a good next move.", easyMode: true },
    { text: "It's the REINDEER. Open the box with the reindeer on it." },
  ],
  revealText: ['There it is! Antlers and all: a REINDEER!', 'Your treat is in the box with the reindeer on it.'],
  motif: { id: 'reindeer', name: 'Reindeer', emoji: '🦌' },
  code: 'IGLOO',
  boxSize: 'M',
  slipLine: 'Everything in its right place.',
};

export default day22;
