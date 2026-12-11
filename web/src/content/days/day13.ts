import type { Entry } from '../../games/types';

// Day 13: How Well Do You Know Us? (design/puzzles/days12-15.md). Questions: personal.ts, quiz13.
const day13: Entry = {
  id: 'D13',
  kind: 'day',
  number: 13,
  date: '2026-12-13',
  title: 'How Well Do You Know Us?',
  hostIntro: [
    'Time for the ROMANCE round! Ahem.',
    'Eight questions about you and {me}. I have been briefed. Extensively.',
    'Every right answer makes the bell ring a little louder.',
  ],
  gameType: 'quiz',
  gameConfig: { source: 'quiz13', word: 'BELL', seed: 1313 },
  hints: [
    { text: 'No tricks here. Think back: these are all things you two actually did. Allegedly.' },
    { text: "Fine: fifty-fifty. I've crossed out two wrong answers on every question.", easyMode: true },
    { text: 'It spells BELL. Open the box with the bell on it.' },
  ],
  revealText: ["B… E… L… L! It's a BELL!", 'Ring-a-ding! Your treat is in the box with the bell on it.'],
  motif: { id: 'bell', name: 'Bell', emoji: '🔔' },
  code: 'TINSEL',
  boxSize: 'S',
  slipLine: "Rings a bell, doesn't it?",
};

export default day13;
