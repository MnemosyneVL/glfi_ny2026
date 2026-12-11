import type { Entry } from '../../games/types';

// Day 14: Snowflake Catch (design/puzzles/days12-15.md).
const day14: Entry = {
  id: 'D14',
  kind: 'day',
  number: 14,
  date: '2026-12-14',
  title: 'Snowflake Catch',
  hostIntro: [
    "It's snowing! Quick, {name}, help me catch them in my cocoa mug!",
    'Catch 20 snowflakes before the time runs out. Do NOT catch the coal. It ruins the cocoa.',
  ],
  gameType: 'catch',
  gameConfig: { seconds: 40, target: 20, bonusAt: 35, easyTarget: 12 },
  bonus: { description: 'Catch 35 or more in one round.' },
  hints: [
    { text: 'Stay near the middle and move early. The golden ones count triple.' },
    { text: 'Easy mode: a bigger mug, slower snow, no coal, and you only need 12.', easyMode: true },
    { text: "It's the SNOWFLAKE. Open the box with the snowflake on it." },
  ],
  revealText: ['Look at them swirl together… it\'s one giant SNOWFLAKE!', 'Your treat is in the box with the snowflake on it.'],
  motif: { id: 'snowflake', name: 'Snowflake', emoji: '❄️' },
  code: 'GINGER',
  boxSize: 'M',
  slipLine: 'No two alike. Same goes for you.',
};

export default day14;
