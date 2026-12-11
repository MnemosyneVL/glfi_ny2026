# Decisions log

Running log of choices made between checkpoints, newest section last. Dimensions and full rationale for the hardware live in [design/cad-spec.md](design/cad-spec.md).

## Workflow

- **Design and code are split by model.** Mechanics, puzzle design and game rules are written as specs under `design/` by the main session (Fable 5.2). Code is written against those specs by Opus 5.5 subagents. The main session reviews every render / screenshot against the spec before anything is shown at a checkpoint.
- **OpenSCAD is a portable build in `.tools/`** (official snapshot 2026.12.08 from files.openscad.org, Manifold backend). Not installed system-wide, not committed. `cad/export_all.sh` honours `$OPENSCAD`.

## Phase 1: boxes

- **Latch is a flat key printed on its side**, not a turned pin with a knob. Printed upright, a pin needs overhanging tabs and has its layers across the shaft (weakest direction). Lying flat it has no overhangs, full strength, and room for an in-plane spring.
- **Tabs lock behind the box wall; the lid leg has a round window the tabs stand up in.** The brief described the tab locking behind the leg. Rev 1 of the spec did that, and review showed the weakness: the axial fit then stacks ring + wall + a floating gap + leg, and the lid floats ±0.25 mm sideways, so on a bad day a tab cannot get behind the leg at all. Gripping the wall leaves one solid 2.4 mm section in the stack. The lid is still positively locked: the upright tab fills the leg window top to bottom. *Deviation from the brief's wording, flagged at Checkpoint A.* (The "hook under the leg's bottom edge" variant from the brief was not rendered: it ties hole height to leg length and has the same stack-up problem.)
- **Grip vertical = locked, grip horizontal = free.** Follows from the above: the tabs must be upright to lock the lid, so the keyway is horizontal.
- **Push-and-turn with pop-out instead of a detent at the insert position.** Resting unlocked, the key sits 0.7 mm proud with its tabs inside the keyway. A light push frees it to turn. Turning back, the springs pop it out when the tabs meet the keyway: a clear "unlocked" signal and a natural stop, with no extra parts.
- **The click comes from a spring bar inside the key**, not from a rigid bump squeezing the box wall as the brief sketched. A rigid bump needs about 0.2 mm of interference, which is the same size as FDM tolerance: some latches would jam and others would not click. The spring bar has 0.7 mm of travel and is relaxed when locked, so it clicks across the tolerance range, cannot jam, and does not creep while the box sits closed.
- **Wall keyhole has a flat roof and a V cradle rather than a round bore**, so it prints without supports. Cost: about 0.5 mm of vertical lid play when locked.
- **Sticker frame is a 0.4 × 0.8 mm groove, not a recessed panel.** The lid prints top-face-down; a recessed panel on the bed side would be one large unsupported bridge. *Deviation from the brief, flagged at Checkpoint A.*
- **Finger scallops are in the box rim (both short ends), with a finger pocket in the lid frame behind each.** The lid plate is 1 mm thick and flush with the walls, so there is nothing to notch. The pocket gives the fingertip about 5 mm of lid underside while keeping the box closed. *Deviation from the brief, flagged at Checkpoint A.*
- **The lid has a low plug frame all the way round** (5 mm), rising into the two legs on the long sides. It locates the lid lengthwise so the windows line up, and stiffens the 1 mm plate.
- **Station size:** ring Ø22.4 at the base, hole 12.5 below the rim and 14.5 from the wall end. Set by the key's spring length; the smallest values that fit two stations on the S box's long wall.
- **Test coupon** is a real mini box (25 × 14 × 25 inside) rather than loose wall strips, because slide fit and click feel depend on closed corners. One full lid at default clearance, two short-leg slide gauges, three latch variants.
- **Open for Phase 1b:** XL walls are 71 mm tall at 1.2 mm; consider 1.6 mm walls for XL only.

### Coupon A results (printed 2026-12-10) and rev 3

- **Confirmed by print:** lid slide clearance 0.25 (the 2-dot lid); the loose key (3 notches) fits the keyhole well; box walls and keyhole print well.
- **Production key = the loose variant** (`shaft_r` 2.4, `tab_r` 4.15, `key_t` 3.4). Clearance parameters were raised by 0.1 so the wall keyhole is numerically unchanged and the printed coupon box stays valid.
- **Failure found:** the latch did not hold the lid. The tab passed the leg's inner face by only 0.65 mm and its lead-in chamfer began inside the leg's thickness, so lifting the lid cammed the thin leg inward and the round window slipped off. A design error in rev 2, not a print problem.
- **Fix: the tab end is now a hook** (a notch the leg sits in, and a lip beyond it), and the leg window is a smaller round hole with two side ears for the lip to pass through. The leg is trapped between the box wall and the lip, so it cannot swing inward. The key's envelope and the box keyhole are unchanged.
- **Coupon B** tests the hook with two notch depths in one small print (one lid with a different window in each leg, two keys). It reuses the coupon A box.

### Coupon B result (printed 2026-12-10): Checkpoint A passed

- **The standard hook (1-notch key, `notch_r` 3.45) holds the lid.** It was already the production default, so the exported STLs needed no change.
- **XL keeps 1.2 mm walls.** Thicker walls would change the ring + wall stack that sets the latch length, and the brief requires one latch for every box. The lid's plug frame stiffens the rim once the box is closed. (Closes the open item above.)
- **First article before the marathon.** `PRINTING.md` puts one S box, one S lid and four latches on plate 1, because scallops, finger pockets, the sticker groove and four-latch operation were never on a coupon.
- **Print times are given relative to coupon A**, not in hours: there is no slicer in this environment and the printer model is unknown.
- **Bed size is still assumed to be 220 × 220 mm.** The largest part needs about 155 × 117.

### XL becomes a treasure chest (requested 2026-12-10)

Full design in [design/chest-spec.md](design/chest-spec.md). The latch itself is untouched.

- **Hinged, vaulted lid; two paper-clip wires as hinge pins.** Two straps run over the lid; at the back each becomes a strap hinge, at the front each carries one latch. So the chest uses 2 latches, not 4.
- **Hinge axis 18 mm below the rim, on long strap arms** (16 in the first build; 18 gives the front leg more swing clearance). The lid's front leg hangs 20.5 mm into the body, 0.25 mm from the front wall. With a rim-level hinge its lower end would swing 1.9 mm outward into that wall. With the axis below most of the leg, the leg swings inward. The price: nothing may hang below the lid's rim near the back, so the lid's frame stops 12 mm short of the back wall.
- **Latches on the front, like trunk clasps**, rather than on the ends. End latches would have allowed a simple rim-level hinge, but front clasps either side of a lock plate are what makes it read as a chest.
- **The "vault" is faceted, not round** (vertical skirt, a 67.5° facet, a 45° facet, flat top), and the lid prints upside down on its flat top. A true barrel lid cannot be printed without supports in any orientation.
- **Nothing stands proud on the flat top**, because it is the bed face: the straps cross it as engraved grooves, and the sticker panel sits between them.
- **Lid stops at about 105°**, so it stays open instead of flopping over the back. The first build used a 0.8 mm lobe on each knuckle touching the back wall. A strength review before any printing showed that was too weak: the lobe worked on a 1.7 mm lever, so a 5 N push on the open lid meant about 170 N on each lobe, and the 24 × 2 mm arm root (across the print layers) would crack at about the same load. Revision 2: the arm is 4 mm thick, it lies down flat on a shelf at the back of its two lugs (about 4.5 mm of lever, flat contact), the lid's rim is thickened round the back, and the body's back wall is doubled behind each hinge.
- **Body is 60 mm high inside, not 70.** The vault adds up to 34 mm of headroom, so the chest holds more than the plain XL did and has better proportions.
- **Pin holes:** snug in the body lugs (wire + 0.2), free in the lid knuckle (wire + 0.5), assuming 1.0 mm wire. A hinge coupon with a hole gauge is printed before the chest because paper-clip wire varies from 0.8 to 1.3 mm.
- **The plain XL box stays in the source** but is no longer exported.
- **Hinge coupon passed (printed 2026-12-11).** The owner reports the wire fits the holes as designed and the hinge works perfectly. Pin holes stay at the defaults (`pin_d` 1.0, lugs +0.2, knuckle +0.5). The chest is released for printing.

## Phase 2: web game engine

Full rules in [design/web-engine-spec.md](design/web-engine-spec.md); Day 11 in [design/puzzles/day11-jigsaw.md](design/puzzles/day11-jigsaw.md).

- **Progress is one number** (how many of the 19 entries are solved), not a flag per entry. Play is strictly sequential, so nothing is lost, and it saves 14 bits in the save code. GM tools move that number; they cannot create gaps.
- **Save code is exactly 24 characters** (six groups of four, Crockford Base32): version, progress, hints and wrong boxes per entry, bonus flags, and a 16-bit CRC so a mistyped character is caught. `O`, `I` and `L` are accepted as `0` and `1`.
- **A "wrong box" is the code of a later entry's box.** The same wrong box is only penalised once per day on a device. After moving to another device via save code, that memory is gone, so a repeat could count again (up to the cap of 3); accepted as too rare to spend code characters on.
- **The chest's code during chapters 1 to 4 is not a wrong box.** It is obviously "the big box", so guessing it early should not cost 50 points, but it does not skip the adventure either: Pip says the vault isn't open yet.
- **Unsolved entries score 0; hint and wrong-box costs land when the entry is solved.** The entry screen shows "worth X right now" so the cost of a hint is visible before solving.
- **Fonts are self-hosted** (Press Start 2P and Nunito via npm), no calls to Google Fonts. **Vite `base` is `./`** with hash routing, so the build works under any GitHub Pages path and the repo name does not matter.
- **Codes, box sizes and slip lines** are assigned in the engine spec (section 2.2). Codes are festive words that are not any motif's name, so a code never points at another box. Sizes: S for days 11, 13, 17, 19, 21; M for 12, 14, 15, 18, 20, 22; L for 16, 23, 24; the chest for the adventure.
- **GM PIN is `2412`** (plain constant in `content/config.ts`).
- **Day 11 jigsaw:** 4 × 4, no rotation, pieces snap to the board only (not to each other). Easy mode (hint 2) shows a ghost of the picture and doubles the snap distance without resetting anything. Every cell of the picture has its own landmark so the sky is not sixteen identical navy squares.
- **Placeholder game for the other 18 entries**, so the whole calendar, the GM sheet and the results ceremony can be walked through before the puzzles exist.
- **Not done by the coder: creating the git repository and pushing.** The deploy workflow is written; publishing waits for the owner's choice of repository name and visibility.

### First phone playtest (2026-12-11): Checkpoint C feedback

Owner's verdict: screen interactions fine, jigsaw great. Three changes followed (engine spec section 10, and [design/puzzles/adventure.md](design/puzzles/adventure.md)).

- **An opening show explains the whole game** before the first screen: the boxes, don't open them yet, one game a day, the picture names the box, how the keys work, the code slip, hints versus wrong boxes, the save code. The playtest showed that a new player with a pile of boxes and a web page cannot tell what to do or whether she is doing it right.
- **Every screen now says what to do next.** Home has a "Now card" with one sentence and one button. The reveal stage lists the physical steps (find the box, turn the keys, lift the lid, type the code). The result stage says when the next game opens.
- **The save code is explained and made quieter.** It is described as a backup for moving to another phone, and on the result screen it is a collapsed row, not a big box that looks like something she must act on.
- **The Grand Adventure is now a treasure hunt: "The Hunt for Frostbeard's Treasure".** The chest will hold chocolate coins and banknotes, so the old "candy heist" with two candy tokens per chapter made no sense and implied she should be receiving something already. Now nothing is won along the way: each chapter moves a marker along a treasure map, and the only reward is the chest at the end. The villain is Captain Frostbeard, a snowman pirate, with a parrot called Polly.
- **The five chapters keep the brief's puzzle types, re-skinned:** hidden word in a note (now a message in a bottle), rotate-the-pipes (hot cocoa to thaw a boathouse door), three riddles for a 3-digit number (the captain's log), a liar with a fixed pattern (the parrot, who fibs every second answer), and a finale that combines the clues (dig with the compass, then number + password on the chest).
- **Chain of clues:** COMPASS (A1), the compass (A2), 586 (A3), BARNACLE (A4), all used in A5. A5 shows a "Your clues" strip, so nothing has to be remembered between sessions.
- **Jigsaw page-scroll while dragging:** a scroll lock during play is attempted; the item stays in [TODO.md](TODO.md) until checked on a real phone, as the owner asked.

## Phase 3: the puzzles for days 12 to 24

Specs with every rule and line of text: [days12-15.md](design/puzzles/days12-15.md), [days16-19.md](design/puzzles/days16-19.md), [days20-24.md](design/puzzles/days20-24.md).

- **Built and published in three batches in date order** (12–15, 16–19, 20–24), so the earliest days were live first.
- **No box motif appears inside a game as a game piece.** A bell or a star used as a card face or a pickup would look like a hint toward the wrong box. Each game shows only its own motif, at the end. For the same reason the tree icon lost its star, the memory cards use eight non-motif pictures, and the Day 18 scene contains no tree, bell or candle.
- **Nothing can block her.** Every game has free retries, an easy mode on hint 2 that does not reset progress, and hint 3 names the box. The two arcade games (14, 23) cannot be lost: Day 14 slows down after every missed round, Day 23 has no game over.
- **Bonus stars on days 14, 15, 19 and 23**, as in the brief.
- **A recurring cast:** the elves Bramble, Fizzwick and Dottie appear in Day 12 (Dottie is the cookie thief), get a cameo in Day 16, and return in Day 20.
- **Day 13 and Day 24 are the personal days.** Their content lives in `web/src/content/personal.ts` with playable placeholders; what the owner must supply is listed in [CONTENT_TODO.md](CONTENT_TODO.md).
- **Day 17** uses a two-line shift cipher where the first decoded line gives the wheel setting for the second, so it is more than trying 26 positions once.
- **Day 20's logic puzzle** has four clues and exactly one solution (verified by brute force in the tests); a fifth, redundant clue is held back for easy mode.
- **Day 21** uses film titles only, with emoji chosen to avoid joined sequences and flags that some phones do not draw.
- **Day 22** always shows a small picture of the goal; easy mode adds tile numbers and a "Show me a move" button backed by a solver.
- **Day 24** ends on a note from the owner and then leads into the results ceremony.

### A Day 25 is added (2026-12-11)

The owner needs the calendar to run to Dec 25 ("there has to be a 25"). They leave for the UK early on the 24th, so the last boxes will be opened on the 23rd with "Play it early", or in January; missed days stay open with no penalty.

- **Sixteen boxes, twenty entries, 1800 points.** One more M box (mix: 5 S, 7 M, 3 L, the chest). 62 keys needed; 68 are printed.
- **"This Is Us" (heart) moves to Day 25**, so the personal finale and the results ceremony stay at the very end.
- **Day 24 is a new short game, "Pip's Fairy Lights":** tap nineteen numbered lights in order and they draw a crown. Short on purpose, since days 24 and 25 will probably be played back to back.
- **The sixteenth motif is a crown:** easy to draw, used nowhere else in the games, and a nod to the paper crowns in British Christmas crackers. Its code is ICICLE.
- **Save code version 2:** still 24 characters. The five chapters never have a bonus star, so their bonus bits were dropped to make room for the extra day. Version 1 codes are rejected; nobody but the owner had one.
- **Brim:** the owner prints boxes and lids with a brim against lifting, and keys without. A brim on a key would fuse its spring slots.

### Second phone playtest (2026-12-11)

The owner tested everything except the low-risk text games.

- **Layout shifting under the finger:** the phone's address bar collapsed on first touch, so "Play early" became "I'll wait". Three measures: the page itself no longer scrolls (browsers only collapse their bars when the document scrolls), two-choice sheets put their buttons side by side (the owner's idea: a vertical shift cannot swap them), and sheet buttons ignore taps that did not start on them or that arrive in the first 300 ms.
- **Rescue code `MAYDAY`** (owner's request): typed into the normal code field it skips a broken puzzle with no points lost. For a box entry it resets that entry's hints, grants its bonus and jumps to the reveal, so she still opens the right box and enters its real code. Wrong-box counts are left alone.
- **Day 14:** the catching zone moved from Pip's feet up to the mug's rim.
- **Day 19:** the staff no longer records the song; it could be read back instead of remembered.
- **Day 22:** a bug stopped the bottom-right tile from ever moving.
- **Day 17:** judged too easy; a stopgap now, a redesign is in TODO.md.
- **Day 21:** no change needed. Wrong titles grey out and she retries for free until she has all six.
- **Day 25 "This Is Us" is dropped.** The owner: "This is not our anniversary, it's Christmas." The relationship timeline came from the original brief's "This Is Us" finale, with invented placeholder dates. It is replaced by **"Christmas Morning"**: she unwraps one last present from Pip (scratch off the paper, pop the bubble wrap, lift a stuck lid) and a heart rises. No personal content needed. The heart motif, code and box stay.

### Third round of owner feedback (2026-12-11)

- **Names stay "Player One" and "your favourite person"** (owner's choice). The ceremony's closing message is four lines in Pip's voice; nothing personal is required any more.
- **Replay:** every solved entry has "Play it again". It runs on a throwaway copy of the state (the sandbox mechanism), so score, progress and save code cannot change. The owner wants her to be able to show the calendar off afterwards.
- **Day 22:** "solved" compares the picture, not tile identity, and the picture was redrawn with one large landmark per tile, after the owner found two tiles hard to tell apart.
- **Day 13:** unlit letters are blank "?" tiles; the dark letters were readable and gave the answer away. A sweep of the other games removed four motif pictures that were in the page (hidden) before the game was finished.
- **Motifs that are visible during play by design** (snowflakes to catch, stars to collect, the reindeer guide picture, the stocking pickers, the bare candy cane) stay: the brief allows entering the code before the puzzle is finished, and these games are about doing, not guessing.

### A fifth box size, LONG (2026-12-12)

The owner has candy bars 115 mm long and about 40 × 40 mm in section and wants two per box for the Gift (Day 18) and Star (Day 23) boxes. New size LONG, inner 122 × 96 × 48, bars side by side lying flat. Mix: 5 S, 6 M, 2 L, 2 LONG, the chest. The first draft was 90 wide, using the latch-tip reach from before the hook was added (2.1 mm); the coder pointed out the hooked tip reaches 3.55 mm and sits at bar height, so the width went to 96.
