import type { Entry } from '../../games/types';

// Day 13: Pip's Christmas Quiz (design/puzzles/days12-15.md, revision 2). General Christmas trivia, nothing personal.
const day13: Entry = {
  id: 'D13',
  kind: 'day',
  number: 13,
  date: '2026-12-13',
  title: "Pip's Christmas Quiz",
  hostIntro: [
    'Time for the QUIZ round! Ahem.',
    'Eight questions about Christmas. I wrote them myself, so they are extremely fair.',
    'Every right answer makes the bell ring a little louder.',
  ],
  gameType: 'quiz',
  gameConfig: {
    word: 'BELL',
    seed: 1313,
    // the first option is the right one; the game shuffles the display order
    questions: [
      { question: 'In the song, what arrives on the FIRST day of Christmas?', options: ['A partridge in a pear tree', 'Two turtle doves', 'Three French hens', 'Five gold rings'], answer: 0 },
      { question: 'Which reindeer has the red nose?', options: ['Rudolph', 'Dasher', 'Comet', 'Blitzen'], answer: 0 },
      { question: 'What do people traditionally kiss under at Christmas?', options: ['Mistletoe', 'Holly', 'Ivy', 'The fridge light'], answer: 0 },
      { question: 'In "Jingle Bells", what are they dashing through the snow in?', options: ['A one-horse open sleigh', 'A two-reindeer sleigh', 'A second-hand sleigh', 'A snowplough'], answer: 0 },
      { question: 'What did the three wise men bring?', options: ['Gold, frankincense and myrrh', 'Gold, silver and bronze', 'Socks, mostly', 'Milk and biscuits'], answer: 0 },
      { question: 'Which country is usually credited with starting the Christmas tree tradition?', options: ['Germany', 'Norway', 'Canada', 'Italy'], answer: 0, comment: 'Germany! Officially. (But between us: it was actually Alsace.)' },
      { question: 'In the UK, what is the day after Christmas called?', options: ['Boxing Day', 'Wrapping Day', 'Leftovers Day', 'Second Christmas'], answer: 0 },
      { question: "Which of these is NOT one of Santa's reindeer?", options: ['Biscuit', 'Vixen', 'Cupid', 'Prancer'], answer: 0 },
    ],
  },
  hints: [
    { text: "No trick questions. Go with your first instinct. Mine is always wrong, so don't ask me." },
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
