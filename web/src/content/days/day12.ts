import type { Entry } from '../../games/types';

// Day 12: The Case of the Missing Cookies (design/puzzles/days12-15.md).
const day12: Entry = {
  id: 'D12',
  kind: 'day',
  number: 12,
  date: '2026-12-12',
  title: 'The Case of the Missing Cookies',
  hostIntro: [
    'EMERGENCY, {name}! Twelve gingerbread cookies have vanished from the workshop kitchen.',
    'Three elves were nearby. One of them is fibbing. Probably with crumbs on their face.',
    'Question them, check the clues, then tell me who did it.',
  ],
  gameType: 'detective',
  gameConfig: {
    clues: [
      { id: 'plate', title: 'The empty plate', icon: 'plate', text: 'Twelve cookies sat here at 3:00. By 3:45: crumbs. And one curl of gold wrapping ribbon, stuck in the icing.' },
      { id: 'mitten', title: 'A lost mitten', icon: 'mitten', text: 'Found under the kitchen table. Tiny. Green, with a red star. It is a LEFT mitten.' },
      { id: 'trail', title: 'The crumb trail', icon: 'trail', text: 'Gingerbread crumbs lead out of the kitchen, down the hall, and stop at the door of the wrapping room.' },
      { id: 'slip', title: 'The delivery slip', icon: 'slip', text: "From the sleigh shed: 'One bucket of frosting received, 3:10. Signed for by Bramble. The reindeer say thanks.'" },
    ],
    suspects: [
      {
        id: 'bramble', name: 'Bramble', job: 'the baker',
        questions: [
          { q: 'Where were you?', a: 'I took the cookies out at three, then carried frosting to the sleigh shed. It took ages. Reindeer do NOT hold doors.' },
          { q: 'Show me your mittens.', a: "Mittens? In a kitchen? I'd catch fire! I only own oven gloves. Big red ones. See?" },
          { q: 'Who do you think did it?', a: 'Someone small and sneaky. So… any elf. Sorry. Not helpful.' },
        ],
      },
      {
        id: 'fizzwick', name: 'Fizzwick', job: 'the toy tester',
        questions: [
          { q: 'Where were you?', a: 'Testing the bouncy castle. For SAFETY. For three hours. It is very safe.' },
          { q: 'Show me your mittens.', a: 'Both right here! Blue. A left one AND a right one. I never lose things. Except lunch, sometimes.' },
          { q: 'Why are there crumbs on your shirt?', a: "Those are cheese crackers! Smell them. …Please don't smell them." },
        ],
      },
      {
        id: 'dottie', name: 'Dottie', job: 'the gift wrapper',
        questions: [
          { q: 'Where were you?', a: 'In the wrapping room. All afternoon. Never left! Not once! Why would I leave?' },
          { q: 'Show me your mittens.', a: "Here's my lovely green one with the red star. The other? It's… at the dry cleaner's. Both of it." },
          { q: 'Why is there ribbon on the cookie plate?', a: 'Gold ribbon? Lots of elves have gold ribbon. I have… all of it. Oh.' },
        ],
      },
    ],
    culprit: 'dottie',
    wrongReplies: {
      bramble: "Bramble signed for frosting at the sleigh shed at 3:10, and bakers don't wear mittens. Try again!",
      fizzwick: "Fizzwick still has BOTH his mittens, and they're blue. Try again!",
    },
    confession: 'FINE! They smelled like Christmas and I am only one elf!',
    caseNotes: 'The lost mitten is green and it is a LEFT one. Which elf is missing a left mitten?',
    tooEarly: "Already? You've barely looked around! …Go on then.",
  },
  hints: [
    { text: 'Somebody lost something at the scene. Ask everyone about their mittens.' },
    { text: "I've written up my case notes for you. One elf is short exactly one mitten.", easyMode: true },
    { text: 'Dottie did it, and she left her MITTEN behind. Open the box with the mitten on it.' },
  ],
  revealText: [
    'Case closed! And the culprit left one thing at the scene: a MITTEN.',
    'Your treat is in the box with the mitten on it. Dottie says sorry. Sort of.',
  ],
  motif: { id: 'mitten', name: 'Mitten', emoji: '🧤' },
  code: 'COCOA',
  boxSize: 'M',
  slipLine: 'Case closed. Evidence is edible.',
};

export default day12;
