import type { Entry } from '../../games/types';

// Day 19: Pip's Choir (design/puzzles/days16-19.md).
const day19: Entry = {
  id: 'D19',
  kind: 'day',
  number: 19,
  date: '2026-12-19',
  title: "Pip's Choir",
  hostIntro: [
    'Presenting… the Pip Family Choir! They only know four notes.',
    'Watch and listen, then tap them in the same order. The song grows by one note every round.',
    "Get to six notes and they'll show you today's picture.",
  ],
  gameType: 'simon',
  gameConfig: { seed: 1919, target: 6, bonusAt: 9, easyTarget: 4 },
  bonus: { description: 'Carry on and repeat a song of 9 notes.' },
  hints: [
    { text: 'Say the scarf colours out loud as they sing: red, blue, blue, green…' },
    { text: 'Easy mode: they sing slower, four notes is enough, and whoever is next gives you a little wave.', easyMode: true },
    { text: "It's the MUSIC NOTE. Open the box with the music note on it." },
  ],
  revealText: ['Bravo! And all those notes together make… a MUSIC NOTE!', 'Your treat is in the box with the music note on it.'],
  motif: { id: 'note', name: 'Music note', emoji: '🎵' },
  code: 'CAROL',
  boxSize: 'S',
  slipLine: 'Pitch perfect. Pip is jealous.',
};

export default day19;
