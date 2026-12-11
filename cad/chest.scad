// =====================================================================
// XL treasure chest: hinged, vaulted lid on a chest body, two strap
// hinges at the back, two standard quarter-turn latches at the front.
//
// Design authority: ../design/chest-spec.md, REVISION 2 (defaults below
// are the spec's; section numbers in comments refer to that document).
// Everything the chest reuses (latch, latch station = ring + keyhole +
// lock grooves, leg_window_2d(), leg, all clearances, wall_t / floor_t /
// corner_r / leg_t / c_slide / hole_drop / leg_h / rib_h ...) is defined
// ONCE, in advent_box.scad, and only used here.
//
// NOT STANDALONE: this file is included by advent_box.scad. Render with
//   openscad.com --backend=manifold -o chest_box.stl -D 'part="chest_box"' advent_box.scad
//
// Parts (spec 7):
//   chest_box, chest_lid       print orientation (lid: flat top on the bed)
//   chest_assembly             closed, two locked latches, two pins
//   chest_open                 lid at lid_open_angle, latches removed
//   chest_exploded             lid raised, pins pulled, latches in insert pose
//   chest_section              assembly cut at x = strap_x, keep x <= strap_x
//                              (section_depth > 0: only a slab this deep;
//                               section_angle > 0: lid opened, no latches)
//   hinge_coupon               wall piece + lid piece + hole gauge
// Helpers:
//   chest_lid_use              lid alone in use orientation, rim at z = 0
//   chest_check                spec 6 interference checks, see chest_check()
//
// Coordinates (spec 2): origin at the footprint centre, z = 0 on the bed,
// X along the length, FRONT wall at y = -Wo/2, BACK wall (hinge) at +Wo/2.
// Lid modules work in lid coordinates: rim plane at z = 0 (z = q).
// Hinge side profiles are 2D in (p, r): p = outward from the back wall's
// outer face, r = height relative to the hinge axis (spec 5).
// =====================================================================

/* [Chest 2. Size] */
chest_L  = 150;      // inner length
chest_W  = 110;      // inner depth
chest_H  = 60;       // body height (inner)
strap_x  = 42;       // strap / latch / hinge centrelines at x = +-strap_x
strap_w  = 24;
relief   = 0.6;      // how far straps stand proud

/* [Chest 3. Body] */
plinth_out     = 1.0;           // plinth band, proud of the walls
plinth_h       = 7;
plinth_ch      = plinth_out;    // 45 deg chamfer on its top edge (full depth)
back_strap_gap = 1.5;           // back strap ends this far below the lowest lug gusset point
pad_t          = wall_t;        // hinge reinforcement pad on the back wall's inside (wall doubled)
pad_side       = 3;             // pad = hinge unit width + this on each side
pad_below      = 2;             // pad reaches this far below the lowest lug gusset point
rivet_sr       = 1.6;           // rivet sphere radius
rivet_h        = 0.7;           // rivet height above the strap surface
rivet_dx       = 8;             // rivets at strap centre +- rivet_dx
rivet_z_front  = [13, 30];
rivet_z_back   = [12, 23];
lock_drop      = 16;            // lock plate centre below the rim
lock_w         = 18;
lock_h         = 22;
lock_r         = 3;
lock_t         = 0.8;           // lock plate proud; lower edge 45 deg
lock_kh_d      = 6;             // keyhole recess: circle diameter
lock_kh_up     = 3;             //   circle centre above the plate centre
lock_kh_top    = 3;             //   trapezoid width at the top
lock_kh_bot    = 6;             //   trapezoid width at the bottom
lock_kh_h      = 8;             //   trapezoid height

/* [Chest 4. Lid] */
skirt_h      = 6;
facet1_run   = 5;
facet1_ang   = 67.5;     // steep facet, from horizontal
facet2_ang   = 45;       // second facet, from horizontal
top_hw       = 34;       // half-width of the flat top (along Y)
back_clear   = 12;       // frame stops this far short of the back wall's inner face
lid_rivet_q  = 3;        // front skirt rivets, height above the rim
chest_sticker = [54, 60];   // sticker groove centreline, X x Y
hasp_w       = 16;
hasp_t       = 3.0;      // hasp stands this far proud of the skirt
hasp_flat    = 2;        // full depth from q = 0 to here
hasp_top     = 5;        // 45 deg chamfer back to the skirt ends here

/* [Chest 5. Hinge] */
hinge_drop     = 18;     // rim plane to hinge axis
hinge_e        = 3.4;    // back wall outer face to hinge axis
lug_r          = 3.0;
knuckle_r      = 3.0;
lug_w          = 5;
knuckle_w      = 10;
hinge_gap      = 0.3;    // axial gap knuckle / lug
arm_clear      = 0.35;   // lid arm to back wall
chest_arm_t    = 4.0;    // strap arm thickness at the rim (not the latch arm_t)
pin_d          = 1.0;    // paper-clip wire
pin_fit_fixed  = 0.2;    // lug hole = pin_d + this
pin_fit_free   = 0.5;    // knuckle hole = pin_d + this
stop_len       = 5.5;    // stop shelf reach along the arm from the rotated tangent point
lid_open_angle = 105;
arm_wide_gap   = 1.0;    // wide part of the arm keeps r >= lug_r + this
// Option, default = spec (false): the shelf is the triangle (T', K, G). It
// overlaps the eye, but between the wall, the eye's gusset and the shelf
// edge G-T' it leaves a closed triangular slot through each lug, (0, -7.64),
// (0, -12.17), (2.15, -5.50), 4.9 mm2, and meets the wall only along the line
// at G. true = the shelf hull also takes the eye's wall foot (0, -gusset_r):
// still convex and below the stop line, fills that slot, and joins the
// shelf to the wall face from G up to the eye.
shelf_root     = true;

/* [Chest 7. Hinge coupon] */
hc_w          = 34;                 // width of wall piece and lid piece
hc_floor_d    = 14;                 // wall piece floor strip depth
hc_below      = 3;                  // wall piece reaches this far below the lowest gusset point
hc_lid_above  = 2;                  // lid piece is cut this far above the end of the root chamfer
hc_lid_plate  = [12, 1.0];          // lid piece base plate: depth beyond the skirt, thickness
gauge_d       = [1.0, 1.2, 1.4, 1.6, 1.8, 2.0];
gauge_pitch   = 13;                 // hole spacing (fits 6 marking notches)
gauge_t       = lug_w;              // hole length = one lug
gauge_h       = 10;                 // upright plate height
gauge_hz      = 5;                  // hole axis height above the bed
gauge_foot_d  = 12;                 // foot depth (floor_t thick)

/* [Chest views and checks] */
explode_pin   = 14;      // exploded view: pins pulled out along X
pin_show      = 1;       // pins in views stick out this far beyond the lugs
section_angle = 0;       // chest_section: lid angle (0 = closed, latches shown)
chk_angle     = 0;       // chest_check: lid opening angle
chk_piece     = "all";   // chest_check: "all" | "frame" | "arms"
chk_shelves   = true;   // chest_check / chest_box: false = lugs without stop shelves (check 4)

// ---------------------------------------------------------------------
// Derived
ch_Lo     = chest_L + 2*wall_t;               // 152.4
ch_Wo     = chest_W + 2*wall_t;               // 112.4
ch_Ho     = chest_H + floor_t;                // 61
chest_st  = [[strap_x, -1], [-strap_x, -1]];  // latch stations, front wall only
chest_cfg = [chest_L, chest_W, chest_H, corner_r, chest_st, chest_st, false, false];
facet1_y  = ch_Wo/2 - facet1_run;                          // 51.2
facet1_q  = skirt_h + facet1_run * tan(facet1_ang);         // 18.07
lid_h     = facet1_q + (facet1_y - top_hw) * tan(facet2_ang); // 35.27
thick_t   = wall_t + c_slide + leg_t;         // 2.65 skirt thickening
frame_y1  = chest_W/2 - back_clear;           // 43: frame / ribs end
root_t    = arm_clear + chest_arm_t;          // 4.35 strap root, proud
// root chamfer (45 deg, from q = skirt_h) meets the relief strap on the steep facet here
root_q1   = skirt_h + (root_t - relief / sin(facet1_ang)) / (1 - 1 / tan(facet1_ang));  // 12.32
ax_y      = ch_Wo/2 + hinge_e;                // hinge axis
ax_z      = ch_Ho - hinge_drop;
slot_w    = knuckle_w + 2*hinge_gap;          // 10.6 between the lugs
pin_len   = slot_w + 2*lug_w;                 // 20.6 lug-knuckle-lug
gusset_r  = hinge_e + sqrt(2)*lug_r;          // lug eye gusset reaches r = -this
// Stop shelf (spec 5.1), all in (p, r). arm_A = outer rim corner of P_arm;
// arm_T = tangent point of the arm's straight outer edge on the knuckle.
function rot2(v, a) = [v[0]*cos(a) - v[1]*sin(a), v[0]*sin(a) + v[1]*cos(a)];
function tangent_pt(A, C, R) =      // tangent from A to circle (C, R), +p side
    let(v = C - A, d = norm(v), a = atan2(v[1], v[0]) + asin(R/d), L = sqrt(d*d - R*R))
    A + L*[cos(a), sin(a)];
ax_pr     = [hinge_e, 0];
arm_A     = [arm_clear + chest_arm_t, hinge_drop];
arm_T     = tangent_pt(arm_A, ax_pr, knuckle_r);                  // (6.38, 0.34)
// opening = clockwise in (p, r) = rotation by -lid_open_angle about the axis
stop_T    = ax_pr + rot2(arm_T - ax_pr, -lid_open_angle);         // (2.96, -2.97)
stop_A    = ax_pr + rot2(arm_A - ax_pr, -lid_open_angle);
stop_K    = stop_T + stop_len * (stop_A - stop_T) / norm(stop_A - stop_T);  // (8.40, -3.77)
stop_G    = [0, stop_K[1] - stop_K[0]];                          // (0, -12.17)
gusset_lo = min(-gusset_r, stop_G[1]);        // lowest lug point, r (-12.17)
pad_w     = pin_len + 2*pad_side;             // 26.6
hc_wall_h = hinge_drop - gusset_lo + hc_below; // coupon wall piece: rim to 3 below the shelves (33.2)
hc_lid_cut = root_q1 + hc_lid_above;          // coupon lid piece: keep q <= this (14.3)
// lid strap grooves run out through the 45 deg facet strap and facet
groove_hl = top_hw + relief / sin(facet2_ang) + sticker_groove_d / tan(facet2_ang);

// ---------------------------------------------------------------------
// Placement helpers

// 2D (p, r) hinge profile -> extruded w wide along X, centred on x;
// zax = hinge axis height in the frame used (body: ax_z, lid: -hinge_drop)
module hinge_place(x, w, zax) {
    translate([x - w/2, ch_Wo/2, zax]) rotate([90, 0, 90])
        linear_extrude(w) children();
}

// 2D (y, z) profile extruded len along X, centred
module along_x(len) {
    rotate([90, 0, 90]) linear_extrude(len, center = true) children();
}

// Local frame on a long wall's outer face (reuses the latch station frame):
// local x = along the wall, local y = world z (z = v), local z = outward.
module on_wall(side, x, z) { station_frame([x, side], ch_Wo, z) children(); }

// Spherical-cap rivet standing rivet_h above a surface `base` proud of the
// wall. The sphere is kept from 0.2 inside the wall face outward (rev 2: so
// a rivet overhanging the end of its strap stays solid down to the wall
// instead of leaving a lip; where the strap is under it, that part is buried).
module rivet(side, x, z, base) {
    on_wall(side, x, z)
        intersection() {
            translate([0, 0, base + rivet_h - rivet_sr]) sphere(r = rivet_sr);
            translate([-rivet_sr, -rivet_sr, -0.2])
                cube([2*rivet_sr, 2*rivet_sr, base + rivet_h + 0.2]);
        }
}

// ---------------------------------------------------------------------
// Body (spec 3). Print orientation = chest coordinates.

module chest_plinth() {
    hull() {
        linear_extrude(plinth_h - plinth_ch)
            rr(ch_Lo + 2*plinth_out, ch_Wo + 2*plinth_out, corner_r + plinth_out);
        linear_extrude(plinth_h) rr(ch_Lo, ch_Wo, corner_r);
    }
}

// body strap on wall `side` from z0 to z1, relief proud
module body_strap(side, x, z0, z1) {
    on_wall(side, x, 0)
        translate([-strap_w/2, z0, -wall_t/2])
            cube([strap_w, z1 - z0, wall_t/2 + relief]);
}

module pt2(p) { translate(p) square(0.001, center = true); }

// lug eye (spec 5.1 item 1): flat top, 45 deg gusset
module lug_eye_2d() {
    hull() { translate([hinge_e, 0]) circle(r = lug_r); pt2([0, lug_r]); pt2([0, -gusset_r]); }
}

// stop shelf (spec 5.1 item 2): top edge = stop line from stop_T to stop_K,
// underside 45 deg from stop_K to stop_G on the wall face. Built from the
// arm profile and lid_open_angle (derived values above), never typed in.
// With shelf_root the hull also takes the eye's wall foot (0, -gusset_r)
// (see the parameter).
module lug_shelf_2d() {
    hull() {
        pt2(stop_T); pt2(stop_K); pt2(stop_G);
        if (shelf_root) pt2([0, -gusset_r]);
    }
}

// lug side profile: union of eye and shelf (NOT hulled together), plus a
// root inside the wall for the union
module lug_2d(shelves = true) {
    lug_eye_2d();
    if (shelves) lug_shelf_2d();
    translate([-wall_t/2, gusset_lo]) square([wall_t/2 + 0.01, lug_r - gusset_lo]);
}

module body_lugs(shelves = true) {
    for (s = [-1, 1], k = [-1, 1])
        hinge_place(s*strap_x + k*(slot_w + lug_w)/2, lug_w, ax_z) lug_2d(shelves);
}

// hinge reinforcement pad (spec 3.8) on the inside of the back wall: pad_t
// thick, rim plane down to pad_below under the lowest gusset point, lower
// edge chamfered 45 deg over its full thickness
module back_pads() {
    z0 = ax_z + gusset_lo - pad_below;
    for (s = [-1, 1])
        translate([s*strap_x, 0, 0]) along_x(pad_w)
            polygon([[ch_Wo/2 - wall_t/2, z0], [ch_Wo/2 - wall_t, z0],
                     [ch_Wo/2 - wall_t - pad_t, z0 + pad_t],
                     [ch_Wo/2 - wall_t - pad_t, ch_Ho], [ch_Wo/2 - wall_t/2, ch_Ho]]);
}

// lock plate (spec 3.6), lower edge chamfered 45 deg
module lock_plate() {
    on_wall(-1, 0, ch_Ho - lock_drop)
        intersection() {
            translate([0, 0, -wall_t/2])
                linear_extrude(wall_t/2 + lock_t) rr(lock_w, lock_h, lock_r);
            // keep local z <= v + lock_h/2 (45 deg plane through the lower edge)
            rotate([90, 0, 90]) linear_extrude(lock_w + 2, center = true)
                polygon([[-lock_h/2 - wall_t, -wall_t], [lock_h, -wall_t],
                          [lock_h, lock_t + 1], [-lock_h/2 + lock_t + 1, lock_t + 1]]);
        }
}

// keyhole recess: circle, and below it a trapezoid whose 3-wide top edge is
// a chord of the circle (sides continued up into the circle so they join)
module lock_keyhole_2d() {
    R  = lock_kh_d/2;
    vt = lock_kh_up - sqrt(R*R - (lock_kh_top/2)*(lock_kh_top/2));  // chord height
    vb = vt - lock_kh_h;
    k  = (lock_kh_bot - lock_kh_top) / 2 / lock_kh_h;               // flare per mm
    translate([0, lock_kh_up]) circle(r = R);
    polygon([[-lock_kh_top/2 + k*(vt - lock_kh_up), lock_kh_up],
             [ lock_kh_top/2 - k*(vt - lock_kh_up), lock_kh_up],
             [ lock_kh_bot/2, vb], [-lock_kh_bot/2, vb]]);
}

// through the plate's own thickness only: from the wall face outward
module lock_recess() {
    on_wall(-1, 0, ch_Ho - lock_drop)
        linear_extrude(lock_t + 1) lock_keyhole_2d();
}

module body_pin_holes() {
    for (s = [-1, 1])
        translate([s*strap_x - pin_len/2 - 1, ax_y, ax_z]) rotate([0, 90, 0])
            cylinder(d = pin_d + pin_fit_fixed, h = pin_len + 2);
}

module chest_box(shelves = true) {
    back_pads();   // inside the cavity: joined after the cavity cut
    difference() {
        box(chest_L, chest_W, chest_H, corner_r, chest_st, false) {
            chest_plinth();
            for (s = [-1, 1]) {
                // front: plinth to rim (the ring stands on it); back: plinth
                // to back_strap_gap below the lowest lug point. Both start at the top of
                // the plinth's vertical face, so their lower end is buried
                // in the chamfer (no downward ledge).
                body_strap(-1, s*strap_x, plinth_h - plinth_ch, ch_Ho);
                body_strap( 1, s*strap_x, plinth_h - plinth_ch, ax_z + gusset_lo - back_strap_gap);
                for (dx = [-rivet_dx, rivet_dx]) {
                    for (z = rivet_z_front) rivet(-1, s*strap_x + dx, z, relief);
                    for (z = rivet_z_back)  rivet( 1, s*strap_x + dx, z, relief);
                }
            }
            lock_plate();
            body_lugs(shelves);
        }
        lock_recess();
        body_pin_holes();
    }
}

// ---------------------------------------------------------------------
// Lid (spec 4), lid coordinates: rim plane z = 0, z = q.

// vault half-profile mirrored, (y, q); ext extends the skirts below q = 0
function vault_pts(ext = 0) =
    [[-ch_Wo/2, -ext], [ch_Wo/2, -ext], [ch_Wo/2, skirt_h], [facet1_y, facet1_q],
     [top_hw, lid_h], [-top_hw, lid_h], [-facet1_y, facet1_q], [-ch_Wo/2, skirt_h]];
module vault_2d(ext = 0) { polygon(vault_pts(ext)); }

module lid_outer() {
    intersection() {
        linear_extrude(lid_h + 1) rr(ch_Lo, ch_Wo, corner_r);
        along_x(ch_Lo + 2) vault_2d();
    }
}

// cavity: everything offset inward by wall_t, open at the rim
module lid_inner() {
    intersection() {
        translate([0, 0, -5]) linear_extrude(lid_h + 5) rr(chest_L, chest_W, corner_r - wall_t);
        along_x(ch_Lo + 2) offset(delta = -wall_t) vault_2d(6);
    }
}

// straps over skirts and facets (filled; the cavity is cut afterwards),
// clipped at the rim plane and at the plane of the flat top
module lid_straps() {
    for (s = [-1, 1])
        translate([s*strap_x, 0, 0])
            intersection() {
                along_x(strap_w) offset(delta = relief) vault_2d();
                translate([-strap_w, -ch_Wo, 0]) cube([2*strap_w, 2*ch_Wo, lid_h]);
            }
}

// strap root on the back skirt (spec 5.2): root_t proud over q in
// [0, skirt_h], then a 45 deg chamfer that runs on up the steep facet until
// it meets the relief strap at q = root_q1 (12.3). The polygon's inner part
// lies in the shell or the cavity; the cavity part is cut by lid_inner().
module lid_roots() {
    y0 = ch_Wo/2;
    L  = root_t + 4;          // chamfer drawn on past the strap, into the shell
    for (s = [-1, 1])
        translate([s*strap_x, 0, 0]) along_x(strap_w)
            polygon([[y0 - 8, 0], [y0 + root_t, 0], [y0 + root_t, skirt_h],
                     [y0 + root_t - L, skirt_h + L], [y0 - 8, skirt_h + L]]);
}

// hasp / finger tab on the front skirt, underside flush with the rim plane
module lid_hasp() {
    y0 = -ch_Wo/2;
    along_x(hasp_w)
        polygon([[y0 + wall_t/2, 0], [y0 - hasp_t, 0], [y0 - hasp_t, hasp_flat],
                 [y0, hasp_top],     // 45 deg with the defaults (3 out, 3 up)
                 [y0 + wall_t/2, hasp_top]]);
}

module lid_rivets() {
    for (s = [-1, 1], dx = [-rivet_dx, rivet_dx])
        rivet(-1, s*strap_x + dx, lid_rivet_q, relief);
}

// inside the skirt, all the way round (rev 2): thickened inward to thick_t
// up to q = skirt_h, then a 45 deg chamfer back to wall_t. Ends flush at the
// rim plane; the frame below the rim is a separate solid (lid_frame).
module lid_thickening() {
    ch = thick_t - wall_t;
    difference() {
        intersection() {
            lid_outer();
            translate([-ch_Lo, -ch_Wo, 0]) cube([2*ch_Lo, 2*ch_Wo, skirt_h + ch]);
        }
        // core: inset thick_t up to skirt_h, then a 45 deg frustum out to
        // inset wall_t (a single hull would slope the whole inner face)
        translate([0, 0, -1]) linear_extrude(skirt_h + 1)
            rr(ch_Lo - 2*thick_t, ch_Wo - 2*thick_t, corner_r - thick_t);
        hull() {
            translate([0, 0, skirt_h - 0.01]) linear_extrude(0.01)
                rr(ch_Lo - 2*thick_t, ch_Wo - 2*thick_t, corner_r - thick_t);
            translate([0, 0, skirt_h + ch]) linear_extrude(0.01)
                rr(ch_Lo - 2*wall_t, ch_Wo - 2*wall_t, corner_r - wall_t);
        }
    }
}

// frame below the rim: side ribs + front rib (rib_h) and the front leg
// (leg_h, standard leg); nothing within back_clear of the back wall
module lid_frame() {
    intersection() {
        translate([0, 0, -rib_h]) linear_extrude(rib_h + 1)
            difference() {
                frame_outline(chest_L, chest_W, corner_r, c_slide, false);
                offset(r = -leg_t) frame_outline(chest_L, chest_W, corner_r, c_slide, false);
            }
        translate([-ch_Lo, -ch_Wo, -50]) cube([2*ch_Lo, ch_Wo + frame_y1, 100]);
    }
    lid_leg(chest_W, c_slide, leg_h, chest_L/2 - leg_end_inset, 1);
}

// arm side profile P_arm (spec 5.2), plus a 0.5 overlap up into the root
module arm_2d() {
    hull() {
        translate([arm_clear, hinge_drop - 1]) square([chest_arm_t, 1]);
        translate([hinge_e, 0]) circle(r = knuckle_r);
    }
    translate([arm_clear, hinge_drop - 1]) square([chest_arm_t, 1.5]);
}
module arm_wide_2d() {
    intersection() {
        arm_2d();
        translate([-5, lug_r + arm_wide_gap]) square([20, hinge_drop + 5]);
    }
}
// wide part (strap_w) above the lugs; narrow part (knuckle_w) incl. the
// knuckle, a plain circle (rev 2: no stop lobe)
module lid_arms() {
    for (s = [-1, 1]) {
        hinge_place(s*strap_x, strap_w, -hinge_drop) arm_wide_2d();
        hinge_place(s*strap_x, knuckle_w, -hinge_drop) arm_2d();
    }
}

module lid_cuts() {
    leg_windows(chest_st, ch_Wo, c_slide);
    // strap edge grooves across the flat top (bed face)
    for (s = [-1, 1], e = [-1, 1])
        translate([s*strap_x + e*strap_w/2 - sticker_groove_w/2, -groove_hl,
                   lid_h - sticker_groove_d])
            cube([sticker_groove_w, 2*groove_hl, 1]);
    // sticker frame groove
    translate([0, 0, lid_h - sticker_groove_d]) linear_extrude(1)
        difference() {
            offset(r =  sticker_groove_w/2) rr(chest_sticker[0], chest_sticker[1], sticker_r);
            offset(r = -sticker_groove_w/2) rr(chest_sticker[0], chest_sticker[1], sticker_r);
        }
    // knuckle pin holes
    for (s = [-1, 1])
        translate([s*strap_x - knuckle_w/2 - 1, ax_y, -hinge_drop]) rotate([0, 90, 0])
            cylinder(d = pin_d + pin_fit_free, h = knuckle_w + 2);
}

// piece: "all" | "frame" (ribs + leg) | "arms" (wide + narrow parts)
module chest_lid_use(piece = "all") {
    if (piece == "frame") difference() { lid_frame(); lid_cuts(); }
    else if (piece == "arms") difference() { lid_arms(); lid_cuts(); }
    else
        difference() {
            union() {
                difference() {
                    union() { lid_outer(); lid_straps(); lid_roots(); lid_hasp(); lid_rivets(); }
                    lid_inner();
                }
                lid_thickening();
                lid_frame();
                lid_arms();
            }
            lid_cuts();
        }
}

// print orientation: flat top on the bed
module chest_lid() { translate([0, 0, lid_h]) rotate([180, 0, 0]) chest_lid_use(); }

// lid in chest coordinates, displaced by off (before rotation) and opened
// by theta about the hinge axis
module lid_posed(theta = 0, off = [0, 0, 0]) {
    translate([0, ax_y, ax_z]) rotate([-theta, 0, 0]) translate([0, -ax_y, -ax_z])
        translate(off + [0, 0, ch_Ho]) children();
}

module chest_pins(pull = 0) {
    for (s = [-1, 1])
        translate([s*(strap_x + pull) - pin_len/2 - pin_show, ax_y, ax_z])
            rotate([0, 90, 0]) cylinder(d = pin_d, h = pin_len + 2*pin_show);
}

// ---------------------------------------------------------------------
// Views (spec 7)
module chest_view(angle = 0, exploded = false, cut = false) {
    color("lightsteelblue") cut_keep(cut, strap_x) chest_box();
    color("mediumseagreen") cut_keep(cut, strap_x)
        lid_posed(angle, [0, 0, exploded ? explode_lid : 0]) chest_lid_use();
    color("silver") cut_keep(cut, strap_x) chest_pins(exploded ? explode_pin : 0);
    if (angle == 0)
        for (i = [0 : len(chest_st) - 1])
            color(latch_colors[i % 4]) cut_keep(cut, strap_x)
                latch_posed(chest_st[i], ch_Wo, ch_Ho - hole_drop,
                            insert = exploded, pull = exploded ? explode_latch : 0);
}

// ---------------------------------------------------------------------
// Hinge coupon (spec 7): wall piece, lid piece, hole gauge

// 1. slice of the real body's back at x = strap_x, wall hc_wall_h high
//    (lugs with shelves, back strap stub, reinforcement pad)
module hc_wall_piece() {
    z0 = ch_Ho - hc_wall_h;
    translate([-strap_x, -ch_Wo/2, -z0]) {
        intersection() {
            chest_box();
            translate([strap_x - hc_w/2, ch_Wo/2 - wall_t - pad_t - 1, z0])
                cube([hc_w, 20, hc_wall_h + 1]);
        }
        translate([strap_x - hc_w/2, ch_Wo/2 - hc_floor_d, z0])
            cube([hc_w, hc_floor_d, floor_t]);
    }
}

// 2. slice of the real lid's back, q <= hc_lid_cut, standing on a plate;
//    lid print orientation (upside down)
module hc_lid_piece() {
    pd = hc_lid_plate[0]; pt = hc_lid_plate[1];
    translate([0, 0, hc_lid_cut + pt]) rotate([180, 0, 0])
        translate([-strap_x, -ch_Wo/2, 0]) {
            intersection() {
                chest_lid_use();
                translate([strap_x - hc_w/2, ch_Wo/2 - pd, -50])
                    cube([hc_w, pd + 20, 50 + hc_lid_cut]);
            }
            translate([strap_x - hc_w/2, ch_Wo/2 - pd, hc_lid_cut])
                cube([hc_w, pd + root_t, pt]);
        }
}

// 3. hole gauge: upright plate, horizontal holes along Y, i+1 V-notches
//    (latch marking notch shape) in the top edge above hole i
module hc_gauge() {
    n = len(gauge_d); w = n * gauge_pitch;
    difference() {
        union() {
            translate([-w/2, -gauge_foot_d/2, 0]) cube([w, gauge_foot_d, floor_t]);
            translate([-w/2, -gauge_t/2, 0]) cube([w, gauge_t, gauge_h]);
        }
        for (i = [0 : n - 1]) {
            x = (i - (n - 1)/2) * gauge_pitch;
            translate([x, -gauge_t/2 - 1, gauge_hz]) rotate([-90, 0, 0])
                cylinder(d = gauge_d[i], h = gauge_t + 2);
            for (j = [0 : i])
                translate([x + (j - i/2) * notch_pitch, 0, gauge_h])
                    rotate([90, 0, 0]) linear_extrude(gauge_t + 2, center = true)
                        polygon([[-notch_w/2 - 0.01, 0.01], [notch_w/2 + 0.01, 0.01],
                                 [0, -notch_d]]);
        }
    }
}

module hinge_coupon() {
    y_lid = stop_K[0] + cp_gap + (hinge_e + knuckle_r);   // shelf tip | gap | knuckle
    y_gau = y_lid + hc_lid_plate[0] + cp_gap + gauge_foot_d/2;
    hc_wall_piece();
    translate([0, y_lid, 0]) hc_lid_piece();
    translate([0, y_gau, 0]) hc_gauge();
}

// ---------------------------------------------------------------------
// Spec 6 checks; touching faces backed off by chk_eps. Empty = pass.
//   "closed"        body ^ lid raised chk_eps (+ chk_lid_off), piece chk_piece
//   "swing"         body ^ lid opened chk_angle, displaced chk_lid_off, piece chk_piece
//                   (both: chk_shelves = false gives lugs without stop shelves)
//   "locked"        locked latches pulled chk_eps ^ (body + lid)
//   "insert"        insert-pose latches pulled insert_pull ^ (body + lid)
//   "insert_seated" insert pose, collar seated, no nubs ^ lid
//   "lid_float"     locked latches ^ lid shifted +-c_slide in X and in Y
//   "hook_worst"    locked latches pulled axial_play ^ lid shifted c_slide
//                   toward the cavity (+y for the front wall)
//   "latch_box"     locked latches pulled chk_pull, moved chk_latch_off ^ body
//   "latch_lid"     same ^ lid opened chk_angle, displaced chk_lid_off
module chest_check(which) {
    lid_c = chk_lid_off;
    if (which == "closed")
        intersection() { chest_box(chk_shelves); lid_posed(0, [0, 0, chk_eps] + lid_c) chest_lid_use(chk_piece); }
    if (which == "swing")
        intersection() { chest_box(chk_shelves); lid_posed(chk_angle, lid_c) chest_lid_use(chk_piece); }
    if (which == "locked")
        intersection() {
            latches_all(chest_cfg, false, chk_eps);
            union() { chest_box(); lid_posed() chest_lid_use(); }
        }
    if (which == "insert")
        intersection() {
            latches_all(chest_cfg, true, insert_pull);
            union() { chest_box(); lid_posed() chest_lid_use(); }
        }
    if (which == "insert_seated")
        intersection() { latches_all(chest_cfg, true, chk_eps, nubs = false); lid_posed() chest_lid_use(); }
    if (which == "lid_float")
        for (off = [[c_slide, 0, 0], [-c_slide, 0, 0], [0, c_slide, 0], [0, -c_slide, 0]])
            intersection() { latches_all(chest_cfg, false, chk_eps); lid_posed(0, off) chest_lid_use(); }
    if (which == "hook_worst")
        intersection() { latches_all(chest_cfg, false, axial_play); lid_posed(0, [0, c_slide, 0]) chest_lid_use(); }
    if (which == "latch_box")
        intersection() { translate(chk_latch_off) latches_all(chest_cfg, false, chk_pull); chest_box(); }
    if (which == "latch_lid")
        intersection() {
            translate(chk_latch_off) latches_all(chest_cfg, false, chk_pull);
            lid_posed(chk_angle, lid_c) chest_lid_use();
        }
}

// ---------------------------------------------------------------------
// Selector, called from advent_box.scad
chest_parts = ["chest_box", "chest_lid", "chest_lid_use", "chest_assembly", "chest_open",
               "chest_exploded", "chest_section", "hinge_coupon", "chest_check"];
function is_chest_part(p) = len([for (e = chest_parts) if (e == p) e]) > 0;

module chest_part(p) {
    echo(str("chest: lid_h = ", lid_h, ", pin_len = ", pin_len, ", arm_T = ", arm_T,
             ", stop_T = ", stop_T, ", stop_K = ", stop_K, ", stop_G = ", stop_G,
             ", gusset_lo = ", gusset_lo, ", root_q1 = ", root_q1,
             ", back strap top z = ", ax_z + gusset_lo - back_strap_gap,
             ", pad bottom z = ", ax_z + gusset_lo - pad_below));
    if (p == "chest_box") chest_box();
    else if (p == "chest_lid") chest_lid();
    else if (p == "chest_lid_use") chest_lid_use();
    else if (p == "chest_assembly") chest_view();
    else if (p == "chest_open") chest_view(angle = lid_open_angle);
    else if (p == "chest_exploded") chest_view(exploded = true);
    else if (p == "chest_section") chest_view(angle = section_angle, cut = true);
    else if (p == "hinge_coupon") hinge_coupon();
    else if (p == "chest_check") chest_check(check);
}
