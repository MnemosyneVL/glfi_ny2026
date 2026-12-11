import type { Entry } from '../../games/types';

// A5: X Marks the Spot (design/puzzles/adventure.md, section 6).
const ch5: Entry = {
  id: 'A5',
  kind: 'chapter',
  number: 5,
  date: '2026-12-10',
  title: 'X Marks the Spot',
  stop: { name: 'The X', icon: 'chest' },
  hostIntro: [
    'This is it, {name}. The X is somewhere on this beach.',
    'Use the compass to find the chest. Then open it with everything you\'ve learned.',
  ],
  gameType: 'chest-lock',
  gameConfig: {
    cols: 6,
    rows: 4,
    chest: [5, 3],
    number: '586',
    word: 'BARNACLE',
    clues: [
      { stop: 'bottle', label: 'From the bottle', value: 'COMPASS' },
      { stop: 'logbook', label: 'From the log', value: '586' },
      { stop: 'parrot', label: 'From Polly', value: 'BARNACLE' },
    ],
  },
  hints: [
    { text: 'The compass points from your last hole toward the chest. And you already know the number and the password: check your clues.' },
    { text: 'I dug it up for you and set the number. Just type the password from Polly.', easyMode: true },
    { text: '586 and BARNACLE. Then open the big chest with the KEY on it.' },
  ],
  revealText: [
    "It's OPEN! Gold everywhere!",
    "Wait. It's chocolate. EVEN BETTER.",
    'This was only his map chest. The real treasure is in the big chest with the KEY on it!',
  ],
  motif: { id: 'key', name: 'Key', emoji: '🔑' },
  code: 'SLEIGH',
  boxSize: 'XL',
  slipLine: 'Ten days of treasure, recovered. Captain Frostbeard is furious.',
};

export default ch5;
