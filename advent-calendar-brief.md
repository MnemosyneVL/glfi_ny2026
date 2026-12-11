# Project Brief: 3D-Printed Puzzle Advent Calendar + Web Game

> **For Claude Code.** This is the complete brief for a new project. Read all of it before you start. Work in the phases below, **in order**, and stop at each checkpoint for my feedback. Today is **December 10**. The deadline is tight: my printer will run nonstop, so **the CAD (Phase 1) is the top priority** and must be ready to test-print within the first session.

---

## 0. The idea in one paragraph

I'm making a late advent calendar for my girlfriend. It has two parts:

1. **Physical:** about 15 small 3D-printed boxes (black PLA), each holding candy. Every box is closed by a sliding Π-profile lid locked with **4 removable quarter-turn latches**, so opening one feels tactile and satisfying. Each lid gets a **hand-drawn sticker** with a motif (moon, star, bell…). The boxes carry **no day numbers**.
2. **Digital:** a static website (GitHub Pages) with one puzzle or mini-game per day. **Solving the puzzle reveals which motif, and therefore which box, to open.** Inside each box is a slip with a **verification code**. She types it into the site to confirm she opened the right box. Points, hints and penalties add up to a final **rank (B / A / S)** on Dec 24, which decides how many extra treat bags she gets from me (B = 1, A = 2, S = 3). The vibe is a party board game: a cheerful host character, short silly mini-games, a dramatic results ceremony.

Because we're starting late, days 1–10 are replaced by **one big intro "web adventure"** that leads to **one extra-large box** with ten days' worth of candy. Then come **14 regular days (Dec 11–24)**, one box each. That makes **15 boxes** in total.

---

## 1. Ground rules (read twice)

- **Don't overengineer.** She's on my side, she wants to be entertained, and she's not a hacker. **No anti-cheat, no encryption, no obfuscation, no backend.** Plain content in plain files is fine.
- **Fully static.** Hosted on GitHub Pages. No server and no database.
- **Mobile-first.** She'll mostly play on her phone (iOS Safari and Android Chrome). Everything must work with touch and fit a ~375px-wide screen. Desktop should also work.
- **English** for all text.
- **Original assets only.** No Nintendo or other franchise characters, sprites, music or sound effects. Draw all art yourself in SVG, canvas or CSS. Generate sound with WebAudio (simple chiptune blips). Fonts must be open-licensed (e.g. OFL fonts, self-hosted or from Google Fonts).
- **Ask, don't guess, at checkpoints.** If something is ambiguous, especially the physical latch geometry, render a preview and ask me before going further. Between checkpoints, make sensible decisions and note them in `DECISIONS.md`.

---

## 2. Repository layout

```
/cad            OpenSCAD source, export scripts, rendered previews, STLs
/web            the website (Vite + TypeScript, no UI framework)
/web/src/content  ALL puzzle content, codes, hints, texts (editable without touching engine code)
DECISIONS.md    running log of choices you made and why
PRINTING.md     print settings, part list, plate layouts, assembly instructions
CONTENT_TODO.md checklist of personal details I must fill in
README.md       how to run, test, deploy
```

---

## 3. Phase 1: Boxes (CAD), top priority

### 3.1 Tooling
- Use **OpenSCAD** (install the CLI if missing). Make one parametric source, e.g. `cad/advent_box.scad`, with a `part` selector (`"box" | "lid" | "latch" | "latch_plate" | "test_coupon" | "assembly" | "exploded"`) and a `size` selector (`"S" | "M" | "L" | "XL"`).
- Add an export script (`cad/export_all.sh`) that writes every STL into `cad/stl/` and renders PNG previews into `cad/previews/` (`openscad --render -o x.png` with a sensible camera). **Look at the previews yourself** to sanity-check the geometry before showing me.
- If convenient, compute the approximate volume and grams of PLA per part (e.g. with Python + `trimesh`, density 1.24 g/cm³) and list them in `PRINTING.md`.

### 3.2 Printer assumptions (ask me to confirm the bed size)
- FDM, 0.4 mm nozzle, 0.2 mm layers, PLA. **Assume a 220 × 220 mm bed** unless I say otherwise.
- **Thin walls to save plastic and time:** about 1.2 mm walls (3 perimeters), about 1.0 mm floors and lid plates. Add local reinforcement only where needed, such as rings around latch holes.
- **Every part must print without supports.** Horizontal holes use a teardrop or flat-top profile. Overhangs stay at 45° or less, or are bridges.
- All fit clearances are **parameters** (sliding fit, latch fit), with defaults around 0.2–0.3 mm. They get tuned with the test coupon.

### 3.3 The box
- A simple open-top rectangular tray: floor plus 4 thin walls.
- **Four sizes** with these inner-dimension defaults (all parameters, adjust if something looks off):
  - **S:** 50 × 40 × 30 mm (a few small candies)
  - **M:** 70 × 50 × 35 mm
  - **L:** 90 × 60 × 45 mm
  - **XL:** about 150 × 110 × 70 mm, the grand box for the "days 1–10" candy. Must fit the bed.
- **Uniform latch system across all sizes.** The latch hole geometry, its height below the rim, wall and leg thickness, and hole spacing from the wall ends are identical for every size, so **every latch is the same part and fits every box.** Only the box footprint and height change.
- Small details welcome if cheap: a slight chamfer on the top edge, rounded vertical corners.

### 3.4 The lid (Π profile, sliding)
In cross-section the lid looks like a Greek **Π**: a flat top plate with **two legs** hanging down.
- The lid **slides down into the box from the top.** The two legs run along the **inside faces of the two long walls**, and the top plate covers the opening and rests on the rim.
- The legs have **holes** that line up exactly with **holes in the box walls** when the lid is fully seated.
- **Two latch holes per long side, four per box.**
- The top of the lid has a **very shallow recessed panel** (about 0.4 mm deep) that frames the **hand-drawn sticker**. Size it to the lid. Put a small finger notch on one edge so the lid is easy to lift once unlocked.
- Print orientation: top plate on the bed, legs pointing up. No supports.

### 3.5 The latch (quarter-turn bayonet with a click)
My intent: *to open a box you rotate each latch and pull it out; the latch locks into the lid's leg.* Implement it as a **quarter-turn bayonet pin**:
- A **knob** you can grip and turn (a small wing or T-handle), with a **direction marker** showing locked vs. unlocked.
- A **shaft** that passes through the box-wall hole and then the lid-leg hole.
- A **tab (or two opposing tabs) at the tip.** The holes have **matching keyway slots**. Insert the pin with the tab aligned to the slot, then **rotate 90°**. The tab now sits behind the leg (inside the box), so the latch can't be pulled out and the lid can't be lifted.
- A **click detent**: a small bump under the knob that snaps into a dimple in the reinforced ring around the wall hole at the locked position, so it holds and feels satisfying. Keep it gentle enough not to snap thin PLA.
- If my description allows a better interpretation (e.g. the tab hooking under the bottom edge of the leg instead of behind it), **render both options and ask me.**
- 15 boxes × 4 = 60 latches, plus spares. Provide a **`latch_plate`** that arranges about 16–20 latches on one plate.

### 3.6 Test coupon (deliver this first!)
Before I print 15 boxes, I need a **fast test print (under about 30–40 min total)** that checks all critical fits:
- A small section of box wall (with rim) holding **one latch hole**, and a matching section of lid leg.
- **Three latches at different clearances** (e.g. tight / default / loose, labeled by embossed dots or text).
- Ideally also a short section to test the **lid-slides-into-box fit** at two or three clearances.
- Tell me exactly what to check after printing and which parameter to change depending on the result.

### 3.7 Phase 1 deliverables & checkpoint
1. `test_coupon` STL plus preview PNGs → **CHECKPOINT A:** I print it and report back. Tune the parameters.
2. Then the full set: box S/M/L/XL, lid S/M/L/XL, latch, latch_plate STLs, plus assembled and exploded previews.
3. `PRINTING.md`: settings, orientation, rough print time or filament per part, a full part list for my 15 boxes (I'll tell you the size mix; **default guess: 5 × S, 6 × M, 3 × L, 1 × XL**), and 3-step assembly instructions.
4. → **CHECKPOINT B:** I approve, and the printer starts its marathon. Then move on to Phase 2.

---

## 4. Phase 2: Web game engine

### 4.1 Stack
- **Vite + TypeScript, vanilla.** No React or other framework. Use plain DOM for screens and `<canvas>` or SVG for mini-games.
- **Hash-based routing** (`#/day/14`) so GitHub Pages refreshes never 404.
- Deploy with a **GitHub Actions workflow to GitHub Pages**. Set Vite's `base` correctly for the repo name and document it in the README.
- A small "add to home screen" manifest and icon is nice. **No service worker.**
- All state lives in `localStorage` (plus the save codes below).

### 4.2 Structure of the game
- **Entries:** the **Grand Adventure** (5 chapters, covering days 1–10) and **Days 11–24** (one puzzle each).
- **Order:** sequential. The Grand Adventure comes first, then Day 11, 12, and so on. Each entry unlocks when the previous one is solved.
- **Dates (soft gate):** each day has a calendar date. If she tries to start a day before its date, show a playful confirmation ("It's not Dec 17 yet… traveling? Play early!") and **let her continue.** We'll be traveling before Christmas and may play several days ahead. If she starts late (e.g. gets the calendar on Dec 13), the overdue days are simply available. Put a `strictDates: false` flag in config.
- **Home screen:** a calendar or board view showing the Grand Adventure and Days 11–24 as tiles (locked / available / solved, with a small motif icon once solved), the current score, the host character, and buttons for "Save code" and "How to play".

### 4.3 Flow of a single day
1. **Host intro:** the host character introduces the day's game in 1–3 short, funny lines.
2. **Puzzle or mini-game.** Mistakes inside the site are **free**: retry as often as she likes.
3. **Reveal:** completing it reveals the **motif** (e.g. the finished jigsaw shows a moon). The host says something like "Find the box with that on it, open it, and bring me the code!"
4. **Code entry:** available at **any time** during the day, including before finishing the puzzle if she figured it out early. Ignore case, spaces and dashes.
5. **Result:** a celebration animation, points for the day, and an updated save code.

### 4.4 Verification codes
- Each box has a **unique word code** of 5–7 letters with a festive theme (e.g. `FROST`, `COCOA`, `TINSEL`), easy to read and type. You generate them; they live in content config. They are printed on paper slips that go inside the boxes (see the GM sheet in 4.9).
- When she enters a code:
  - **Today's code:** solved ✅
  - **Another box's code:** "That's the code from the ⟨motif⟩ box, a different day! 😱" → **wrong-box penalty** (and a gentle "close it back up, no snacking 👀").
  - **A code of an already-solved day:** "Already solved!" No penalty.
  - **Unknown code:** "Hmm, typo?" No penalty.

### 4.5 Hints: essential
I would **much rather she opens the right box with a direct hint than the wrong one.** Every day (and every adventure chapter) has a **3-step hint ladder**, always one tap away:
1. **Nudge:** a light push in the right direction.
2. **Strong hint:** most of the way there. For mini-games this can also switch on an **easy mode**.
3. **Just tell me:** reveals the motif directly ("Open the box with the moon").

**The UI must make clear that hints are cheaper than a wrong box** (e.g. "Asking me costs less than opening the wrong box!").

### 4.6 Scoring & ranks (all numbers in config)
- Each daily entry is worth **100 points**. The Grand Adventure is **5 chapters × 60 = 300**. The base maximum is **1,700**.
- Hint costs are cumulative: **nudge −10, strong −10, just-tell-me −20** (−40 total for a full reveal).
- **Wrong box: −50** per wrong box (cap at 3 per day). A day never goes below **10 points** once it's solved.
- **Bonus stars** (party-game style): some mini-games have an optional bonus objective (e.g. "catch 40 snowflakes") worth **+10**. They let her earn back a little. Ranks are computed against the base maximum, so bonuses can only help.
- **Ranks:** **S ≥ 85%**, **A ≥ 65%**, otherwise **B**. Everyone gets at least B, and the bag count is 1 / 2 / 3.
- Show the running score; **keep the rank secret until the finale.**

### 4.7 Results ceremony (after Day 24 is solved)
A proper drumroll moment: the host summarizes highlights (fewest hints, bonus stars, any wrong-box mishaps), then a day-by-day tally animation, a count-up of the total, and a **big rank letter slam** (B / A / S) with confetti and sound. Then: "Rank S: claim **3 bonus treat bags** from {myName}!" Finally my personal closing message (placeholder in content).

### 4.8 Save codes (sync between devices, no backend)
- After each solved day or chapter, and on demand via a "Save code" button, show a **short save code** that encodes all progress: per entry solved, hints used, wrong boxes (capped) and bonus star, plus a version number and a **checksum**.
- Format: **Crockford Base32**, grouped like `K7Q2-9MXA-…`, **24 characters at most** if possible. Also offer a **copyable link** (`#/load/<code>`).
- On first visit with no local save: "New here, or have you played before?" → **New game** or **Enter save code**.
- Mid-puzzle progress does **not** need saving. Grand Adventure chapters are saved individually so she can pause between them.

### 4.9 Game Master mode (test/admin), PIN-protected
- Hidden entry: `#/gm` → asks for a **PIN** set in config. A plain constant is fine; this is a playful lock, not security.
- GM features:
  - **Load any save code** to inspect her progress: per-day breakdown, hints, wrong boxes, score, projected rank.
  - **Sandbox play:** jump into any day or chapter and play it **without touching her saved progress.**
  - **Date override** (pretend it's Dec X), **unlock all**, **reset progress**, **edit or grant** a solved state if something goes wrong.
  - **Answer key:** motif and code for every entry.
  - **Printable GM sheet** (print-friendly page): a table of entry → date → box size → **sticker motif** → code, plus **cut-out code slips** to put inside the boxes (one per box: the code and a cute line). I'll use this while assembling.

### 4.10 Phase 2 checkpoint
Build the engine with **one complete vertical slice: Day 11 (jigsaw)**, fully working end to end (intro, game, hints, reveal, code entry, scoring, save code, GM mode) and deployed to Pages. → **CHECKPOINT C:** I play it on my phone and give feedback.

---

## 5. Phase 3: Content

### 5.1 Host & tone
- **Host: "Pip"**, a small, overly enthusiastic pixel-art penguin game-show host with a tiny bow tie. Dramatic, a bit clumsy, affectionate, teasing. Pip calls her by name ({herName}). Rename or restyle freely if you have a better idea; log it in `DECISIONS.md`.
- Text comes in **short bites** (phone screen!), with lots of personality and light jokes. Warm, never mean.
- All personal content lives in `src/content/personal.ts` with clear `TODO(personal)` placeholders. Write plausible placeholder content so everything is playable before I fill it in. List every field I must fill in `CONTENT_TODO.md` (names, quiz questions about us, inside jokes, final message).

### 5.2 Grand Adventure (covers Dec 1–10): "The Great Candy Heist"
Pip panics: **Professor Frostbyte**, a petty, theatrical snowman villain, has stolen the first ten days of candy and locked it in his vault. A small text-and-scene adventure in **5 chapters**, each with a different kind of puzzle. She collects **2 candy tokens per chapter (10 total, one per stolen day)** as flavor. Answers in chapters 1–4 are entered **on the site**; only the finale needs a box.

1. **The Ransom Note:** a ransom note made of cut-out letters hides a secret word (e.g. read only the oddly-colored letters). → Type the word.
2. **The Workshop:** a tap-to-rotate pipe/gear puzzle to restart the elf elevator.
3. **The Frozen Library:** three Christmas riddles; their answers give a 3-digit number.
4. **The Interrogation:** a dialogue with Frostbyte, who lies in a fixed, discoverable pattern; deduce the vault password.
5. **The Vault:** combine the number from Ch. 3 and the password from Ch. 4 → the vault opens → "The candy is in the **BIG box with the key** on it!" → enter the **XL box's code**.

Aim for about 30–45 minutes total. Every chapter has the full hint ladder.

### 5.3 Daily puzzles (Dec 11–24)
A party-game mix: detective, comedy, skill, brain, and us. Motifs must be **simple enough for me to hand-draw** on a sticker and **all distinct**.

| Day | Game | Type | Motif (sticker) | Notes |
|---|---|---|---|---|
| 11 | **Jigsaw** | puzzle | 🌙 Moon | Drag-and-snap jigsaw (about 12–16 pieces) of a moonlit scene; the completed picture is the reveal. |
| 12 | **The Case of the Missing Cookies** | text detective | 🧤 Mitten | Interview 3 elf suspects, examine clues, accuse one; the culprit's left-behind mitten is the reveal. |
| 13 | **How Well Do You Know Us?** | personal quiz | 🔔 Bell | Multiple choice about us (personal placeholders); each correct answer lights a letter of B-E-L-L. |
| 14 | **Snowflake Catch** | skill mini-game | ❄️ Snowflake | Tap or drag a basket to catch falling snowflakes; reach the target → giant snowflake. Bonus star for a high score. |
| 15 | **Memory Match** | memory | 🎄 Tree | Flip pairs of festive pixel icons; the final pair (or the cleared board) forms a tree. Bonus star for few misses. |
| 16 | **Pip Cooks Christmas Dinner** | comedy / branching story | 🕯️ Candle | Choose-your-own-disaster; every path is funny; all endings end with just one candle left lit. |
| 17 | **Secret Message** | cipher | ⛄ Snowman | A simple symbol or shift cipher with an on-screen decoder wheel; the message names the motif. |
| 18 | **Spot the Difference** | observation | 🎁 Gift | Two pixel scenes; each difference found reveals part of the answer. |
| 19 | **Pip's Choir** | Simon-says sequence | 🎵 Music note | Penguins sing notes; repeat the growing sequence; the notes on a staff form the motif. Bonus star at a long sequence. |
| 20 | **Elf Logic** | mini logic grid | 🧦 Stocking | 3 × 3 grid (3 elves, 3 gifts, 3 colors) with 4–5 clues; the answer points to the stocking. |
| 21 | **Emoji Movie Night** | rebus | 🍬 Candy cane | Guess Christmas movie titles from emoji; the answers combine into the motif. Titles only, nothing else from the films. |
| 22 | **Slide Puzzle** | sliding tiles | 🦌 Reindeer | 3 × 3 sliding-tile puzzle (always solvable shuffle) of a pixel reindeer. |
| 23 | **Sleigh Run** | one-tap arcade | ⭐ Star | Tap to fly Pip's sleigh over chimneys and collect 10 stars. Bonus star with no crashes. Easy mode via hint. |
| 24 | **This Is Us** | personal finale | ❤️ Heart | A memory-lane quiz or timeline of our relationship (personal placeholders) → heart → **Results Ceremony**. |
| Grand | The Great Candy Heist | adventure | 🔑 Key | XL box. |

Feel free to improve individual games if you see a more fun version that is equally simple. Keep each daily puzzle to **about 5–15 minutes**, solvable on a phone, and **mistake-tolerant**. Mini-games need an easy mode reachable through hints, so skill can never block progress.

### 5.4 Content format
- One file per entry under `src/content/days/` (e.g. `day14.ts`) exporting: `date`, `title`, `hostIntro[]`, `gameType`, `gameConfig`, `motif` (name + emoji + a small SVG icon), `code`, `boxSize`, `hints[3]`, `bonus?`, `revealText`.
- Global `src/content/config.ts`: scoring numbers, rank thresholds, bag counts, GM PIN, `strictDates`, names.
- A **content validator** (`npm run check`) that fails on duplicate codes or motifs, missing hints, a missing reveal, and similar problems.

### 5.5 Phase 3 checkpoint
→ **CHECKPOINT D:** all entries playable in GM sandbox. Hand me `CONTENT_TODO.md` with exactly what personal details you need from me.

---

## 6. Look & feel
- **Dark "midnight Christmas" theme:** deep navy or black background (matching the black boxes), warm gold and candlelight accents, snow-white text, subtle falling-snow background.
- **Party-game energy:** chunky rounded buttons, bouncy micro-animations, satisfying sounds (with a mute toggle; start audio only after a user gesture for iOS).
- A pixel display font for headings, a highly readable font for body text.
- Big tap targets, no tiny text, respects `prefers-reduced-motion`.

---

## 7. Quality bar & testing (keep it light)
- `npm run typecheck`, `npm run check` (content validator), and `npm run build` must pass.
- Optional but welcome: a small Playwright script that opens each entry in GM sandbox at a phone viewport (390 × 844) and saves screenshots, so you and I can eyeball every screen.
- Manually verify: save code round-trip (save → clear storage → load), the wrong-box flow, the hint ladder, soft date gating, GM date override, the results ceremony at each rank (use GM to fake scores), and the printable GM sheet.
- Test the save code with a few edge cases (all solved, nothing solved, max hints and penalties everywhere).

---

## 8. Phases & checkpoints summary

| Phase | Output | Checkpoint |
|---|---|---|
| 1a | Test coupon STL + previews + what to check | **A:** I print the coupon and report |
| 1b | All box / lid / latch STLs, plates, `PRINTING.md` | **B:** I approve, printing starts |
| 2 | Engine + Day 11 vertical slice, deployed | **C:** I playtest on my phone |
| 3 | All content, GM sheet, `CONTENT_TODO.md` | **D:** I fill in personal content |
| 4 | Polish, final deploy, print GM sheet & code slips | 🎄 Done |

**Start now with Phase 1a.** First confirm, in one short message, your understanding of the lid and latch mechanism (with a preview render), and ask me for my printer's bed size if you need it. Then deliver the test coupon.
