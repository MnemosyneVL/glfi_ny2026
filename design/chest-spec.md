# CAD design spec: the XL treasure chest

**Revision 2.** Replaces the plain XL box and lid.

**What changed from revision 1, and why.** Revision 1 was built and passed every geometric check, but a strength review found the hinge too weak for real handling: the strap arm crossed the rim as a 24 × 2 mm section across the print layers, and the stop was a 0.8 mm lobe acting on a 1.7 mm lever, so a 5 N push on the open lid would put about 170 N on each lobe and crack an arm root. Revision 2: (1) arms 4.0 thick; (2) the stop is now a flat shelf on each lug that the arm lies down on, with about 4.5 mm of lever, and the knuckle lobe is gone; (3) the lid's rim thickening continues round the back; (4) the body's back wall is doubled behind each hinge; (5) hinge axis 18 below the rim instead of 16, for more swing clearance at the front leg. Companion to [cad-spec.md](cad-spec.md) (revision 3), which stays the authority for everything the chest reuses unchanged: the latch, the latch station on the box wall (ring, `wall_keyhole_2d()`, lock grooves), `leg_window_2d()`, and all clearance parameters. Nothing in the latch changes; the chest uses the production `latch.stl`.

All dimensions in mm. Every number is a named parameter with this default. FDM, 0.4 nozzle, 0.2 layers, PLA, **no supports anywhere**.

---

## 1. Concept

- A chest body (open tray) and a **hinged, vaulted lid**. Two paper-clip wires are the hinge pins.
- **Two straps** run front to back over the lid at `x = ±strap_x`. At the back each strap turns into a **strap hinge**: an arm that reaches down the outside of the back wall to a knuckle between two lugs on the body. At the front each strap carries one **quarter-turn latch** (the standard station on the body's front wall, the standard window in a leg hanging from the lid's front edge).
- A lock plate on the front, a hasp-shaped finger tab on the lid above it, a plinth round the base and a few rivets do the rest of the "treasure chest".
- The hinge axis sits **18 mm below the rim**, not at the rim. Reason: the lid's front leg hangs 20.5 mm into the body, 0.25 mm from the front wall. With a rim-level hinge the leg's lower end would swing 1.9 mm outward into that wall as the lid opens. With the axis below most of the leg, the leg swings inward and clears. The long strap arms this needs are also what makes it look like a chest.
- The lid opens to about 105° and stops there: each strap arm lies down on a flat shelf at the back of its two hinge lugs.

## 2. Size and coordinates

| Parameter | Default | Meaning |
|---|---|---|
| `chest_L`, `chest_W`, `chest_H` | 150, 110, 60 | inner length, depth, body height |
| `wall_t`, `floor_t`, `corner_r` | 1.2, 1.0, 3.0 | as the standard boxes |

Derived: `Lo` = 152.4, `Wo` = 112.4, `Ho` = 61.

Origin at the footprint centre, Z = 0 on the bed, X along the length. **Front wall** at `y = -Wo/2`, **back wall** at `y = +Wo/2`. Rim plane `z = Ho`.

`strap_x = 42` (strap, latch and hinge centrelines at `x = ±42`). `strap_w = 24`. `relief = 0.6` (how far straps stand proud).

## 3. The body (`part = "chest_box"`, prints on its floor)

1. **Tray:** as the standard box (rounded corners, 0.4 rim chamfer). No finger scallops.
2. **Latch stations:** two, on the **front wall only**, at `x = ±strap_x`, `hole_drop` = 12.5 below the rim. Standard ring, keyhole and lock grooves from cad-spec section 3.
3. **Plinth:** a band right round the base following the footprint, 1.0 proud, 7 high, with a 45° chamfer on its top edge.
4. **Straps:** `strap_w` wide, `relief` proud, at `x = ±strap_x`.
   - Front wall: from the top of the plinth to the rim. The latch ring stands on it.
   - Back wall: from the top of the plinth up to 1.5 below the lowest point of the lug gussets (derive it; see 5.1).
5. **Rivets:** spherical caps (sphere radius 1.6, standing 0.7 above the strap surface). Front straps: at heights 13 and 30, at strap centre ± 8 (four per strap). Back straps: heights 12 and 23 (the back strap now ends at about 29, below the larger lugs), same x offsets.
6. **Lock plate:** on the front wall at `x = 0`, centred 16 below the rim. A rounded rectangle 18 wide × 22 high (corner radius 3), 0.8 proud, lower edge chamfered 45°. A keyhole-shaped recess cut through the plate's own thickness only (not into the wall): a Ø6 circle centred 3 above the plate's centre, and below it a trapezoid 3 wide at the top, 6 wide at the bottom, 8 high.
7. **Hinge lugs:** on the back wall, one hinge unit at each `x = ±strap_x`. See section 5.
8. **Hinge reinforcement pads:** on the **inside** face of the back wall behind each hinge unit: 1.2 thick (the wall is doubled there), as wide as the hinge unit plus 3 on each side, from the rim plane down to 2 below the lowest point of the lug gussets, lower edge chamfered 45° so it prints. Its top is flush with the rim. (Nothing of the lid's frame is near the back, so the space is free.)

## 4. The lid (`part = "chest_lid"`, prints upside down: flat top on the bed)

Described in use orientation, with `q` = height above the rim plane.

### 4.1 Vault

Outer cross-section (constant along X), half-profile from the rim up:

| Point | y from centre | q |
|---|---|---|
| rim | `Wo/2` (56.2) | 0 |
| top of skirt | 56.2 | `skirt_h` = 6 |
| end of steep facet (67.5° from horizontal) | 56.2 − `facet1_run` (5) = 51.2 | 6 + 5·tan 67.5° = 18.07 |
| end of 45° facet = edge of flat top | `top_hw` = 34 | 18.07 + 17.2 = 35.27 |
| centre | 0 | 35.27 (`lid_h`, derived) |

- Outer solid = (the body's rounded-rectangle footprint extruded to `lid_h`) ∩ (this profile extruded along X). So the ends are flat vertical walls with the footprint's rounded corners.
- It is a shell 1.2 thick everywhere (offset the profile and the footprint inward by 1.2). Open at the rim.
- Printed upside down, the facets are 45° and 22.5° overhangs and everything else is vertical: no supports.

### 4.2 Rim, leg and ribs

The lid's rim sits on the body's rim. Inside it, a frame drops into the body exactly as on the standard lid (outline = body cavity offset inward by `c_slide`, `leg_t` thick):

- **Front leg:** along the front wall over `|x| <= chest_L/2 - 3`, `leg_h` (20.5) below the rim, 0.8 × 45° lead-in chamfer on its free end's outer edge. A standard `leg_window_2d()` at each `x = ±strap_x`, centred `hole_drop` below the rim, flat toward the free end.
- **Side ribs:** along both end walls, `rib_h` (5.0) below the rim.
- **Nothing on the back:** the frame, including the side ribs, stops `back_clear = 12` short of the back wall's inner face. Anything hanging below the rim near the back would hit the back wall as the lid swings.
- **Rim thickening:** inside the skirt, **all the way round including the back**, the wall is thickened inward to `wall_t + c_slide + leg_t` (2.65) from the rim plane up to `q = skirt_h`, ending in a 45° chamfer so it prints. Along the front and the sides the inner 1.2 of that thickness is what continues below the rim as leg and ribs. Along the back (and the last `back_clear` of the sides) it ends flush at the rim plane: it stiffens the skirt where the hinge arms pull on it, and nothing there goes below the rim.

### 4.3 Straps and decoration

- **Straps** at `x = ±strap_x`, `strap_w` wide, `relief` proud of the front skirt, both facets on each side, and the back skirt. Clip them at the plane of the flat top (they must not go below the bed).
- **On the flat top** nothing can stand proud (it is the bed face). Continue each strap as two grooves, 0.4 deep and 0.8 wide, along the strap's two edges across the flat top (four grooves in all).
- **Rivets:** on the front skirt only, two per strap, at `q = 3`, strap centre ± 8. None on the facets (they are overhangs when printing).
- **Sticker frame:** a groove 0.4 deep, 0.8 wide on the flat top, rounded rectangle (corner radius 3), centred, 54 along X × 60 along Y (centreline dimensions). It lies between the straps.
- **Hasp / finger tab:** on the front skirt at `x = 0`: 16 wide, standing 3.0 proud, its underside flush with the rim plane (this flat ledge is what a finger lifts), from `q = 0` to `q = 2` at full depth and then a 45° chamfer back to the skirt at `q = 5`.

## 5. The hinge

Side-view coordinates for this section: `p` = distance behind the back wall's outer face (outward), `r` = height relative to the hinge axis. The axis is at `p = hinge_e`, `z = Ho - hinge_drop`.

| Parameter | Default | Meaning |
|---|---|---|
| `hinge_drop` | 18 | rim plane to hinge axis |
| `hinge_e` | 3.4 | back wall outer face to hinge axis |
| `lug_r`, `knuckle_r` | 3.0, 3.0 | radii |
| `lug_w` | 5 | width of each body lug along X |
| `knuckle_w` | 10 | width of the lid knuckle along X |
| `hinge_gap` | 0.3 | axial gap between knuckle and each lug |
| `arm_clear` | 0.35 | gap between the lid arm and the back wall |
| `arm_t` (chest) | 4.0 | strap arm thickness at the rim (name it so it cannot be confused with the latch's `arm_t`) |
| `stop_len` | 5.5 | how far the stop shelf reaches along the arm, measured from the knuckle tangent point |
| `pin_d` | 1.0 | paper-clip wire diameter |
| `pin_fit_fixed` | 0.2 | lug hole = `pin_d` + this (snug: small horizontal holes print undersize) |
| `pin_fit_free` | 0.5 | knuckle hole = `pin_d` + this (turns freely) |
| `lid_open_angle` | 105 | where the lid stops |

### 5.1 Body lugs (two per hinge unit)

Each hinge unit, centred on `x = ±strap_x`: two lugs `lug_w` wide with a slot of `knuckle_w + 2*hinge_gap` between them.

Lug side profile, the union of two convex pieces:

1. **Eye:** the hull of the circle (centre `(hinge_e, 0)`, radius `lug_r`), the point `(0, +lug_r)` and the point `(0, -(hinge_e + sqrt(2)*lug_r))`. Flat top, 45° gusset underneath.
2. **Stop shelf:** take the straight outer (back) edge of the arm profile `P_arm` (section 5.2): it is the tangent from the rectangle's outer corner to the knuckle circle; call its tangent point on the circle T. Rotate that edge and T about the hinge axis by `lid_open_angle` in the opening direction: this is the **stop line**, where the underside of the open arm will lie; it touches the lug circle underneath and runs backward, sloping slightly down. Let K be the point on the stop line `stop_len` from the rotated T, away from the wall. Let G be the point on the wall face reached from K by a 45° line going down and toward the wall. The shelf is the hull of rotated T, K, G and the eye's wall foot `(0, -(hinge_e + sqrt(2)*lug_r))`. (The wall foot was added after the first build of this revision: without it a small slot was left through each lug between the eye's gusset and the shelf, and the shelf met the wall only along a line.)

The shelf's top edge is the stop line itself, so the arm's wide part lands flat on it over the stretch where the two overlap (from where the wide part begins, about 3.6 from T, to K). Everything else of the shelf is below the stop line, so nothing meets the arm earlier. Its underside is the 45° line K to G, so it prints. Pin hole along X through both lugs.

With the defaults K is about 8.5 behind the wall face and G about 13 to 14 below the axis; derive them, do not type them in.

### 5.2 Lid arm (one per hinge unit)

- **Side profile** `P_arm`: the hull of the rectangle `p in [arm_clear, arm_clear + arm_t]`, `r in [hinge_drop - 1, hinge_drop]` (i.e. the last millimetre below the rim plane) and the knuckle circle (centre `(hinge_e, 0)`, radius `knuckle_r`). A strap that tapers gently into the knuckle.
- **Wide part:** `P_arm` restricted to `r >= lug_r + 1.0`, `strap_w` wide. It sits above the lugs.
- **Narrow part:** all of `P_arm`, `knuckle_w` wide. It passes between the lugs and includes the knuckle, which is a plain circle (the revision 1 stop lobe is removed). Pin hole along X.
- **Root on the lid:** above the rim plane the strap on the back skirt is thickened to `arm_clear + arm_t` (4.35) proud, `strap_w` wide, from the rim plane upward, and blends back to the normal `relief` with a 45° chamfer at its upper end (the chamfer may run past `skirt_h` onto the steep facet if it needs the height). The arm is the continuation of this block below the rim, set back from the wall by `arm_clear`.

The stop works on the wide part: at `lid_open_angle` its outer face lies flat on the stop shelves of the two lugs (section 5.1).

In print orientation the arm stands up from the lid's rim, narrows from 24 to 10, and ends in the knuckle: nothing overhangs more than 45°.

### 5.3 Pins

Each pin passes lug, knuckle, lug: 20.6 through. Cut the wire about 30 long and bend 4 to 5 at each end.

## 6. Checks (all must pass)

1. **Renders clean** (no warnings) for `chest_box`, `chest_lid`, and the assembled / open / exploded views.
2. **Closed:** lid ∩ body empty (rim faces touch: back the lid off 0.02). Knuckle and arm clear of lugs and wall.
3. **Swing:** with the lid rotated about the hinge axis by θ = 1°, 2°, 5°, then every 5° up to 100°: lid ∩ body empty at every step. Report the smallest clearance you can find for the front leg against the front wall and for the side ribs against the back wall (e.g. by repeating with the lid pushed 0.1 and 0.2 toward the wall in question).
4. **Stop:** find by stepping the angle at which the arms first touch the stop shelves (expect 105° ± 1°). Confirm the contact is the arm's wide part on the shelf tops (report where it is and roughly how large the contact patch is just past the stop angle), and that with the shelves removed nothing else touches up to 120°.
5. **Latches:** the standard checks from cad-spec section 7 for the two front latches (locked; insert pose pulled out `nub_h`; insert pose seated without nubs; pull-out and rotation; lid lift about 0.6). Also locked latch ∩ lid with the lid shifted ±0.25 along Y (hinge slop).
6. **Latch trapped lid cannot open:** with both latches locked, rotating the lid by 1° must collide with the latches (it is what holds the chest shut).
7. **Printability, by inspection in print orientation:** lid facets, strap clipping at the bed plane, skirt thickening chamfer, hasp chamfer, strap-root chamfer, arm and knuckle; body lugs, lock plate lower edge, plinth.
8. **Bed:** report bounding boxes of both parts in print orientation (must fit 220 × 220).

## 7. Parts

- `chest_box`, `chest_lid` (print orientation).
- `chest_assembly` (closed, two locked latches, two pins shown as Ø1 rods), `chest_open` (lid at `lid_open_angle`, latches removed), `chest_exploded`.
- `chest_section`: closed assembly cut through `x = strap_x`, viewed along X, so the latch at the front and the hinge at the back are both visible.
- `hinge_coupon` (one plate, to print before the chest):
  1. **Wall piece:** an L-shaped slice of the body's back: a floor strip 34 × 14 × 1.0 with a back wall 34 wide standing on its edge, top edge at the real rim height relative to the hinge, tall enough to reach 3 below the lug gussets, carrying one complete hinge unit (two lugs with stop shelves) at `x = 0` and its reinforcement pad.
  2. **Lid piece:** a slice of the lid's back, 34 wide, in lid print orientation: a small flat plate on the bed for stability, a piece of back skirt with its rim thickening standing on it, and one complete arm (strap root, wide part, narrow part, knuckle).
  3. **Hole gauge:** a small upright plate with six horizontal through-holes, Ø1.0, 1.2, 1.4, 1.6, 1.8, 2.0, printed with the same hole orientation as the hinge (axis horizontal), marked so the sizes can be told apart (for example 1 to 6 notches or dots beside them).

The plain XL (`box`/`lid` with `size="XL"`) keeps working but is no longer exported by default.
