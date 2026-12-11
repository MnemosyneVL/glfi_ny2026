import type { Entry } from '../../games/types';

// Day 16: Pip Cooks Christmas Dinner (design/puzzles/days16-19.md).
const day16: Entry = {
  id: 'D16',
  kind: 'day',
  number: 16,
  date: '2026-12-16',
  title: 'Pip Cooks Christmas Dinner',
  hostIntro: ['Put on an apron, {name}. Tonight you work for a culinary genius.', 'Me. I mean me.'],
  gameType: 'story',
  gameConfig: {
    start: 'S1',
    maxChaos: 9,
    scenes: {
      S1: {
        pose: 'cheering',
        lines: ['Tonight I, CHEF PIP, cook Christmas dinner!', "You're my sous-chef, {name}. First job: the turkey. It is frozen solid."],
        choices: [
          { label: 'Defrost it with a hairdryer', chaos: 1, to: 'S1a' },
          { label: 'Give it a warm bath', chaos: 2, to: 'S1b' },
          { label: 'Just cook it longer. MUCH longer.', chaos: 3, to: 'S1c' },
        ],
      },
      S1a: { pose: 'shocked', lines: ['It works! For eleven seconds.', 'Then the fuse box makes a noise like a sad trombone, and half the lights go out.'], next: 'S2' },
      S1b: { pose: 'thinking', lines: ['The turkey loves its bath. It is floating past the rubber duck.', 'The bathroom is flooded and I have lost a slipper.'], next: 'S2' },
      S1c: { pose: 'shocked', lines: ['Oven to MAXIMUM! Four hours later the turkey is the size of a walnut.', 'The smoke alarm has learned to sing.'], next: 'S2' },
      S2: {
        pose: 'thinking',
        lines: ['Never mind! Side dishes. We need gravy. I cannot find the gravy.'],
        choices: [
          { label: "Use hot chocolate. It's brown.", chaos: 1, to: 'S2a' },
          { label: 'Blend the Christmas pudding', chaos: 3, to: 'S2b' },
          { label: 'Ask the elves for help', chaos: 2, to: 'S2c' },
        ],
      },
      S2a: { pose: 'happy', lines: ['Hot chocolate gravy. Bold.', 'The potatoes taste like dessert now. I ate nine. To check.'], next: 'S3' },
      S2b: { pose: 'shocked', lines: ['The blender had no lid.', "The ceiling is pudding. So is the cat. We don't HAVE a cat. Whose cat is that?"], next: 'S3' },
      S2c: { pose: 'thinking', lines: ['The elves send help: one elf. Dottie.', 'She eats the bread rolls and leaves. You may remember her.'], next: 'S3' },
      S3: {
        pose: 'happy',
        lines: ['Time to set the table! It needs something special in the middle.'],
        choices: [
          { label: 'A tower of oranges', chaos: 1, to: 'S3a' },
          { label: 'ALL the candles. Every single one.', chaos: 3, to: 'S3b' },
          { label: 'A snow sculpture of Pip', chaos: 2, to: 'S3c' },
        ],
      },
      S3a: { pose: 'shocked', lines: ['The orange tower stands for one glorious second.', 'Then: oranges. Everywhere. One is still rolling.'], next: 'S4' },
      S3b: { pose: 'cheering', lines: ["Forty-two candles! It's beautiful! It's also very warm.", 'Is the tablecloth supposed to do that?'], next: 'S4' },
      S3c: { pose: 'happy', lines: ['A snow sculpture of ME. Handsome!', 'It melts into the soup. The soup is now Pip flavour.'], next: 'S4' },
      S4: {
        pose: 'cheering',
        lines: ['Dinner is served! Ish. One last job: the fairy lights, for the big moment.'],
        choices: [
          { label: 'Plug them all into one socket', chaos: 0, to: 'S5' },
          { label: 'Maybe… don\'t?', chaos: 0, to: 'S4b' },
          { label: 'Let me do it', chaos: 0, to: 'S4c' },
        ],
      },
      S4b: { pose: 'happy', lines: ['Too late! I already did.'], next: 'S5' },
      S4c: { pose: 'thinking', lines: ["No no, I've GOT it."], next: 'S5' },
      S5: { pose: 'shocked', dim: true, lines: ['*click*', '*BZZZT*', 'Every light in the house just went out. All of them.', 'It is completely dark.'], next: 'S6' },
      S6: { pose: 'happy', dim: true, candle: true, lines: ['Wait. Look. On the table.', 'One little flame made it through the whole thing.'] },
    },
    closing: {
      S1a: 'Better than a hairdryer, anyway.',
      S1b: 'The turkey is still in the bath, by the way.',
      S1c: 'It lights up the walnut turkey beautifully.',
    },
    ratings: [
      { max: 4, text: 'Practically tidy.' },
      { max: 7, text: 'A triumph.' },
      { max: 9, text: 'Legendary. The fire brigade sends its regards.' },
    ],
  },
  hints: [
    { text: "You can't get this one wrong. I'm the chef: disaster is guaranteed." },
    { text: 'Every path ends the same way. Watch what is still glowing at the very end.' },
    { text: "It's the CANDLE. Open the box with the candle on it." },
  ],
  revealText: ['One CANDLE, still lit. Honestly? Best Christmas dinner ever.', 'Your treat is in the box with the candle on it.'],
  motif: { id: 'candle', name: 'Candle', emoji: '🕯️' },
  code: 'COMET',
  boxSize: 'L',
  slipLine: "The only thing Pip didn't burn.",
};

export default day16;
