import type { Entry } from '../../games/types';

// A4: The Parrot (design/puzzles/adventure.md, section 5).
const ch4: Entry = {
  id: 'A4',
  kind: 'chapter',
  number: 4,
  date: '2026-12-10',
  title: 'The Parrot',
  stop: { name: "Polly's Perch", icon: 'parrot' },
  hostIntro: [
    "That's Polly. She knows the password to the chest.",
    'One problem: Polly fibs. A LOT. But always in the same way.',
    'Ask her things, work out when she\'s fibbing, then tell me the password.',
  ],
  gameType: 'liar',
  gameConfig: {
    questions: [
      { text: 'Are you a parrot?', truth: true },
      { text: 'Is snow warm?', truth: false },
      { text: 'Is Pip a penguin?', truth: true },
      { text: 'Is the password DOUBLOON?', truth: false },
      { text: 'Is the password BARNACLE?', truth: true },
      { text: 'Is the password CUTLASS?', truth: false },
      { text: 'Is the password MAROON?', truth: false },
    ],
    candidates: ['DOUBLOON', 'BARNACLE', 'CUTLASS', 'MAROON'],
    answer: 'BARNACLE',
  },
  hints: [
    { text: 'Ask Polly something you already know the answer to. Then ask it again. See what happens?' },
    { text: "Polly fibs every SECOND time. I've marked the fishy answers in your notebook.", easyMode: true },
    { text: 'The password is BARNACLE.' },
  ],
  revealText: [
    'BARNACLE! And she fainted. Very dramatic bird.',
    'Map, compass, number, password. We have everything. Time to dig!',
  ],
  motif: { id: 'key', name: 'Key', emoji: '🔑' },
};

export default ch4;
