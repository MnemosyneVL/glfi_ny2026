# Day 11: Jigsaw (motif: Moon)

**Revision 1.** Puzzle spec for `gameType: 'jigsaw'` and the content of `content/days/day11.ts`. The engine contract (GameContext, hints, reveal, code entry) is in [../web-engine-spec.md](../web-engine-spec.md).

## 1. What the player does

A 4 × 4 jigsaw of a moonlit winter scene. She drags 16 pieces from a tray onto a board; each piece snaps into place when dropped near its spot. When the last piece snaps, the seams melt away and the finished picture, dominated by a big crescent moon, is the reveal. About 5 minutes. Nothing can go wrong: no timer, no moves counter, no fail state, no bonus.

## 2. Screen layout (phone, portrait)

Inside the game's root, top to bottom:

1. **Board:** a square, as wide as the root minus 16 px side padding (about 343 px at 375). A `--panel` rounded frame, 2 px `--gold` outline at 35 % opacity. Inside it, faint grid dots at the 3 × 3 inner intersections only (not a full grid).
2. **Tray:** the rest of the height down to the bottom of the viewport, at least 200 px, `--panel-2` with a dashed top edge. Pieces start here.

The game area must fit a 375 × 667 screen under the engine's top bar without scrolling. On short screens shrink the board (down to 300 px) before letting the tray drop under 200 px. The page must not scroll or rubber-band while a piece is being dragged (`touch-action: none` on the game root).

## 3. Pieces

- **Cut:** classic jigsaw shapes. A 4 × 4 grid; each of the 24 inner edges gets one tab, pointing one way or the other, with small random variation in the tab's position along the edge (±8 % of the cell) and its size (±10 %). Tab height about 22 % of the cell. Outer edges are straight. The cut comes from a seeded generator (`gameConfig.seed`) so it is the same every visit.
- **Rendering:** rasterise the scene once to an offscreen canvas at board size × `devicePixelRatio`. Each piece is its own small canvas (its cell plus the tab margin), drawn with the piece path as a clip, plus a 1 px darker inner edge and a soft drop shadow while it is loose. Pieces move by CSS transform only.
- **No rotation.** Pieces are always upright.
- **Start:** all 16 in the tray at 70 % scale, shuffled to random positions (fresh each visit), overlapping allowed, fully inside the tray.
- **Pick up:** on pointer down the piece comes to the front, scales to 100 % and shifts 24 px upward so it is visible above the finger; `sfx.tap`.
- **Drop:**
  - within the snap distance of its home → it glides home (120 ms), locks, drops behind all loose pieces, loses its shadow, gives a 1-frame scale pop and `sfx.snap`. Locked pieces cannot be picked up again.
  - anywhere else on the board → it stays where it was dropped, full size.
  - in the tray → it stays there, back at 70 %.
  - outside both → it returns to where it was picked up.
- **Snap distance:** 20 % of the cell size in normal mode, 40 % in easy mode (measured between the piece's position and its home position).
- Pointer events with pointer capture; one piece at a time; a second finger is ignored.

## 4. Easy mode (hint 2)

`setEasyMode(true)` (or `easyMode` at mount): a ghost of the finished picture appears on the board at 22 % opacity, and the snap distance doubles as above. Nothing is reset; pieces already placed stay placed.

## 5. Finishing

When the 16th piece locks: wait 250 ms; cross-fade the pieces into the seamless picture (400 ms); the moon's glow pulses once; `sfx.good`; then call `complete()`. With `reducedMotion`, skip the pulse and cut the fade to 150 ms. `finishNow()` locks every piece instantly and runs the same ending.

The engine then shows the reveal stage. Keep the finished picture visible above it if the layout allows.

## 6. The picture

One original SVG, 1000 × 1000 units, authored in code (`games/jigsaw/scene-moon.ts` exporting the SVG string). Flat shapes with a few gradients; no text; no outlines thicker than 4 units.

The solvability rule: **every one of the 16 cells (250 × 250 units each) must contain something no other cell has.** A sky of uniform navy with identical stars would make the top half a slog. The landmark map below is part of the spec. Cells are (column, row), both 1 to 4 from the top left.

| Cell | Must contain |
|---|---|
| (1,1) | start of a teal-to-violet aurora ribbon, and a cluster of three large stars |
| (2,1) | the aurora ribbon continuing, and the upper horn of the crescent moon |
| (3,1) | the top arc of the moon's glow and a small ringed planet |
| (4,1) | a constellation of seven stars in the shape of a candy cane, joined by thin lines |
| (1,2) | a long wispy cloud, pale, lit from the right |
| (2,2) | the thick left body of the crescent |
| (3,2) | the hollow of the crescent with two tiny stars inside it |
| (4,2) | a shooting star with a tail, travelling down-left |
| (1,3) | chimney smoke curling upward, and the far hill's horizon |
| (2,3) | the lower horn of the crescent meeting the glow, and distant tiny pines on the horizon |
| (3,3) | Pip, small, standing on the middle hill, looking up at the moon, holding a lit lantern |
| (4,3) | the tops of three tall snow-capped pines |
| (1,4) | a log cabin with a snowy roof and one warm glowing window |
| (2,4) | a trail of footprints in the snow leading from the cabin toward Pip |
| (3,4) | a small wooden sled with a red ribbon |
| (4,4) | the trunks and lower branches of the pines, and a snowdrift with a striped scarf lost on it |

Colours and composition:

- **Sky:** vertical gradient `#0B1026` (top) → `#1B2A5E` → `#34457F` at the horizon (about y = 640).
- **Moon:** a fat crescent, the star of the picture. Outer circle centre (520, 400), radius 210; cut by a circle centre (610, 350), radius 185. Fill `#FFE9A8` with a slightly lighter rim on the lit side. Behind it a radial glow, radius 380, `#FFE9A8` from 35 % opacity to 0.
- **Stars:** about 45, in three sizes, mostly `#F4F6FB`, a few `#F2C14E`. Scattered unevenly. The named clusters above must be recognisably different from the background scatter.
- **Hills:** three overlapping snowy hills. Far: `#8FA3D1`, crest around y = 640 to 700. Middle: `#B8C7E8`, crest around y = 720 to 780. Near: `#E6EDFA`, from y = 820 down. Each has a different curve; the moon side of each is a shade lighter.
- **Warm accents** (`#FF9F45`, `#F2C14E`): the cabin window and its light spilling on the snow, Pip's lantern, the sled's ribbon (`#E5484D`), the scarf (`#E5484D` and `#F4F6FB` stripes).
- **Pip in the scene:** about 70 units tall, same colours as the host sprite but drawn as smooth shapes, with the red bow tie.

## 7. Content for `day11.ts`

```
id: 'D11', kind: 'day', number: 11, date: '2026-12-11'
title: 'Jigsaw'
gameType: 'jigsaw'
gameConfig: { cols: 4, rows: 4, seed: 1111, scene: 'moon' }
motif: { id: 'moon', name: 'Moon', emoji: '🌙' }
code: 'FROST'   boxSize: 'S'
slipLine: 'You found the moon. Pip is over it.'
```

`hostIntro`:
1. "DAY ELEVEN! I painted you a picture, {name}. I was very proud of it."
2. "Then I sneezed. It's in sixteen pieces now."
3. "Put it back together and I'll tell you which box is yours."

`hints`:
1. (nudge) "Corners first: they have two flat sides. Then look for the pieces that glow."
2. (strong, `easyMode: true`) "Fine, I'll help. I've sketched the picture on the board and made the pieces extra sticky."
3. (tell) "It's the MOON. Open the box with the moon on it."

`revealText`:
1. "It's… the MOON! I painted that. With flippers."
2. "Tonight's treat is in the box with the moon on it."

No `bonus`.

## 8. Acceptance

- Playable start to finish with one thumb on a 375 × 667 screen; no page scroll during drags; no piece can end up unreachable (off-screen or under the top bar).
- Works with touch and with a mouse.
- The cut is identical across reloads; the scatter differs.
- Easy mode can be switched on mid-game without resetting anything.
- `destroy()` leaves no listeners or timers behind (mounting and unmounting ten times in a row must not leak or double-fire sounds).
- The finished picture reads as "moon" at a glance.
