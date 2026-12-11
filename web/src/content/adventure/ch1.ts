import type { Entry } from '../../games/types';

// A1: The Message in the Bottle (design/puzzles/adventure.md, section 2).
const ch1: Entry = {
  id: 'A1',
  kind: 'chapter',
  number: 1,
  date: '2026-12-10',
  title: 'The Message in the Bottle',
  stop: { name: 'Bottle Beach', icon: 'bottle' },
  hostIntro: [
    "Look, {name}! A bottle washed up. There's a note inside.",
    "It's from Captain Frostbeard. Rude handwriting. Ruder scissors.",
    "Some of these letters look… different. I think he's hiding a word!",
  ],
  gameType: 'hidden-word',
  gameConfig: {
    lines: [
      'AHOY PIP!',
      'I TOOK THE FIRST TEN DAYS',
      'OF YOUR [C]ALENDAR.',
      'THE L[O]OT IS [M]INE NOW.',
      'CATCH ME IF YOU CAN!',
      '[P]OLLY S[A]Y[S] HI.',
      'HA HA HARR!',
      '— CAPTAIN FRO[S]TBEARD',
    ],
    answer: 'COMPASS',
    seed: 101,
  },
  hints: [
    { text: "Some of those letters don't match the others. Look at the colours." },
    { text: "I've faded the boring letters. Read the red ones, top to bottom.", easyMode: true },
    { text: 'It spells COMPASS. Type COMPASS.' },
  ],
  revealText: [
    "COMPASS! Of course. You can't follow a treasure map without one.",
    'Frostbeard keeps his in the boathouse. To the boathouse!',
  ],
  motif: { id: 'key', name: 'Key', emoji: '🔑' },
};

export default ch1;
