// Pip's lines. {name} is personal.herName; other {placeholders} are filled in by the engine.
export const pipLines = {
  firstVisit: [
    'A NEW CONTESTANT! Welcome to the only advent calendar hosted by a penguin.',
    "I'm Pip. I host. I also panic. Mostly I host.",
  ],
  homeNew: [
    'Psst, {name}! Something new just unlocked.',
    'The board awaits, {name}. So do I. Mostly me.',
  ],
  homeIdle: ["All caught up! I'll just stand here. Looking professional."],
  homeHunt: ["Frostbeard's map is right there, {name}. Shall we?", 'A treasure hunt! I packed snacks. I ate the snacks.'],
  homeWait: ["All done for today! I'll be here. Practising my drumroll."],
  chapterDone: ["Trail marked! We're getting closer, {name}.", 'One step nearer the treasure. I can smell chocolate.'],
  treasureFound: ['WE FOUND IT! I mean YOU found it. I supervised.'],
  homeDone: ["You did ALL of them. I'm not crying, it's just very cold in here."],
  locked: ['Not yet! Finish the one before it first.'],
  earlyDate: ["It's not {date} yet… travelling? Play early!"],
  hintUpsell: ['Asking me costs less than opening the wrong box!'],
  revealAsk: ['Find the box with that on it, open it, and bring me the code!'],
  codeRight: ["THAT'S THE ONE! Ding ding ding!", 'Correct! I never doubted you. Much.'],
  codeTypo: ["Hmm, typo? That's not a code I know."],
  codeAlready: ["Already solved! You're thorough. I like that."],
  codeWrongBox: ["That's the code from the {motif} box, a different day! 😱", 'Close it back up. No snacking. 👀'],
  codeWrongAgain: ['Yes, yes, the {motif} box. I already know about that one. 👀'],
  codeVaultEarly: ["The chest?! We haven't even found the X yet! Lid back on, treasure hunter."],
  saveHelp: ['This code is your whole game. Type it on another device and carry on there.'],
  sandbox: ['SANDBOX: nothing is saved.'],
  replay: ["An encore! Go on, show them how it's done."],
  rescue: ['MAYDAY received! Skipping this one. No points lost.', 'Tell {me} what went wrong, so it can be fixed.'],
};

export type PipLineKey = keyof typeof pipLines;
