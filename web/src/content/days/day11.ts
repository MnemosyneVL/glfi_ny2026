import type { Entry } from '../../games/types';

// Day 11: Jigsaw. Spec: design/puzzles/day11-jigsaw.md, section 7.
const day11: Entry = {
  id: 'D11',
  kind: 'day',
  number: 11,
  date: '2026-12-11',
  title: 'Jigsaw',
  hostIntro: [
    'DAY ELEVEN! I painted you a picture, {name}. I was very proud of it.',
    "Then I sneezed. It's in sixteen pieces now.",
    "Put it back together and I'll tell you which box is yours.",
  ],
  gameType: 'jigsaw',
  gameConfig: { cols: 4, rows: 4, seed: 1111, scene: 'moon' },
  hints: [
    { text: 'Corners first: they have two flat sides. Then look for the pieces that glow.' },
    {
      text: "Fine, I'll help. I've sketched the picture on the board and made the pieces extra sticky.",
      easyMode: true,
    },
    { text: "It's the MOON. Open the box with the moon on it." },
  ],
  revealText: ["It's… the MOON! I painted that. With flippers.", "Tonight's treat is in the box with the moon on it."],
  motif: { id: 'moon', name: 'Moon', emoji: '🌙' },
  code: 'FROST',
  boxSize: 'S',
  slipLine: 'You found the moon. Pip is over it.',
};

export default day11;
