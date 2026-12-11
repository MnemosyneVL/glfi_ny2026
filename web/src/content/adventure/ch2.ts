import type { Entry } from '../../games/types';

// A2: The Boathouse (design/puzzles/adventure.md, section 3).
const ch2: Entry = {
  id: 'A2',
  kind: 'chapter',
  number: 2,
  date: '2026-12-10',
  title: 'The Boathouse',
  stop: { name: 'The Boathouse', icon: 'boathouse' },
  hostIntro: [
    'The boathouse! The compass is inside.',
    'The door is frozen solid. Typical snowman security.',
    'These pipes used to carry hot cocoa. Get it flowing to the door and the ice will melt.',
  ],
  gameType: 'pipes',
  gameConfig: { cols: 5, rows: 5, seed: 205 },
  hints: [
    { text: 'Follow the cocoa. Find where it stops and turn that piece.' },
    { text: "I've marked the pipes that matter in gold. The ones that click into place are right.", easyMode: true },
    { text: "Stand back! I'll do the plumbing.", solve: true },
  ],
  revealText: [
    "The door's open, and there's the compass!",
    "The needle points to the Captain's cabin. He writes EVERYTHING in his log.",
  ],
  motif: { id: 'key', name: 'Key', emoji: '🔑' },
};

export default ch2;
