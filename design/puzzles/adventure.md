# The Grand Adventure: The Hunt for Frostbeard's Treasure

**Revision 1.** Puzzle spec for entries `A1` to `A5` (the days 1–10 replacement) and their five game types. Engine contract: [../web-engine-spec.md](../web-engine-spec.md), especially section 7 (game interface) and section 10.3 (the treasure trail).

## 1. Story and shape

Captain Frostbeard, a snowman pirate with an icicle beard and a parrot called Polly, has taken the first ten days of the calendar and buried them as treasure. He dropped his map. Pip and the player follow its trail through five stops. **Nothing is won along the way**: each chapter only moves the marker along the trail. The treasure is the real chest, at the end.

Each chapter hands the next one a clue, and the last chapter uses all three:

| Chapter | Game type | She finds | Used in |
|---|---|---|---|
| A1 The Message in the Bottle | `hidden-word` | the word COMPASS | sends her to the boathouse; the compass is used in A5 |
| A2 The Boathouse | `pipes` | the compass itself | A5 |
| A3 The Captain's Log | `riddle-lock` | the number 586 | A5 |
| A4 The Parrot | `liar` | the password BARNACLE | A5 |
| A5 X Marks the Spot | `chest-lock` | the chest; then the real box code | the end |

About 30 to 40 minutes in all. Every chapter: no timer, no fail state, unlimited tries, three hints, an easy mode on hint 2, and `finishNow()` for GM. A1–A4 have no box: finishing the game solves the chapter. A5 finishes into the reveal and code stages like a day.

On every chapter's result stage Pip says that chapter's `revealText` (one bubble per tap) above the trail map.

Shared look: these games sit on the night background like everything else, but anything that belongs to Frostbeard (his note, his log, his map, the beach) uses the parchment `#F3E3B5` with ink `#5B3A1E`, so the hunt has its own feel.

All answers typed by the player are compared after upper-casing and removing everything except A–Z or 0–9.

---

## 2. A1: The Message in the Bottle (`hidden-word`)

**What she does.** A corked bottle bobs at the bottom of the screen. Tap it: the cork pops, a parchment unrolls. The note is made of cut-out letters, ransom-note style: every letter on its own little scrap, tilted a few degrees, in mixed typefaces and scrap colours. Seven scraps are a colour none of the others have. Read in order they spell a word. She types it.

**The note** (line breaks as shown; letters in square brackets are the seven secret ones):

```
AHOY PIP!
I TOOK THE FIRST TEN DAYS
OF YOUR [C]ALENDAR.
THE L[O]OT IS [M]INE NOW.
CATCH ME IF YOU CAN!
[P]OLLY S[A]Y[S] HI.
HA HA HARR!
— CAPTAIN FRO[S]TBEARD
```

- Ordinary scraps: a random mix of three papers, `#F4F6FB`, `#E8D9A8` and `#B8C7E8`, with dark ink `#1B2140`. Seeded, so it looks the same every time.
- Secret scraps: `#E5484D` with white letters. No other scrap is red.
- Each scrap is tilted by a seeded random −5° to +5° and nudged up or down by up to 2 px. Typeface per scrap: one of the heading font, the body font in heavy weight, or a serif. Words must stay readable; spaces are real gaps.
- The whole note must fit a 343 px wide parchment without horizontal scrolling. Wrap only at the given line breaks; size the scraps to fit the longest line.

**Answer:** `COMPASS`. Below the note: a field "The hidden word is…" and a **Check** button. Wrong answer: the field shakes, Pip: "Hmm, that's not it. Look at the letters again." Right answer: the seven red scraps lift out and line up as COMPASS, `sfx.good`, then `complete()`.

**Easy mode:** every ordinary scrap fades to 30 % opacity.

**Content**

- `hostIntro`: "Look, {name}! A bottle washed up. There's a note inside." / "It's from Captain Frostbeard. Rude handwriting. Ruder scissors." / "Some of these letters look… different. I think he's hiding a word!"
- hints: (1) "Some of those letters don't match the others. Look at the colours." (2, easy) "I've faded the boring letters. Read the red ones, top to bottom." (3) "It spells COMPASS. Type COMPASS."
- `revealText`: "COMPASS! Of course. You can't follow a treasure map without one." / "Frostbeard keeps his in the boathouse. To the boathouse!"
- `gameConfig`: `{ lines: [the eight lines with the bracket marks], answer: 'COMPASS', seed: 101 }`

---

## 3. A2: The Boathouse (`pipes`)

**What she does.** The boathouse door is frozen shut. A kettle of hot cocoa sits on the left, the door's thaw valve on the right, and between them a 5 × 5 grid of pipe pieces, all twisted the wrong way. Tap a piece to turn it a quarter turn. Cocoa fills every pipe connected to the kettle, live, so she can see how far it gets. When it reaches the valve, the ice melts and the door swings open on the compass.

**Rules**

- Pieces: straight (two opposite openings), elbow (two adjacent), tee (three). Each has a rotation 0–3.
- The kettle feeds the left side of the top-left cell. The valve is on the right side of the bottom-right cell.
- **Flow:** starting from the kettle, a cell is filled if it is reached through a pair of openings that face each other. Recompute after every turn. Filled pipes are cocoa brown `#8B5A2B` with a lighter stripe; empty pipes are steel `#9AA3C7`.
- **Solved** as soon as the valve is reached, by any route.
- A tap turns the piece clockwise with a 90 ms spin and `sfx.tap`. Tiles are at least 56 px.

**Generating the board** (seeded by `gameConfig.seed`, identical every visit)

1. Make a random self-avoiding path of orthogonal steps from the top-left cell to the bottom-right cell, 10 to 16 cells long (retry until it is).
2. Give each path cell the straight or elbow piece that fits, in its solved rotation. Turn three path cells that have a free neighbour into tees, with the extra opening toward that neighbour.
3. Fill every other cell with a random piece and rotation.
4. Scramble: turn each path cell by one to three quarter turns so that it is not in a solving rotation (a straight has only two distinct positions: turn it by one). Then confirm the board is not already solved; if it is, scramble again.

**Easy mode:** path cells get a faint gold outline. A path cell that is in its solved rotation locks (ignores taps) and shows a small rivet.

**Finishing:** cocoa reaches the valve; the ice over the door (drawn above the grid as a small scene: a plank door glazed in pale blue) cracks and fades; the door opens to show a brass compass; `sfx.good`; `complete()`. `finishNow()` turns every path cell to its solved rotation one after another, then finishes the same way.

**Content**

- `hostIntro`: "The boathouse! The compass is inside." / "The door is frozen solid. Typical snowman security." / "These pipes used to carry hot cocoa. Get it flowing to the door and the ice will melt."
- hints: (1) "Follow the cocoa. Find where it stops and turn that piece." (2, easy) "I've marked the pipes that matter in gold. The ones that click into place are right." (3) "Stand back! I'll do the plumbing." (taking hint 3 runs `finishNow()`)
- `revealText`: "The door's open, and there's the compass!" / "The needle points to the Captain's cabin. He writes EVERYTHING in his log."
- `gameConfig`: `{ cols: 5, rows: 5, seed: 205 }`

For hint 3 the engine needs a way to tell the game "solve yourself". Add an optional `solve?(): void` to `GameInstance`; when a chapter's third hint has `solve: true` in its `Hint`, the engine calls it after showing the text. (`Hint` gains `solve?: boolean`.) For games without `solve`, nothing happens beyond the text.

---

## 4. A3: The Captain's Log (`riddle-lock`)

**What she does.** A battered logbook with a three-wheel combination lock. On the open page, three riddles; each one's answer is a single digit. Under each riddle, a digit wheel (0–9) with large up and down buttons. **Try the lock** checks all three.

**The riddles** (keep the line breaks)

1.
```
Gold and round, they came by post
in the song we all know most.
After the calling birds, before the geese:
how many rings? Count every piece.
```
Answer **5**.

2.
```
We fly by night, we pull as one;
our famous friend joined later on.
Leave out the one with the shiny nose:
how many of us, in two neat rows?
```
Answer **8**.

3.
```
I fall in silence, soft and white,
no twin of mine exists tonight.
Look very closely at my charms:
how many are my frosty arms?
```
Answer **6**.

**Combination: 5 8 6.**

- Wheels start at 0 0 0. Each tap of an arrow: `sfx.tick`. Wheels wrap around.
- **Try the lock** with a wrong combination: the lock rattles, and each wheel shows a small tick or cross for two seconds, so she always knows which riddles she has right.
- Right combination: the shackle springs open, the page turns to a new page stamped "CHEST COMBINATION 586" with the scrawl "password: ask Polly", `sfx.good`, `complete()`.

**Easy mode:** a small picture appears beside each riddle: five gold rings, eight reindeer heads in two rows of four, one six-armed snowflake.

**Content**

- `hostIntro`: "Frostbeard's logbook. Locked, with three number wheels." / "He wrote himself three riddles so he wouldn't forget the combination." / "Between us, {name}: he's not that bright. You've got this."
- hints: (1) "Each riddle hides one number. Think of a famous song, a sleigh team, and something that falls from the sky." (2, easy) "I've drawn you pictures. Just count what you see." (3) "It's 5, 8, 6."
- `revealText`: "5… 8… 6! It's open!" / "The last page says: 'Combination for my chest: 586. Password: ask Polly.'" / "Polly is his parrot. Oh no. I've met Polly."
- `gameConfig`: `{ riddles: [{ lines: [...], answer: 5, picture: 'rings' }, { ..., answer: 8, picture: 'reindeer' }, { ..., answer: 6, picture: 'snowflake' }] }`

---

## 5. A4: The Parrot (`liar`)

**What she does.** Polly the parrot sits on her perch. She knows the chest's password. She answers any question with YES or NO, but **every second answer she gives is a lie**: her 1st, 3rd, 5th… answers are true, her 2nd, 4th, 6th… are false, no matter what was asked. The player works that out by asking things she already knows, then asks about the password.

**Screen**

- Polly: a 16 × 16 pixel-art parrot (green body, red head, yellow beak, a tiny pirate eyepatch), with a speech bubble for her answer.
- **Questions:** seven buttons, in this order. Each may be asked any number of times.

| Question | True answer |
|---|---|
| "Are you a parrot?" | yes |
| "Is snow warm?" | no |
| "Is Pip a penguin?" | yes |
| "Is the password DOUBLOON?" | no |
| "Is the password BARNACLE?" | yes |
| "Is the password CUTLASS?" | no |
| "Is the password MAROON?" | no |

- **Notebook:** a numbered list of everything asked so far and Polly's answer ("1. Are you a parrot? YES"). It scrolls inside its own box; the newest line is always visible. The numbering matters: it is how the pattern is found.
- **"I know the password!"** opens four buttons: DOUBLOON, BARNACLE, CUTLASS, MAROON.

**Rules**

- A counter starts at 0. Each question asked adds 1. Polly tells the truth when the counter is odd and lies when it is even. She says "YES! Squawk!" or "NO! Squawk!" with a head bob and `sfx.tap`.
- Choosing a wrong password: Polly cackles "WRONG! HA HARR!", nothing else happens, and it is not added to the notebook or the counter. Choosing BARNACLE: Polly gasps, flops off her perch in a dramatic faint, `sfx.good`, `complete()`.

**Easy mode:** in the notebook every even-numbered line is tinted `--berry` at 25 % and marked "fib?".

**Content**

- `hostIntro`: "That's Polly. She knows the password to the chest." / "One problem: Polly fibs. A LOT. But always in the same way." / "Ask her things, work out when she's fibbing, then tell me the password."
- hints: (1) "Ask Polly something you already know the answer to. Then ask it again. See what happens?" (2, easy) "Polly fibs every SECOND time. I've marked the fishy answers in your notebook." (3) "The password is BARNACLE."
- `revealText`: "BARNACLE! And she fainted. Very dramatic bird." / "Map, compass, number, password. We have everything. Time to dig!"
- `gameConfig`: `{ questions: [{ text, truth }...], candidates: ['DOUBLOON', 'BARNACLE', 'CUTLASS', 'MAROON'], answer: 'BARNACLE' }`

---

## 6. A5: X Marks the Spot (`chest-lock`)

Two short steps: find the chest, then open it.

**Step 1: dig.** A beach: a 6 × 4 grid of sand tiles on parchment, and under it the brass compass with a needle and a one-word reading. The chest is buried under column 5, row 3 (counting from 1 at the top left). Tapping a tile digs it (a dark hole, `sfx.tap`). After every miss the needle swings to point from the tile just dug toward the chest, in eight directions, and the reading says it in words ("North-east", "South", …; up the screen is North). Before the first dig the needle spins lazily and the reading says "Dig anywhere!". Digging the right tile: the chest's lid appears in the hole, `sfx.good`, and step 2 slides in. Typical play: three or four digs.

**Step 2: the lock.** A pixel-art chest with a lock that has three digit wheels (same control as A3) and a word field. A **"Your clues"** strip lists what she has collected, each with its stop's icon:

- From the bottle: COMPASS
- From the log: 586
- From Polly: BARNACLE

**Open it** checks both. If something is wrong the lock rattles and says which part ("The number is right. The word isn't." and so on). When both are right: the lid flies open, gold coins burst out (a confetti burst of gold discs), `sfx.solve`, then `complete()`.

The engine then shows the reveal stage with the chest instructions from engine spec 10.4, and the code field.

**Easy mode:** step 1 is skipped (the chest is already dug up) and the wheels are pre-set to 5 8 6; she only types the word.

**Content**

- `title`: 'X Marks the Spot', motif key, code `SLEIGH`, box `XL` (unchanged from the engine spec).
- `hostIntro`: "This is it, {name}. The X is somewhere on this beach." / "Use the compass to find the chest. Then open it with everything you've learned."
- hints: (1) "The compass points from your last hole toward the chest. And you already know the number and the password: check your clues." (2, easy) "I dug it up for you and set the number. Just type the password from Polly." (3) "586 and BARNACLE. Then open the big chest with the KEY on it."
- `revealText`: "It's OPEN! Gold everywhere!" / "Wait. It's chocolate. EVEN BETTER." / "This was only his map chest. The real treasure is in the big chest with the KEY on it!"
- `gameConfig`: `{ cols: 6, rows: 4, chest: [5, 3], number: '586', word: 'BARNACLE', clues: [{ stop: 'bottle', label: 'From the bottle', value: 'COMPASS' }, { stop: 'logbook', label: 'From the log', value: '586' }, { stop: 'parrot', label: 'From Polly', value: 'BARNACLE' }] }`

---

## 7. Acceptance

- Each chapter is playable with one thumb at 375 × 667 with no horizontal scrolling; every tap target is at least 44 px.
- Each chapter can be finished three ways: by playing, with hint 3, and with the GM "finish puzzle now" shortcut.
- Easy mode can be switched on mid-game without losing progress in that chapter.
- Unit tests (pure logic only): the pipes generator always produces a solvable board that does not start solved, for seeds 1 to 200, and its flow function agrees with a brute-force check on a few hand-made boards; Polly's truthfulness for the first ten answers; the hidden word spelled by the bracketed letters equals `answer`; the three riddle answers equal the chest number in A5's config; the compass direction for a few tiles.
- The content validator additionally fails if A5's `number` or `word` differ from A3's combination or A4's `answer`, or A1's bracketed letters do not spell its `answer`.
