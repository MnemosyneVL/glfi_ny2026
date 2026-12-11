import type { Entry } from '../../games/types';

// Day 20: Elf Logic (design/puzzles/days20-24.md).
const day20: Entry = {
  id: 'D20',
  kind: 'day',
  number: 20,
  date: '2026-12-20',
  title: 'Elf Logic',
  hostIntro: [
    'The elves hung up their stockings and each asked for one gift. Then they lost the list.',
    'Three elves, three colours, three gifts, four clues.',
    "Work out who has which. No rush: it's pure logic.",
  ],
  gameType: 'logic',
  gameConfig: {
    elves: [{ id: 'bramble', name: 'Bramble' }, { id: 'fizzwick', name: 'Fizzwick' }, { id: 'dottie', name: 'Dottie' }],
    colours: ['red', 'green', 'blue'],
    gifts: [{ id: 'yoyo', label: 'yo-yo' }, { id: 'kite', label: 'kite' }, { id: 'drum', label: 'drum' }],
    clues: [
      'The elf with the blue stocking asked for the kite.',
      'Fizzwick did not ask for the yo-yo, and did not ask for the kite.',
      'The yo-yo is going into the green stocking.',
      "Bramble's stocking is not green.",
    ],
    extraClue: "Dottie's stocking is not red.",
    solution: {
      bramble: { colour: 'blue', gift: 'kite' },
      fizzwick: { colour: 'red', gift: 'drum' },
      dottie: { colour: 'green', gift: 'yoyo' },
    },
  },
  hints: [
    { text: 'Start with clue 2: it leaves Fizzwick only one possible gift. Then ask which colours are left for it.' },
    { text: "Here's an extra clue. And from now on I'll show you which elves are wrong when you check.", easyMode: true },
    { text: "It's the STOCKING. Open the box with the stocking on it." },
  ],
  revealText: ['Solved! Three happy elves, and three very full…', '…STOCKINGS! Your treat is in the box with the stocking on it.'],
  motif: { id: 'stocking', name: 'Stocking', emoji: '🧦' },
  code: 'NUTMEG',
  boxSize: 'M',
  slipLine: 'Logically, this one is yours.',
};

export default day20;
