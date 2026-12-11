# CAD design spec: boxes, lid, quarter-turn latch, test coupon

**Revision 3.** Design authority for `cad/advent_box.scad`. The code implements this document; if the two disagree, this document wins (or gets updated first). All dimensions in mm. Every number below is a named parameter in the SCAD file with this default.

Printer assumptions: FDM, 0.4 nozzle, 0.2 layers, PLA, **no supports anywhere**.

**What changed from revision 2, and why.** Coupon A was printed. Results: the 0.25 lid and the *loose* key (3 notches) fit well; the box keyhole prints well. Failure: the latch did not hold the lid. The tab passed the leg's inner face by only 0.65 and its lead-in chamfer began inside the leg's thickness, so lifting the lid cammed the thin leg inward and the round window slipped off the tab. Rev 3 therefore:

1. Makes the loose key the production key (`shaft_r` 2.4, `tab_r` 4.15, `key_t` 3.4) and raises the clearance parameters by 0.1 so that **the wall keyhole is numerically identical to rev 2** (the printed coupon box stays valid).
2. Turns each tab end into a **hook**: a notch where the leg sits and a lip beyond it. The leg is now trapped between the box wall and the lip and cannot move inward.
3. Changes the leg window from a round hole to a smaller round hole with two side ears (the ears let the lip through in the insert pose).
4. Adds coupon B (one lid, two keys) to test the hook.

---

## 1. Concept

- The **box** is an open tray. Each long wall carries two **latch stations**: a bevelled reinforcing ring on the outside with a keyhole through ring and wall.
- The **lid** is a flat plate (flush with the box's outer footprint) with a thin plug frame on its underside. Along the long sides the frame grows into two **legs** that slide down the inside of the long walls. Each leg has a **window** at each station.
- The **latch** is a flat key printed lying on its side: grip, spring bar, collar, shaft, and a tab on each side whose end is a hook (notch + lip).
- **To lock:** insert with the grip **horizontal** (the lips pass the horizontal keyway and the window's ears), push in lightly against the springs, turn 90° to **vertical**. Now: the tab roots are behind the box wall (key can't come out); the notch floors stand upright inside the window (lid can't lift); the lips are behind the leg (leg can't swing inward off the key). Two ridges ("nubs") on the key's spring bar drop into grooves on the ring: click.
- **To unlock:** turn back to horizontal. When the tabs line up with the keyway the springs pop the key out about 0.4 mm. Pull it out.
- Grip orientation is the lock indicator: **vertical = locked, horizontal = free**.

Why the tabs grip the wall for axial retention: the axial fit then depends only on ring + wall (one solid 2.4 mm printed section), not on where the loose lid sits. Why the lip is still needed: lifting the lid by its ends bows the 1 mm plate, which swings the leg bottoms inward; without a lip the window walks off the tab.

---

## 2. Global parameters

| Parameter | Default | Meaning |
|---|---|---|
| `wall_t` | 1.2 | box wall thickness |
| `floor_t` | 1.0 | box floor thickness |
| `lid_t` | 1.0 | lid plate thickness |
| `leg_t` | 1.2 | lid plug-frame / leg thickness |
| `corner_r` | 3.0 | outer radius of vertical box corners (lid plate matches) |
| `c_slide` | 0.25 | lid plug frame to box inner wall, per side (confirmed by coupon A) |
| `c_latch` | 0.35 | keyway clearance around the lips, per side |
| `c_bore` | 0.30 | shaft clearance on the cradle's 45° flanks |
| `c_roof` | 0.45 | shaft clearance under the keyhole roof |
| `c_window` | 0.40 | leg window radial clearance (around the notched tab root, and around the lips in the ears) |
| `c_window_flat` | 0.15 | clearance between the locked notch floor and the window's flat |
| `axial_play` | 0.30 | free axial play of a locked latch |

Inner sizes `[L, W, H]` (L = long side):

| size | L | W | H |
|---|---|---|---|
| S | 50 | 40 | 30 |
| M | 70 | 50 | 35 |
| L | 90 | 60 | 45 |
| XL | 150 | 110 | 70 |

Derived: `Lo = L + 2*wall_t`, `Wo = W + 2*wall_t`, `Ho = H + floor_t`.

**Box coordinates:** origin at footprint centre, Z = 0 on the bed (underside of floor), long side along X. Long walls are at `y = ±Wo/2`. Rim plane is `z = Ho`.

---

## 3. Latch station (identical for every size)

Four per box: at `x = ±(Lo/2 - hole_inset)` on both long walls. Hole axis is along Y. Hole centre height `z = Ho - hole_drop`.

| Parameter | Default | Meaning |
|---|---|---|
| `hole_inset` | 14.5 | outer wall end to hole axis |
| `hole_drop` | 12.5 | rim plane to hole axis |
| `ring_h` | 1.2 | ring protrusion from the wall |
| `ring_r` | 10.0 | radius of the flat ring face |
| (derived) | 11.2 | ring base radius = `ring_r + ring_h` (45° bevel all round) |

Station-local 2D coordinates for the profiles below: `u` horizontal along the wall, `v` vertical with **+v toward the rim** (up in use).

### 3.1 Wall keyhole `wall_keyhole_2d()` (through ring and wall) — unchanged shape

Union of three regions:

1. **Keyway slot (horizontal):** `|u| <= tab_r + c_latch` (= 4.5), `|v| <= key_t/2 + c_latch` (= 2.05).
2. **Roof raise:** trapezoid on top of the slot with vertices `(-4.5, 2.05)`, `(4.5, 2.05)`, `(4.5 - h, 2.05 + h)`, `(-4.5 + h, 2.05 + h)` where `h = (shaft_r + c_roof) - (key_t/2 + c_latch)` (= 0.8). Flat roof at `v = shaft_r + c_roof` (= 2.85), 7.4 wide.
3. **Cradle:** the diamond `|u| + |v| <= sqrt(2) * (shaft_r + c_bore)` (apothem 2.7) restricted to `-(shaft_r + c_latch) <= v <= 0` (flat at v = -2.75).

With the rev 3 defaults these evaluate to exactly the rev 2 numbers. Verify that: the rev 3 `box` for size `coupon` must be geometrically identical to the rev 2 one.

### 3.2 Leg window `leg_window_2d(nr)` (through the lid leg)

`nr` is the notch radius of the key it serves (default `notch_r`). Union of:

1. **Round part:** truncated teardrop. The circle of radius `nr + c_window` (= 3.85), hulled with the point `(0, -sqrt(2) * (nr + c_window))`, then cut off at `v >= -(nr + c_window_flat)` (= -3.6). Round on top and sides, two 45° facets and a flat on the side that faces **away from the lid plate** (down in use, toward the leg's free end).
2. **Ears:** the rectangle `|u| <= tab_r + c_window` (= 4.55), `|v| <= key_t/2 + c_latch` (= 2.05), with its two **lower** outer corners (the ones at negative v) chamfered 0.6 × 45°.

The lid prints upside down, so the flat (about 3.7 wide) and the ears' chamfered corners are on the upper side during printing. In use the flat is what the notch floor of the locked key bears on when the lid is pulled up. The leg material just below the flat is what the lip traps.

### 3.3 Ring face grooves (detent)

Two **lock grooves**, at 12 and 6 o'clock (along ±v). V-grooves cut into the flat ring face: 45° flanks, flat bottom `groove_flat = 0.4` wide, depth `lock_groove_d = 0.8`, so 2.0 wide at the face. They run radially from `r = 7.4` out through the bevel (open-ended). There are no other grooves.

---

## 4. The latch (key)

**Key coordinates (also the print orientation):** X across the grip, Y along the pin axis with +Y the insertion direction, Z the thickness. The part lies on the bed occupying `z in [0, key_t]`; "mid-plane" is `z = key_t/2`. The **shoulder plane** `Y = 0` is the face that meets the ring.

| Parameter | Default | Meaning |
|---|---|---|
| `key_t` | 3.4 | thickness (17 layers) |
| `shaft_r` | 2.4 | shaft half-width / radius |
| `tab_r` | 4.15 | lip half-span (the key's widest point ahead of the collar) |
| `notch_r` | 3.45 | tab half-span in the notch (where the leg sits) |
| `notch_len` | 1.85 | notch length along Y |
| `lip_len` | 1.4 | lip length along Y |
| `grip_len` | 2.7 | shoulder plane to tab retaining face = `ring_h + wall_t + axial_play` (derive it) |
| `collar_t` | 1.2 | collar thickness along Y |
| `collar_hw` | 5.6 | collar half-width |
| `neck_hw` | 1.3 | neck half-width |
| `gap_front` | 0.8 | gap between collar back and spring bar |
| `arm_t` | 0.8 | spring bar thickness along Y |
| `gap_back` | 1.0 | gap between spring bar and grip (also the over-travel stop) |
| `grip_hw` | 9.6 | grip / spring bar half-width |
| `grip_d` | 4.6 | grip depth along Y |
| `post_w` | 1.6 | nub post width along X |
| `nub_h` | 0.7 | nub height beyond the shoulder plane |
| `nub_flat` | 0.3 | flat on the nub crest |

Everything behind the shoulder plane (collar, neck, spring bar, posts, nubs, grip) is unchanged from rev 2 except that it is 3.4 thick.

### 4.1 Profile, front to back (half-widths are |X| limits)

| Feature | Y range | X range | Notes |
|---|---|---|---|
| Lip | `[grip_len + notch_len, grip_len + notch_len + lip_len]` = `[4.55, 5.95]` | `|X| <= tab_r` | Leading (tip) corners chamfered 0.7 × 45° in the XY profile. The top and bottom (Z) edges of the leading outline get a 0.5 × 45° lead-in chamfer. Trim to a cylinder of radius `tab_r` about the Y axis at mid-plane. The **back face** of the lip (at `Y = 4.55`, facing the grip, between radius `notch_r` and `tab_r`) stays square and sharp: it is the face that traps the leg. |
| Tab root (notch) | `[grip_len, grip_len + notch_len]` = `[2.7, 4.55]` | `|X| <= notch_r` | Trim to a cylinder of radius `notch_r` about the Y axis at mid-plane (it rotates inside the window's round part). No chamfers anywhere on it. Its retaining face (at `Y = grip_len`, facing the grip) stays square and sharp: it bears on the box wall's inner face. Its end surface (the notch floor, at radius `notch_r`) is what the window flat bears on. |
| Shaft | `[0, grip_len]` | `|X| <= shaft_r` | Intersect with a cylinder of radius `shaft_r` about the Y axis at mid-plane. |
| Collar | `[-collar_t, 0]` | `|X| <= collar_hw` | Rigid stop against the ring face. |
| Neck | `[-3.8, -1.2]` | `|X| <= neck_hw` | Joins collar to grip; the spring bar roots here. |
| Spring bar | `[-2.8, -2.0]` | `|X| <= grip_hw` | Two cantilever arms rooted at the neck. `r = 0.5` fillets at the four bar-to-neck inside corners. |
| Nub posts | `[-2.0, 0]` | `grip_hw - post_w <= |X| <= grip_hw` | On the tip of each arm, reaching forward to the shoulder plane. |
| Nubs | `[0, nub_h]` | same X range as posts | Ridge along X on each post's front face. Cross-section in the (Z, Y) plane: trapezoid centred on the mid-plane, `2*nub_h + nub_flat` (= 1.7) wide at `Y = 0`, `nub_flat` wide at `Y = nub_h`. |
| Grip | `[-8.4, -3.8]` | `|X| <= grip_hw` | Two rear corners chamfered 1.5 × 45°. |

Overall size: 19.2 wide, 14.35 long, 3.4 thick.

### 4.2 How it behaves (so nobody "simplifies" it away)

Distances from the ring face inward: wall inner face at 2.4; leg nominally 2.65 to 3.85 (it floats ±0.25, so its inner face is anywhere from 3.6 to 4.1). With the collar on the ring: tab retaining face at 2.7, lip back face at 4.55.

1. **Resting in the insert pose** (grip horizontal): the nubs stand on the flat ring face, so the key sits `nub_h` = 0.7 proud. The tab root is still 0.4 inside the wall keyway, so the key cannot turn. The lips sit partly inside the window ears.
2. **Push and turn:** pushing in 0.4 or more frees the tab roots behind the wall and puts the lips behind the leg. During the turn the springs hold the tab roots against the wall's inner face with 0.4 deflection.
3. **Locked** (grip vertical): the nubs drop into the lock grooves. Springs relaxed, 0.3 axial play. The lip back face is then 4.25 to 4.55 from the ring face: always behind the leg's inner face (at most 4.1).
4. **Lid pulled up:** the window flat meets the lower notch floor after 0.15, then the shaft meets the keyhole roof after another 0.45: lid lift 0.6 nominal. If the leg tries to swing inward it meets the lip's back face after at most about 0.7 and stops there, still fully on the notch floor.
5. **Unlocking:** the nubs climb out (click), ride the face, and at horizontal the springs push the tab roots 0.4 into the keyway (pop).

Hook numbers (defaults): lip overlap on the leg below the flat = `tab_r - (notch_r + c_window_flat)` = 0.55. Wall retention above the roof = `notch_r - (shaft_r + c_roof)` = 0.60 (more below the axis, where the slot floor is at 2.05). These two share a fixed budget, so `notch_r` trades one for the other; coupon B tests two values.

Spring numbers: arm length 7.5, `arm_t` 0.8, 3.4 deep, deflection 0.4 → about 0.85 % strain, 1.2 N per arm. The nubs travel at radius 8.0 to 9.6 and never cross the keyway.

### 4.3 Variants for coupon B

Two keys that differ only in `notch_r`: **K1** `notch_r = 3.45` (standard hook), **K2** `notch_r = 3.25` (deep hook: lip overlap 0.75, wall retention 0.40). Mark them with 1 and 2 notches centred on the grip's rear edge (same notch shape as before). The production latch (`part = "latch"`) is K1 without notches.

---

## 5. The box

Unchanged from rev 2.

- Tray: floor `floor_t`, walls `wall_t`, outer vertical corners `corner_r` (inner corner radius `corner_r - wall_t`). 0.4 chamfer on the outer top edge of the rim.
- Four latch stations per section 3: ring with bevel, `wall_keyhole_2d()` through ring and wall, two lock grooves.
- **Finger scallops** in the rim of both short walls, centred: `scallop_w = 18` wide at the rim, `scallop_d = 4.0` deep, through the full wall thickness, ends sloped at 45°.

## 6. The lid

Modelled and exported in print orientation: top face on the bed, legs pointing up. Unchanged from rev 2 except for the windows.

- **Plate:** footprint identical to the box's outer footprint, `lid_t` thick. 0.4 chamfer on the top-face (bed-side) edge.
- **Sticker frame:** on the top (bed-side) face, a groove 0.4 deep and 0.8 wide tracing a rounded rectangle (corner radius 3) whose centreline is inset 4.0 from the plate edge.
- **Plug frame:** a wall `leg_t` thick and `rib_h = 5.0` tall following the box inner cavity outline offset inward by `c_slide`, minus a finger pocket at the centre of each short side (`scallop_w + 4` wide, `pocket_d = 4.0` deep).
- **Legs:** along both long sides the frame rises to `leg_h = hole_drop + 8.0` (= 20.5), over `|x| <= L/2 - 3.0`. 0.8 × 45° lead-in chamfer on the free end's outer edge.
- **Leg windows:** `leg_window_2d()` through each leg at the four station positions, centred `hole_drop` from the plate's underside, flat toward the leg's free end.

---

## 7. Assembly relationships (verify these)

- Locked pose on the wall at `y = -Wo/2`: key +Y → world +Y, key X → world Z (grip vertical), key mid-plane through the hole axis, shoulder plane on the ring face. Opposite wall: same, rotated 180° about Z.
- Insert pose: key X → world X (grip horizontal). Rest position is pulled out by `nub_h`.
- **Interference, all must be empty:** lid ∩ box; latch(locked) ∩ (box ∪ lid); latch(insert pose, pulled out `nub_h`) ∩ (box ∪ lid); latch(insert pose, collar seated, ignoring the nubs) ∩ lid. Also latch(locked) ∩ lid with the lid shifted ±`c_slide` along X and along Y, and with the locked latch pulled out by `axial_play` at the same time as the lid is shifted +`c_slide` toward the cavity on that side (worst case for the lip touching the leg; report the remaining gap).
- **Pull-out:** in the insert pose, everything ahead of the collar projected along the pin axis must lie inside `wall_keyhole_2d()` and inside `leg_window_2d()`, also with the lid shifted ±`c_slide` along X.
- **Rotation:** a disc of radius `shaft_r` inside `wall_keyhole_2d()`; a disc of radius `notch_r` inside the window's round part.
- **Hook, measure all three in the locked pose:** (a) wall retention overlap above the roof and below the cradle; (b) lip overlap on the leg below the window flat and above the window top; (c) how far the leg can move inward (lid shifted toward the cavity) before it touches the lip back face.
- **Measured plays by stepping:** axial play (expect 0.30); lid lift with locked latches (expect about 0.6).
- **Regression:** the rev 3 coupon box equals the rev 2 coupon box (compare volume and bounding box against `box` for `size="coupon"` built with rev 2 values, or diff the meshes).

---

## 8. Parts and selectors

`part`: `"box" | "lid" | "latch" | "latch_plate" | "test_coupon" | "test_coupon_b" | "assembly" | "exploded" | "section" | "interference"` plus check/detail parts; `size`: `"S" | "M" | "L" | "XL"` (and `"coupon"`).

- `latch_plate`: 20 latches, 4 × 5.
- `assembly`: box, seated lid, four locked latches (grips vertical). `exploded`: lid raised, latches pulled out in the insert pose.
- `section`: the assembly cut through one station's pin axis perpendicular to X.

### 8.1 Coupon A (`part = "test_coupon"`) — already printed

Keep the selector working with rev 3 geometry (mini box inner 25 × 14 × 25, `corner_r = 2.0`, one station; three lids at `c_slide` 0.15 / 0.25 / 0.35; three keys), but it is no longer exported by default.

### 8.2 Coupon B (`part = "test_coupon_b"`) — the one to print now

Reuses the already-printed coupon A mini box. One plate, print orientation:

1. **One mini lid** for the coupon box, `c_slide = 0.25`, full-height legs. The two legs carry different windows, both at x = 0: **leg A** has `leg_window_2d(3.45)`, **leg B** has `leg_window_2d(3.25)`. Mark them on the underside of the plate with raised dots (Ø2, 0.4 high) placed next to the leg they belong to: 1 dot by leg A, 2 dots by leg B. (The lid is symmetric otherwise, so the user turns it round to put either leg on the latch side.)
2. **Two keys:** K1 (1 notch) and K2 (2 notches) per 4.3.

---

## 9. Print orientation summary

| Part | On the bed | Critical features |
|---|---|---|
| Box | floor | ring bevel 45°, keyhole roof (7.4 bridge), vertical lock grooves |
| Lid | top face | sticker groove on first layers, legs vertical, window flat (3.7 bridge) and ear chamfers at the top of the print |
| Latch | one flat face | profile only, except the nubs (45° flanks) and the shaft / tab / lip rounding |

---

## 10. Addition (2026-12-12): size LONG

The owner has long candy bars, 115 mm long and about 40 × 40 mm in section, and wants two of them per box for the Gift (Day 18) and Star (Day 23) boxes. A fifth size is added; nothing else about the box, lid or latch changes.

| size | L | W | H |
|---|---|---|---|
| LONG | 122 | 96 | 48 |

How it was sized (two bars side by side, lying flat):

- Length 122: bar 115 + 7 slack. The bars are 40 tall in a 48 deep box, so their tops are 8 mm below the rim and stay clear of the lid's 5 mm plug frame and finger pockets at the short ends.
- Width 96: two bars 80, plus 2 × 3.55 for the locked latch tip on each long side (the hooked tip reaches 3.55 mm past the wall's inner face; the first draft of this section used 2.1, the pre-hook figure, which the coder caught), plus about 9 slack. The tips are at bar height, so this is the dimension that matters.
- Height 48: bar 40 + 8.

Outer size 124.4 × 98.4 × 49 (100.8 across the rings). Standard latch stations (four, 14.5 from the wall ends on the 124.4 mm walls). Exports: `box_LONG.stl`, `lid_LONG.stl`. Sticker area inside the lid groove: about 115 × 89.

Box mix is now 5 S, 6 M, 2 L, 2 LONG and the chest.
