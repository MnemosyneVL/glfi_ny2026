# Web game engine spec (Phase 2)

**Revision 1.** Design authority for everything under `/web` except individual puzzles, which get their own spec in `design/puzzles/`. The brief ([advent-calendar-brief.md](../advent-calendar-brief.md), sections 1, 4, 5.4, 6, 7) gives the intent; this document fixes the rules, numbers, formats and wording. Where they differ, this document wins.

Ground rules that override every clever idea: fully static, no backend, no anti-cheat or obfuscation, mobile-first (375 px wide, touch), English, original assets only, **keep it light**.

---

## 1. Stack and layout

- Vite + TypeScript (strict), vanilla DOM. No UI framework, no state library, no CSS framework. No service worker.
- `base: './'` in the Vite config, and hash routing, so the build works under any GitHub Pages path without knowing the repo name.
- Fonts self-hosted through npm (`@fontsource/press-start-2p` for headings, `@fontsource/nunito` for body; both OFL). No requests to Google Fonts.
- Dev dependencies allowed: `vite`, `typescript`, `vitest`, `tsx`, the two fontsource packages. Nothing else without a reason stated in the report.

```
web/
  index.html
  vite.config.ts  tsconfig.json  package.json
  public/           manifest.webmanifest, icon-192.png, icon-512.png (rendered from Pip)
  src/
    main.ts  router.ts
    state/          store.ts (localStorage), savecode.ts, scoring.ts, clock.ts (today + GM override)
    ui/             screens (home, entry, savecode, howto, results, gm, gmsheet) and shared widgets
    games/          types.ts, registry.ts, placeholder.ts, jigsaw/...
    audio/          sfx.ts
    art/            pip.ts (sprite), motifs.ts (icons)
    content/        config.ts, personal.ts, pip-lines.ts, entries.ts (ordered index),
                    adventure/ch1.ts..ch5.ts, days/day11.ts..day24.ts
    styles/
  scripts/check-content.ts     (npm run check)
  tests/                       (vitest)
.github/workflows/deploy.yml   (at the repository root)
README.md                      (at the repository root: run, test, deploy)
```

`npm run dev`, `build`, `preview`, `typecheck`, `check` (content validator), `test` must all exist and pass.

---

## 2. Entries

There are 19 **entries**, always in this order:

| # | id | kind | points | has a box |
|---|---|---|---|---|
| 0–4 | `A1` … `A5` | chapter of the Grand Adventure | 60 each | only `A5` (the XL chest) |
| 5–18 | `D11` … `D24` | day | 100 each | yes |

Base maximum 5 × 60 + 14 × 100 = **1700**.

**Progress is a single number**, `progress` = how many entries are solved (0 to 19). Entries are solved strictly in order, so entry `i` is *solved* if `i < progress`, *current* if `i == progress`, *locked* if `i > progress`. There is no other notion of "solved". (GM tools change `progress`; they cannot create gaps.)

Dates: chapters carry `2026-12-10`; day N carries `2026-12-N`. Comparison uses the device's local date.

### 2.1 Entry content shape

One file per entry, default-exporting this (types in `games/types.ts`):

```ts
interface Entry {
  id: string;                 // 'A1'..'A5', 'D11'..'D24'
  kind: 'chapter' | 'day';
  number: number;             // chapter 1..5 or day 11..24
  date: string;               // ISO, see above
  title: string;
  hostIntro: string[];        // 1 to 3 short lines
  gameType: string;           // key in the game registry
  gameConfig: unknown;        // passed to the game untouched
  hints: [Hint, Hint, Hint];  // nudge, strong, tell
  revealText: string[];       // shown when the puzzle is finished
  bonus?: { description: string };
  // box entries only (A5 and all days):
  motif?: { id: string; name: string; emoji: string };   // icon looked up in art/motifs.ts by id
  code?: string;              // 5 to 7 letters, upper case
  boxSize?: 'S' | 'M' | 'L' | 'XL';
  slipLine?: string;          // the cute line on the paper slip
}
interface Hint { text: string; easyMode?: boolean }   // easyMode only meaningful on hint 2
```

`A1`–`A4` share the chest's motif for display purposes but have no `code`.

### 2.2 Content for Phase 2

Day 11 is complete (see `design/puzzles/day11-jigsaw.md`). Every other entry is a **stub**: real `id`, `kind`, `number`, `date`, `title`, `motif`, `code`, `boxSize`, `slipLine` from the table below, `gameType: 'placeholder'`, and hint / intro / reveal texts that are plainly marked placeholders beginning with `TODO(content)`. Stubs must be fully playable through the placeholder game so the whole calendar can be walked in GM sandbox.

| id | title | motif id / name / emoji | code | box | slip line |
|---|---|---|---|---|---|
| A1 | The Ransom Note | key / Key / 🔑 | | | |
| A2 | The Workshop | key | | | |
| A3 | The Frozen Library | key | | | |
| A4 | The Interrogation | key | | | |
| A5 | The Vault | key / Key / 🔑 | SLEIGH | XL | Ten days of loot, recovered. Professor Frostbyte sends his regards. |
| D11 | Jigsaw | moon / Moon / 🌙 | FROST | S | You found the moon. Pip is over it. |
| D12 | The Case of the Missing Cookies | mitten / Mitten / 🧤 | COCOA | M | Case closed. Evidence is edible. |
| D13 | How Well Do You Know Us? | bell / Bell / 🔔 | TINSEL | S | Rings a bell, doesn't it? |
| D14 | Snowflake Catch | snowflake / Snowflake / ❄️ | GINGER | M | No two alike. Same goes for you. |
| D15 | Memory Match | tree / Tree / 🎄 | MERRY | M | A pair worth remembering. |
| D16 | Pip Cooks Christmas Dinner | candle / Candle / 🕯️ | COMET | L | The only thing Pip didn't burn. |
| D17 | Secret Message | snowman / Snowman / ⛄ | HOLLY | S | Decoded. Do not melt. |
| D18 | Spot the Difference | gift / Gift / 🎁 | JINGLE | M | Spot on. |
| D19 | Pip's Choir | note / Music note / 🎵 | CAROL | S | Pitch perfect. Pip is jealous. |
| D20 | Elf Logic | stocking / Stocking / 🧦 | NUTMEG | M | Logically, this one is yours. |
| D21 | Emoji Movie Night | candycane / Candy cane / 🍬 | WREATH | S | Two thumbs up. Five stars. |
| D22 | Slide Puzzle | reindeer / Reindeer / 🦌 | IGLOO | M | Everything in its right place. |
| D23 | Sleigh Run | star / Star / ⭐ | CIDER | L | A soft landing. |
| D24 | This Is Us | heart / Heart / ❤️ | TOASTY | L | The best one was never in a box. |

### 2.3 Config (`content/config.ts`) and personal (`content/personal.ts`)

```ts
config = {
  points: { day: 100, chapter: 60 },
  hintCost: [10, 10, 20],          // nudge, strong, tell (cumulative)
  wrongBoxCost: 50, wrongBoxCap: 3,
  solvedFloor: 10, bonusPoints: 10,
  rank: { S: 0.85, A: 0.65 },      // share of the base maximum; otherwise B
  bags: { B: 1, A: 2, S: 3 },
  gmPin: '2412',
  strictDates: false,
}
personal = {                       // every field carries a TODO(personal) comment
  herName: 'Player One',
  myName: 'your favourite person',
  closingMessage: ['TODO(personal): closing message, line 1', '...'],
}
```

---

## 3. State, scoring, codes

### 3.1 Stored state

`localStorage` key `glfi.v1`, one JSON object:

```ts
{ progress: number,
  entries: Record<EntryId, { hints: 0|1|2|3, wrong: 0|1|2|3, bonus: boolean }>,   // all 19 always present
  local: {                                  // never part of the save code
    wrongSeen: Record<EntryId, string[]>,   // wrong-box codes already penalised on that entry
    earlyOk: EntryId[],                     // entries where "play early" was confirmed
    muted: boolean,
    started: boolean } }                    // false until New game / Load on first visit
```

Corrupt or missing JSON → treat as first visit. All reads and writes go through `state/store.ts`; nothing else touches `localStorage`.

### 3.2 Scoring (pure functions in `state/scoring.ts`)

For an entry with base `B`:

- `hintCost` = sum of the first `hints` values of `config.hintCost` → 0, 10, 20, 40.
- `raw = B − hintCost − wrong × wrongBoxCost`.
- **Solved:** `score = max(solvedFloor, raw) + (bonus ? bonusPoints : 0)`. **Not solved:** `score = 0`.
- `available` (shown on the current entry as "worth X right now") = `max(solvedFloor, raw)`.
- `total` = sum of scores. `rank` = S if `total ≥ 0.85 × 1700`, A if `≥ 0.65 × 1700`, else B (bonus points count toward the total, the denominator stays 1700).

The running total is always visible. **The rank is never shown outside the results ceremony and GM mode.**

### 3.3 Hints

Three steps per entry, taken strictly in order, always one tap away while an entry is open. Tapping "Hint" opens a sheet showing the steps already taken (their text stays readable for free) and the next step with its price. Taking a step: `hints += 1`, show the text. If the step has `easyMode` and the game supports it, switch the game to easy mode immediately.

Step 3 always names the motif outright for box entries ("Open the box with the moon on it"), or gives the answer outright for `A1`–`A4`.

The sheet always carries the line: **"Asking me costs less than opening the wrong box!"**

### 3.4 Entering a box code

An "I have a code" button is visible on every entry screen at every stage (also before the puzzle is finished). Input is normalised: upper-case, everything except A–Z removed.

Let `cur` be the current entry and `own` the code of its box (`A1`–`A4` use the chest's code, i.e. `A5`'s).

| Input is… | Result |
|---|---|
| `own`, and `cur` is a box entry | **Solved.** `progress += 1`, go to the result stage. |
| `own`, and `cur` is `A1`–`A4` | No penalty, nothing solved. Pip: the vault isn't open yet, put the lid back. |
| the code of a **later** entry's box | **Wrong box.** If that code is not yet in `wrongSeen[cur]`: add it and `wrong = min(cap, wrong + 1)`. If it is already there: no further penalty, Pip says he already knows about that one. |
| the code of an already solved entry | "Already solved!" No penalty. |
| anything else | "Hmm, typo?" No penalty. |

In GM sandbox the same logic runs against the sandbox copy of the state.

### 3.5 Soft date gate

Opening the current entry when today is before its `date`: with `strictDates: false`, a playful confirm ("It's not Dec 17 yet… travelling? Play early!") with **Play early** and **I'll wait**; confirming is remembered in `earlyOk`. With `strictDates: true` the entry is simply shown as "opens on Dec 17". Overdue entries are just available.

---

## 4. Save code

Encodes exactly `progress` and the 19 × (`hints`, `wrong`, `bonus`).

Bit layout, most significant bit first:

| Bits | Field |
|---|---|
| 4 | version = 1 |
| 5 | `progress` (0–19) |
| 19 × 4 | per entry in order: `hints` (2 bits), `wrong` (2 bits) |
| 19 | `bonus` flag per entry in order |
| 16 | CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF, no reflection, no final xor) over the first 104 bits packed as 13 bytes |

120 bits → **24 characters** of Crockford Base32 (`0123456789ABCDEFGHJKMNPQRSTVWXYZ`), shown as six groups of four: `XXXX-XXXX-XXXX-XXXX-XXXX-XXXX`.

Decoding: upper-case; drop spaces and dashes; map `O`→`0`, `I` and `L`→`1`; then require exactly 24 valid characters, a matching CRC, version 1 and `progress ≤ 19`. Each failure has its own friendly message (wrong length / unknown character / "one of those characters is off" / "from a newer version").

Loading a code replaces `progress` and `entries`, clears `wrongSeen` and `earlyOk`, sets `started`.

Where it appears: the **Save code** screen (code, "Copy code", "Copy link" which is the current URL with `#/load/<code>`, and an "Enter a code" field); automatically on the result stage of every solved entry; the first-visit choice; GM mode.

`#/load/<code>`: validate, then ask before replacing existing progress ("This replaces the progress on this device").

Required tests (vitest): round trip for an empty game, everything solved with nothing used, everything solved with 3 hints + 3 wrong + bonus everywhere, and a handful of random states; any single changed character is rejected; `O/I/L`, lower case, spaces and dashes are accepted; scoring edge cases from 3.2 (floor, bonus, unsolved = 0, rank boundaries at exactly 85 % and 65 %).

---

## 5. Routes and screens

| Route | Screen |
|---|---|
| `#/` | Home |
| `#/adventure/<1-5>`, `#/day/<11-24>` | Entry |
| `#/save` | Save code |
| `#/load/<code>` | Load confirmation |
| `#/how` | How to play |
| `#/results` | Results ceremony (only once `progress = 19`, or from GM) |
| `#/gm`, `#/gm/play/<entry id>`, `#/gm/sheet` | Game Master |

Unknown routes go home. Opening a locked entry's route goes home with a Pip line.

### 5.1 First visit

If `started` is false: Pip greets, and two buttons: **New game** and **I have a save code**.

### 5.2 Home

- Header: title, running score, mute toggle.
- Pip with one line chosen by situation (first visit, something new available, all caught up, finished).
- The board:
  - one wide **Grand Adventure** tile ("Days 1–10: The Great Candy Heist") showing five chapter pips and the 10 candy tokens filling in two per solved chapter;
  - fourteen day tiles, 11 to 24, in a grid of 4 columns (the last row has two).
  - Tile states: **locked** (dim, padlock), **current** (glowing, gentle bounce; tap to play), **solved** (motif icon and the points earned). Tapping a solved tile reopens its result stage (read-only).
- Buttons: **Save code**, **How to play**. When `progress = 19`: a big **See your results** button.
- No link to GM mode anywhere.

### 5.3 Entry screen: stages

`intro → play → reveal → code → result`, with a persistent top bar (home, title, "worth X right now", Hint, I have a code, mute).

1. **intro:** Pip says `hostIntro`, one bubble per tap; then **Let's go**.
2. **play:** the game from the registry, mounted full-width below the bar. Mistakes are free.
3. **reveal:** when the game reports completion: motif icon large, `revealText`, then Pip: "Find the box with that on it, open it, and bring me the code!" and the code field in place.
4. **code:** the same code sheet that the top-bar button opens (section 3.4).
5. **result:** celebration (confetti burst, fanfare), points for this entry with the breakdown (base, hints, wrong boxes, bonus), new total, the save code with copy buttons, **Back to the calendar**.

Variations: `A1`–`A4` have no reveal/code stages; their game's completion solves the entry directly (go to result; the result shows two candy tokens being collected). `A5` behaves like a day.

A game may report `bonus: true` on completion; the entry's `bonus` flag is set then (and stays set).

### 5.4 Results ceremony

A skippable sequence (tap to advance, about 40 s if untouched): Pip's drumroll intro; three "highlight" lines computed from the save (days solved without hints, bonus stars, wrong-box mishaps, with a kind line for each case including zero); the day-by-day tally (each entry's points ticking in on a ladder); the total counting up; pause; the **rank letter slams in** (B / A / S) with confetti and a chord; "Rank S: claim **3 bonus treat bags** from {myName}!" (bags from config); then `personal.closingMessage`. A **Replay** button at the end.

### 5.5 How to play

Short, in Pip's voice: one puzzle per day; it tells you which box; the box holds a code; bring the code back; hints are cheap, wrong boxes are not; save codes move progress between devices.

---

## 6. Game Master mode

`#/gm` asks for the PIN (`config.gmPin`, plain comparison). Success is remembered for the browser session (`sessionStorage`).

- **Inspector:** paste any save code → per-entry table (solved, hints, wrong, bonus, points), total, percentage, projected rank. Also shows the same for this device's save.
- **Sandbox play:** list of all 19 entries; tapping one opens `#/gm/play/<id>`: the normal entry screen running on an in-memory copy of a fresh state with that entry current, a fixed "SANDBOX: nothing is saved" banner, and a "finish puzzle now" shortcut. Nothing is written to `glfi.v1`.
- **Date override:** a date field ("pretend today is…"), kept in `sessionStorage`, shown as a banner while active.
- **Unlock all:** session flag that lets any entry be opened for real play regardless of order (use with care; it is here for emergencies).
- **Edit / grant:** set `progress` to any value 0–19; edit `hints`, `wrong`, `bonus` of any entry; "mark current entry solved".
- **Reset progress** (with confirmation).
- **Answer key:** entry, date, motif, code, box size.
- **Results preview:** run the ceremony with a synthetic save that lands on B, A or S.
- **Printable sheet** (`#/gm/sheet`): print stylesheet, black on white, no backgrounds. (1) A table: entry, date, box size, sticker motif (icon + name), code. (2) Fifteen cut-out slips in a grid with dashed cut lines, each with the code in large letters and its `slipLine`; sized about 60 × 25 mm so they fit the S box.

---

## 7. Games

```ts
interface GameContext {
  root: HTMLElement;                 // empty container to render into
  config: unknown;                   // entry.gameConfig
  easyMode: boolean;                 // true if hint 2 was already taken
  sfx: Sfx;
  reducedMotion: boolean;
  complete(result?: { bonus?: boolean }): void;   // call once when the puzzle is finished
}
interface GameInstance {
  setEasyMode?(on: boolean): void;   // called when hint 2 is taken mid-game
  finishNow?(): void;                // GM shortcut: jump to the finished state
  destroy(): void;                   // remove listeners, timers, DOM
}
type GameFactory = (ctx: GameContext) => GameInstance;
```

`games/registry.ts` maps `gameType` → factory. Phase 2 ships two: `jigsaw` and `placeholder` (a card saying which game will live here, with a "Pretend I solved it" button and, if the entry has a bonus, a "…with the bonus" button).

Games own everything inside `root` and nothing outside it. The engine owns hints, codes, scoring and navigation.

---

## 8. Look, sound, voice

### 8.1 Visual

| Token | Value | Use |
|---|---|---|
| `--night` | `#0B1026` | page background |
| `--panel` | `#151C3B` | cards, sheets |
| `--panel-2` | `#1F2850` | raised elements |
| `--gold` | `#F2C14E` | primary accent, headings, current tile |
| `--candle` | `#FF9F45` | secondary accent, warnings |
| `--snow` | `#F4F6FB` | body text |
| `--mist` | `#9AA3C7` | secondary text, locked |
| `--mint` | `#6FD08C` | success |
| `--berry` | `#FF6B6B` | penalties |

- Headings in Press Start 2P (never below 12 px, generous line height); body in Nunito, 17 px base, 600 weight for buttons.
- Chunky buttons: 14 px radius, at least 52 px tall, a 4 px darker "underside" that compresses on press. Primary = gold on night; secondary = panel-2 with snow text.
- Subtle falling snow behind everything (one canvas, about 40 flakes, slow). Off under `prefers-reduced-motion`, as are bounces; fades stay.
- Layout: one column, max width 480 px centred on larger screens, safe-area insets respected, `100dvh`. No horizontal scrolling anywhere at 360 px.
- Confetti: small canvas burst in gold, snow, mint and candle.

### 8.2 Pip

A pixel-art penguin with a red bow tie. Defined as a 16 × 16 sprite in code (rows of palette characters) and rendered to crisp SVG rects at any size (`image-rendering: pixelated` where relevant). Palette: body `#1B2140`, belly `#F4F6FB`, beak and feet `#FF9F45`, bow tie `#E5484D`, eye white `#FFFFFF`, pupil `#0B1026`, blush `#FF9FB0`.

Four poses, each its own sprite: **happy** (default), **shocked** (wide eyes, flippers up), **thinking** (one flipper to beak, eyes aside), **cheering** (flippers up, eyes closed arcs). Pip idles with a 2-frame bob. Pip speaks in a speech bubble; long lines never: every line fits three lines at 375 px.

The app icon is Pip (happy) on `--night`.

### 8.3 Motif icons

`art/motifs.ts`: one 16 × 16 pixel-art icon per motif id (15 of them), same technique as Pip, two or three colours each, readable at 28 px. They must be recognisable as: key, moon (crescent), mitten, bell, snowflake, tree, candle, snowman, gift, music note, stocking, candy cane, reindeer head, star, heart.

### 8.4 Sound

WebAudio only, synthesised square/triangle blips, no audio files. The `AudioContext` is created on the first user gesture. Mute persists. Effects: `tap`, `good`, `bad`, `hint`, `snap`, `solve` (short fanfare), `tick` (tally), `drumroll`, `slam`.

### 8.5 Pip's lines (`content/pip-lines.ts`)

Short, warm, a bit theatrical, never mean. `{name}` is `personal.herName`. Where several are listed, pick one at random.

| Key | Lines |
|---|---|
| `firstVisit` | "A NEW CONTESTANT! Welcome to the only advent calendar hosted by a penguin." / "I'm Pip. I host. I also panic. Mostly I host." |
| `homeNew` | "Psst, {name}! Something new just unlocked." / "The board awaits, {name}. So do I. Mostly me." |
| `homeIdle` | "All caught up! I'll just stand here. Looking professional." |
| `homeDone` | "You did ALL of them. I'm not crying, it's just very cold in here." |
| `locked` | "Not yet! Finish the one before it first." |
| `earlyDate` | "It's not {date} yet… travelling? Play early!" |
| `hintUpsell` | "Asking me costs less than opening the wrong box!" |
| `revealAsk` | "Find the box with that on it, open it, and bring me the code!" |
| `codeRight` | "THAT'S THE ONE! Ding ding ding!" / "Correct! I never doubted you. Much." |
| `codeTypo` | "Hmm, typo? That's not a code I know." |
| `codeAlready` | "Already solved! You're thorough. I like that." |
| `codeWrongBox` | "That's the code from the {motif} box, a different day! 😱" then "Close it back up. No snacking. 👀" |
| `codeWrongAgain` | "Yes, yes, the {motif} box. I already know about that one. 👀" |
| `codeVaultEarly` | "The big box?! The vault isn't open yet! Lid back on, detective." |
| `saveHelp` | "This code is your whole game. Type it on another device and carry on there." |
| `sandbox` | "SANDBOX: nothing is saved." |

---

## 9. Tooling

- **Content validator** (`npm run check`): fails on wrong entry count or order; duplicate ids, codes or motif ids among box entries; a code that is not 5–7 letters A–Z; a missing code, motif, box size or slip line on a box entry; fewer than three hints or an empty hint; empty `hostIntro` or `revealText`; a `gameType` missing from the registry; a motif id with no icon; dates out of sequence; box-size counts different from 5 S, 6 M, 3 L, 1 XL. It **warns** (does not fail) on every `TODO(content)` and `TODO(personal)` and prints the count.
- **Deploy:** `.github/workflows/deploy.yml` builds `/web` on pushes to `main` and publishes `web/dist` with the official Pages actions. The README explains the one-time Pages setting, local commands and how `base: './'` makes the repo name irrelevant.
- **Do not** create the git repository, commit or push. That step is the owner's.
