# Printing guide

Everything here is for the latch design that passed coupon B (see [design/cad-spec.md](design/cad-spec.md)) and the treasure chest ([design/chest-spec.md](design/chest-spec.md)). STLs are in `cad/stl/`, already in print orientation. Do not rotate or flip them.

## 1. Settings

Use **the same printer profile and the same filament as the two coupons**. The fits were tuned on those prints; a different filament or profile can shift them by a tenth of a millimetre, which is the whole tolerance.

| Setting | Value | Why |
|---|---|---|
| Nozzle / layer | 0.4 mm / 0.2 mm | all heights are multiples of 0.2 |
| Material | PLA (black) | |
| Perimeters | 3 for boxes, lids and the chest | walls and legs are 1.2 mm, exactly three lines |
| Perimeters, latches | 4 or more, or 100 % infill | the key should be solid; its spring bar is two lines wide either way |
| Top / bottom layers | 5 | floor and lid plate are 1.0 mm |
| Infill | 15 % | almost nothing is thick enough to have any |
| Supports | none | every overhang is 45° or a short bridge |
| Brim / raft | a brim on boxes and lids is fine if the bed needs it; **never on latches** | a brim would fuse the two thin slots that let the key spring |
| Part cooling | full after layer 1 | small bridges at every latch station; 45° overhangs on the chest lid |
| Elephant-foot compensation | whatever the coupons used | affects how the key fits its keyhole |

Orientation, for reference: boxes and the chest body on their floor; lids **top face down** with the legs pointing up (the chest lid too: flat top on the bed, hinge arms and leg pointing up); latch lying flat.

A lid's top face is the one on the bed, so the sticker surface takes on the bed's texture. A smooth sheet gives the sticker the best grip.

## 2. What to print (5 S, 6 M, 2 L, 2 Long, 1 chest: sixteen boxes for the hunt and days 11 to 25)

| Part | File | Qty | Each (g) | Total (g) | Footprint (mm) | Height (mm) |
|---|---|---|---|---|---|---|
| Box S | `box_S.stl` | 5 | 12.2 | 60.8 | 52.4 × 44.8 | 31 |
| Lid S | `lid_S.stl` | 5 | 5.7 | 28.7 | 52.4 × 42.4 | 21.5 |
| Box M | `box_M.stl` | 6 | 18.6 | 111.5 | 72.4 × 54.8 | 36 |
| Lid M | `lid_M.stl` | 6 | 9.0 | 54.0 | 72.4 × 52.4 | 21.5 |
| Box L | `box_L.stl` | 2 | 28.6 | 57.2 | 92.4 × 64.8 | 46 |
| Lid L | `lid_L.stl` | 2 | 12.8 | 25.5 | 92.4 × 62.4 | 21.5 |
| Box Long (Gift, Star) | `box_LONG.stl` | 2 | 47.7 | 95.4 | 124.4 × 100.8 | 49 |
| Lid Long | `lid_LONG.stl` | 2 | 23.2 | 46.4 | 124.4 × 98.4 | 21.5 |
| Chest body | `chest_box.stl` | 1 | 79.6 | 79.6 | 154.4 × 122.1 | 61 |
| Chest lid | `chest_lid.stl` | 1 | 66.0 | 66.0 | 152.4 × 121.8 | 56.3 |
| Latch | `latch.stl` / `latch_plate.stl` (20 per plate) | 64 | 0.68 | 43.5 | plate 85.2 × 82.4 | 3.4 |
| Hinge coupon | `hinge_coupon.stl` | 1 | 15.3 | 15.3 | 78 × 63 | 36.3 |

Total: about **695 g** of PLA, so one 1 kg spool is plenty. Weights are computed from the model volume at 1.24 g/cm³; the parts are nearly all perimeter, so the slicer's figure should be close.

Latches needed: 15 boxes × 4, plus 2 for the chest = 62. All 68 are already printed (separately, without a brim), which leaves 6 spares.

Footprints include the latch rings and, for the chest, the hinge lugs and arms. The smallest bed that takes the chest is about 156 × 124 mm.

## 3. Plate plan (assumes a 220 × 220 mm bed)

Print plate 1 first and assemble it before starting the rest. It is the first time a full-size box, a full lid with four windows, the finger pockets and the sticker groove get printed, and the box is not wasted if it is good.

The hinge coupon has been printed and passed (wire fit and hinge both good), so plates 2 and 3 are released. It stays in the table for reference; there is no need to print it again.

| Plate | Contents | PLA (g) | Time, as a multiple of coupon A |
|---|---|---|---|
| 1, first article | 1 box S, 1 lid S, 4 × `latch.stl` | 21 | about 2 × |
| Hinge coupon | `hinge_coupon.stl` | 15 | about 1.5 × |
| 2 | chest body, 4 box S | 128 | about 13 × |
| 3 | chest lid, 4 lid S, 2 lid M | 107 | about 10.5 × |
| 4 | 3 box L, 3 lid L | 124 | about 12 × |
| 5 | 6 box M | 112 | about 11 × |
| 6 | 5 lid M, 1 box M (the extra M box is Day 24) | 64 | about 6 × |
| done | latches: 68 printed | | |

I have no slicer here, so I cannot give real print times. Coupon A was 10 g; the last column is simply each plate's weight divided by that. Multiply by however long coupon A took on your printer for a rough figure (the whole set is about 61 ×). Your slicer's estimate replaces this the moment you load a plate.

How the plates fit: plate 2 puts the chest body in one corner and the four S boxes in the 60 mm strip beside it. Plate 3 does the same with the chest lid, with two M lids in the strip in front. Plate 4 is two columns by three rows. Plate 5 is three across by two deep with the M boxes turned 90°. Any slicer's auto-arrange will find these.

Plates 4 to 9 do not depend on the chest and can run while the hinge coupon is being checked.

## 4. After each plate

- **Latches:** the two slots between collar, spring bar and grip must be open all the way. If they are fused shut, the spring cannot move: increase elephant-foot compensation.
- **Box keyholes:** pick out any strings hanging from the flat roof of the keyhole.
- **Lid windows:** same for the flat edge of each window (the edge nearest the end of the leg).
- **Test one latch per box** before filling it.

## 5. Assembly of a regular box (three steps)

1. **Fill and close.** Put the candy and the code slip in the box. Drop the lid on; it fits either way round. Press it down until it sits flush on the rim.
2. **Lock.** For each of the four latches: insert it with the grip **horizontal**, push lightly, and turn a quarter turn until the grip is **vertical** and it clicks.
3. **Sticker.** Put the motif sticker inside the groove on the lid.

To open: turn each grip back to horizontal (it pops out slightly), pull the four latches out, then lift the lid by the finger scallops on the two short ends.

## 6. The treasure chest

### Hinge coupon (done: passed with the default 1.0 mm holes)

The hinge pins are paper-clip wire, and paper clips vary from about 0.8 to 1.3 mm. The chest is designed for 1.0 mm wire. The coupon has three pieces:

- **Hole gauge:** a bar with six holes marked by 1 to 6 notches: Ø1.0, 1.2, 1.4, 1.6, 1.8, 2.0 mm. Push a straightened piece of your wire through each. Note the smallest hole it goes through with a firm push ("snug") and the smallest it slides through freely ("free").
- **Wall piece and lid piece:** one complete hinge. Thread the wire through lug, knuckle, lug.

What you want: the wire stays put in the two lugs; the lid piece swings freely; closed, its arm lies along the wall and its skirt sits on the wall's top edge; open, it stops a little past vertical (about 105°) with the arm lying flat on the sloped shelf at the back of the two lugs.

Then be rough with it: push the opened lid piece back against its stop with a few fingers' force and wiggle it. Nothing should crack. Better to find a weak hinge on a 15 g coupon than on the chest.

If the wire is loose in the lugs or tight in the knuckle, tell me the two notch counts from the gauge and I will set `pin_d` (and if needed `pin_fit_fixed`, `pin_fit_free`) in `cad/chest.scad` before you print the chest.

### Assembly

1. **Pins.** Straighten two paper clips and cut two pieces about 30 mm long.
2. **Hinge.** Set the lid on the body, closed. At each hinge, push a pin through lug, knuckle, lug, then bend 4 to 5 mm at each end so it cannot slide out.
3. **Fill, close, lock.** Candy and code slip in; close the lid; insert the two front latches grip-horizontal, push, turn to vertical. Sticker on the panel between the straps.

To open: turn both grips to horizontal, pull the latches out, lift the lid by the tab above the lock plate. It stays open at about 105°.

## 7. Sticker sizes (clear area inside the groove)

| Size | Area inside the groove (mm) | Suggested sticker (mm) |
|---|---|---|
| S | 43.6 × 33.6 | 42 × 32 |
| M | 63.6 × 43.6 | 62 × 42 |
| L | 83.6 × 53.6 | 82 × 52 |
| Long | 115.6 × 89.6 | 114 × 88 |
| Chest (panel on the flat top, between the straps) | 53.2 × 59.2 | 52 × 58 |

## 8. If something is off

| Symptom | Change | Then |
|---|---|---|
| Lid too tight / too loose in the box | `c_slide` (0.25) in `cad/advent_box.scad`: raise to loosen | re-export lids |
| Key binds in the box keyhole | `c_latch` (0.35), `c_bore` (0.30), `c_roof` (0.45): raise each by 0.05 to 0.1 | re-export boxes |
| Key will not turn in the lid window | `c_window` (0.40) | re-export lids |
| Click too weak | `arm_t` 0.8 → 1.0 | re-export latches |
| Click too stiff | `nub_h` 0.7 → 0.6 | re-export latches |
| Locked lid rattles more than you like | `c_roof` down, `c_window_flat` (0.15) down | re-export boxes / lids, then re-test with one box |
| Hinge wire loose in the lugs | `pin_fit_fixed` (0.2) down, or `pin_d` to your wire | re-export chest body |
| Hinge stiff | `pin_fit_free` (0.5) up | re-export chest lid |

Re-export everything with:

```
bash cad/export_all.sh
```

The script uses the OpenSCAD in `.tools/`, or the one in `$OPENSCAD` if that is set. To change the size mix, only the quantities in section 2 change; the files stay the same.

## 9. Not yet tested in plastic

The coupons proved the latch, the keyhole, the lid slide fit and the hook. These have only been checked in CAD:

- four latches on one box at once, the finger scallops and pockets, and the sticker groove (first real test: plate 1)
- the chest hinge and its stop (first real test: the hinge coupon)
- the chest lid: it prints upside down with 45° overhanging shoulders, 56 mm tall
- the chest's front leg swinging past the front wall as the lid opens: it has 0.24 mm of clearance in CAD, less than the play in the hinge pins, so it may brush the wall lightly in the first degree of opening
