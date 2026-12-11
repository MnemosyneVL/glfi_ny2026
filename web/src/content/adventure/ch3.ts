import type { Entry } from '../../games/types';

// A3: The Captain's Log (design/puzzles/adventure.md, section 4).
const ch3: Entry = {
  id: 'A3',
  kind: 'chapter',
  number: 3,
  date: '2026-12-10',
  title: "The Captain's Log",
  stop: { name: "The Captain's Cabin", icon: 'logbook' },
  hostIntro: [
    "Frostbeard's logbook. Locked, with three number wheels.",
    "He wrote himself three riddles so he wouldn't forget the combination.",
    "Between us, {name}: he's not that bright. You've got this.",
  ],
  gameType: 'riddle-lock',
  gameConfig: {
    riddles: [
      {
        lines: [
          'Gold and round, they came by post',
          'in the song we all know most.',
          'After the calling birds, before the geese:',
          'how many rings? Count every piece.',
        ],
        answer: 5,
        picture: 'rings',
      },
      {
        lines: [
          'We fly by night, we pull as one;',
          'our famous friend joined later on.',
          'Leave out the one with the shiny nose:',
          'how many of us, in two neat rows?',
        ],
        answer: 8,
        picture: 'reindeer',
      },
      {
        lines: [
          'I fall in silence, soft and white,',
          'no twin of mine exists tonight.',
          'Look very closely at my charms:',
          'how many are my frosty arms?',
        ],
        answer: 6,
        picture: 'snowflake',
      },
    ],
  },
  hints: [
    { text: 'Each riddle hides one number. Think of a famous song, a sleigh team, and something that falls from the sky.' },
    { text: "I've drawn you pictures. Just count what you see.", easyMode: true },
    { text: "It's 5, 8, 6." },
  ],
  revealText: [
    "5… 8… 6! It's open!",
    "The last page says: 'Combination for my chest: 586. Password: ask Polly.'",
    "Polly is his parrot. Oh no. I've met Polly.",
  ],
  motif: { id: 'key', name: 'Key', emoji: '🔑' },
};

export default ch3;
