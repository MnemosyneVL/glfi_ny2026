import type { Entry } from '../../games/types';

// Day 15: Memory Match (design/puzzles/days12-15.md).
const day15: Entry = {
  id: 'D15',
  kind: 'day',
  number: 15,
  date: '2026-12-15',
  title: 'Memory Match',
  hostIntro: [
    'Memory time! Sixteen cards, eight pairs.',
    'Every pair you find turns over to show a piece of a secret picture. Find them all!',
  ],
  gameType: 'memory',
  gameConfig: { pairs: 8, bonusMaxMisses: 6 },
  bonus: { description: 'Finish with 6 misses or fewer.' },
  hints: [
    { text: 'Go slowly, and say each picture out loud when you flip it. It works. I think.' },
    { text: "I'll flip them all face up for a few seconds. Memorise fast!", easyMode: true },
    { text: "It's the TREE. Open the box with the tree on it." },
  ],
  revealText: ['Every pair found! And look what the backs make: a Christmas TREE!', 'Your treat is in the box with the tree on it.'],
  motif: { id: 'tree', name: 'Tree', emoji: '🎄' },
  code: 'MERRY',
  boxSize: 'M',
  slipLine: 'A pair worth remembering.',
};

export default day15;
