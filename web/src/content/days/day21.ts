import type { Entry } from '../../games/types';

// Day 21: Emoji Movie Night (design/puzzles/days20-24.md). Titles only, nothing else from the films.
const day21: Entry = {
  id: 'D21',
  kind: 'day',
  number: 21,
  date: '2026-12-21',
  title: 'Emoji Movie Night',
  hostIntro: [
    "MOVIE NIGHT! I've described six Christmas films using nothing but emoji.",
    'Pick the right title for each. Every one you get paints a stripe.',
  ],
  gameType: 'emoji-quiz',
  gameConfig: {
    seed: 2121,
    rounds: [
      { emoji: ['🏠', '👦', '😱', '🧳'], answer: 'Home Alone', wrong: ['The Holiday', 'Jingle All the Way', 'Miracle on 34th Street'] },
      { emoji: ['🚂', '🧊', '🎫', '☕'], answer: 'The Polar Express', wrong: ['Frozen', 'Klaus', 'The Snowman'] },
      { emoji: ['💚', '😠', '🏔️', '🐕'], answer: 'The Grinch', wrong: ['Elf', 'Scrooged', 'Bad Santa'] },
      { emoji: ['🧝', '🏙️', '🍝', '🍁'], answer: 'Elf', wrong: ['Arthur Christmas', 'The Santa Clause', 'Fred Claus'] },
      { emoji: ['💌', '✈️', '🥁', '📝'], answer: 'Love Actually', wrong: ['The Holiday', 'Last Christmas', 'Serendipity'] },
      { emoji: ['🎃', '💀', '🎅', '😴'], answer: 'The Nightmare Before Christmas', wrong: ['Krampus', 'Gremlins', 'The Santa Clause'] },
    ],
  },
  hints: [
    { text: 'Read the emoji like a tiny story: who is it about, where are they, what goes wrong?' },
    { text: "Fifty-fifty time: I've removed two wrong titles from each one.", easyMode: true },
    { text: "It's the CANDY CANE. Open the box with the candy cane on it." },
  ],
  revealText: ['Six out of six! And look what you painted: a CANDY CANE!', 'Your treat is in the box with the candy cane on it.'],
  motif: { id: 'candycane', name: 'Candy cane', emoji: '🍬' },
  code: 'WREATH',
  boxSize: 'S',
  slipLine: 'Two thumbs up. Five stars.',
};

export default day21;
