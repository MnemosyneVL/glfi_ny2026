// =====================================================================
// Advent calendar candy box: box, sliding lid, quarter-turn latch,
// latch plate and test coupons. One parametric source.
//
// Design authority: ../design/cad-spec.md, REVISION 3 (all defaults below
// are the spec's; section numbers in comments refer to that document).
//
// Selectors (spec section 8):
//   part = "box" | "lid" | "latch" | "latch_plate" | "test_coupon"
//        | "test_coupon_b" | "assembly" | "exploded" | "section"
//        | "interference"
//   size = "S" | "M" | "L" | "XL" | "LONG" | "coupon"
//        ("coupon" = the coupon mini box with its 0.25 lid, for
//         box / lid / assembly / exploded / section / interference.)
//
// Printable parts (box, lid, latch, latch_plate, test_coupon,
// test_coupon_b) are modelled in print orientation, sitting on z = 0.
// Assembly-type parts use box coordinates (spec section 2): origin at
// footprint centre, z = 0 under the floor, long side along X.
//
// Latch poses: locked = grip VERTICAL (key X -> world Z),
//              insert = grip HORIZONTAL (key X -> world X).
// Key variants (spec 4.3) differ only in notch_r: K1 = notch_r (3.45),
// K2 = 3.25. To check K2 with window B everywhere, run with -D notch_r=3.25.
//
// Verification / preview helpers (spec 8: "check/detail parts"):
//   part = "interference" with check =
//       "all"          everything below except the "latch_*" helpers
//       "lid_box"      box ^ lid raised chk_eps
//       "locked"       locked latches (pulled chk_eps) ^ (box + lid)
//       "insert"       insert-pose latches pulled insert_pull ^ (box + lid)
//       "insert_seated" insert pose, collar seated, no nubs ^ lid
//       "lid_float"    locked latches ^ lid shifted +-c_slide in X and in Y
//       "hook_worst"   locked latches pulled axial_play ^ lid shifted
//                      c_slide toward the cavity on that latch's side
//       "latch_box" / "latch_lid" / "latch_both"
//                      locked latches pulled chk_pull and moved
//                      chk_latch_off, lid moved chk_lid_off (stepping)
//   2D checks (empty result = pass); window notch radius check_wnr,
//   window / disc shifted check_du along u:
//       "check_pullout_wall"    insert projection minus wall_keyhole_2d()
//       "check_pullout_window"  insert projection minus leg_window_2d()
//       "check_rotation_wall"   disc shaft_r minus wall_keyhole_2d()
//       "check_rotation_window" disc notch_r minus window round part
//       "check_retention_up/_down"  locked tab-root projection minus wall
//                                   keyhole (bbox = overlap on the wall)
//       "check_lip_up/_down"        locked lip projection minus leg window
//                                   (bbox = overlap on the leg)
//       "check_pullout_shape"   the insert projection itself
//   part = "station_detail"     box wall cropped around one station
//   part = "leg_window_detail"  lid (print orientation) cropped around one
//                               window on the +y leg
//   section_depth > 0           "section" keeps only a slab this deep
//
// XL treasure chest (design/chest-spec.md): chest.scad, included below;
//   part = "chest_box" | "chest_lid" | "chest_assembly" | "chest_open"
//        | "chest_exploded" | "chest_section" | "hinge_coupon"
//        | "chest_lid_use" | "chest_check"   (see chest.scad)
//
// Example (Git Bash):
//   openscad.com --backend=manifold -o box_S.stl -D 'part="box"' -D 'size="S"' advent_box.scad
// =====================================================================

part = "assembly";
size = "S";
check = "all";
check_du = 0;
section_depth = 0;   // part="section": 0 = keep the whole half behind the cut
                     // plane; > 0 = keep only a slab this deep (previews)

/* [2. Global] */
wall_t        = 1.2;
floor_t       = 1.0;
lid_t         = 1.0;
leg_t         = 1.2;
corner_r      = 3.0;
c_slide       = 0.25;
c_latch       = 0.35;
c_bore        = 0.30;
c_roof        = 0.45;
c_window      = 0.40;
c_window_flat = 0.15;
axial_play    = 0.30;

// inner sizes [L, W, H], L = long side
sizes = [["S",  [ 50,  40, 30]],
         ["M",  [ 70,  50, 35]],
         ["L",  [ 90,  60, 45]],
         ["XL", [150, 110, 70]],
         ["LONG", [122, 96, 48]]];   // spec section 10: two 115 mm bars side by side

/* [3. Latch station] */
hole_inset  = 14.5;
hole_drop   = 12.5;
ring_h      = 1.2;
ring_r      = 10.0;
ring_base_r = ring_r + ring_h;      // 45 deg bevel all round
groove_flat   = 0.4;
groove_r0     = 7.4;                // grooves run radially from here outward
lock_groove_d = 0.8;
ear_chamfer   = 0.6;                // window ears, lower outer corners

/* [4. Latch] */
key_t     = 3.4;
shaft_r   = 2.4;
tab_r     = 4.15;   // lip half-span
notch_r   = 3.45;   // tab-root half-span in the notch (K1)
notch_len = 1.85;
lip_len   = 1.4;
grip_len  = ring_h + wall_t + axial_play;   // 2.7
collar_t  = 1.2;
collar_hw = 5.6;
neck_hw   = 1.3;
gap_front = 0.8;
arm_t     = 0.8;
gap_back  = 1.0;
grip_hw   = 9.6;
grip_d    = 4.6;
post_w    = 1.6;
nub_h     = 0.7;
nub_flat  = 0.3;
lip_chamfer_xy = 0.7;   // leading corners of the lips, in the XY profile
lip_chamfer_z  = 0.5;   // lead-in chamfer on the Z edges of the leading outline
bar_fillet_r   = 0.5;   // spring bar to neck inside corners
grip_chamfer   = 1.5;   // grip rear corners
notch_d     = 1.0;      // variant marking V-notch depth
notch_pitch = 2.0;
notch_w     = 1.2;      // V-notch width at the grip edge (spec leaves open)
k2_notch_r  = 3.25;     // coupon B key K2 / window B

/* [5. Box] */
rim_chamfer = 0.4;
scallop_w   = 18;
scallop_d   = 4.0;

/* [6. Lid] */
lid_chamfer      = 0.4;
sticker_groove_d = 0.4;
sticker_groove_w = 0.8;
sticker_inset    = 4.0;   // groove centreline inset from plate edge
sticker_r        = 3.0;   // groove centreline corner radius
rib_h            = 5.0;
pocket_w         = scallop_w + 4;     // 22, finger pocket width
pocket_d         = 4.0;               // finger pocket depth from the outline
leg_h            = hole_drop + 8.0;   // 20.5
leg_end_inset    = 3.0;   // legs over |x| <= L/2 - leg_end_inset
leg_chamfer      = 0.8;

/* [8. Latch plate] */
plate_cols  = 4;
plate_rows  = 5;
plate_pitch = [22, 17];

/* [8.1 / 8.2 Test coupons] */
cp_inner       = [25, 14, 25];
cp_corner_r    = 2.0;
cp_slides      = [0.15, 0.25, 0.35];
cp_gauge_leg_h = 8;
dot_d          = 2.0;
dot_h          = 0.4;
dot_pitch      = 4.0;
dot_leg_gap    = 1.0;                 // coupon B: dot edge to frame inner face
cp_gap         = 5.0;                 // spacing between coupon parts (>= 4)

/* [Previews and checks] */
chk_eps        = 0.02;            // back-off of touching faces for checks
insert_pull    = nub_h + chk_eps; // insert pose rests pulled out by nub_h
chk_pull       = chk_eps;         // "latch_*" checks: locked latch pull-out
chk_latch_off  = [0, 0, 0];       // "latch_*" checks: latch offset (world)
chk_lid_off    = [0, 0, 0];       // "latch_*" checks: lid offset (world)
check_wnr      = notch_r;         // 2D checks: window notch radius
explode_lid    = 30;
explode_latch  = 16;

$fa = 3;
$fs = 0.2;

// ---------------------------------------------------------------------
// Derived latch Y stations (key coordinates, spec 4.1)
y_bar_f  = -(collar_t + gap_front);          // -2.0  spring bar front
y_bar_b  = y_bar_f - arm_t;                  // -2.8  spring bar back
y_neck_b = y_bar_b - gap_back;               // -3.8  neck back / grip front
y_grip_b = y_neck_b - grip_d;                // -8.4  grip rear edge
y_lip_0  = grip_len + notch_len;             //  4.55 lip back face
y_tip    = y_lip_0 + lip_len;                //  5.95 key tip

// ---------------------------------------------------------------------
// Configuration per size:
// [L, W, H, corner_r, box_stations, lid_stations, scallops, pockets]
// station = [x, side(, window notch radius)], side -1: wall at y = -Wo/2,
// +1: wall at y = +Wo/2
function size_dims(s) = [for (e = sizes) if (e[0] == s) e[1]][0];

function cfg(s) =
    s == "coupon"
    ? [cp_inner[0], cp_inner[1], cp_inner[2], cp_corner_r,
       [[0, -1]], [[0, -1], [0, 1]], false, false]
    : let(d = size_dims(s),
          xs = (d[0] + 2*wall_t)/2 - hole_inset,
          st = [[xs, -1], [-xs, -1], [xs, 1], [-xs, 1]])
      [d[0], d[1], d[2], corner_r, st, st, true, true];

function c_Lo(c) = c[0] + 2*wall_t;
function c_Wo(c) = c[1] + 2*wall_t;
function c_Ho(c) = c[2] + floor_t;
function st_nr(st) = len(st) > 2 ? st[2] : notch_r;

// ---------------------------------------------------------------------
// 2D helpers. Station-local: u = x (horizontal), v = y (+v toward the rim)

module rr(l, w, r) {
    if (r > 0) offset(r = r) square([l - 2*r, w - 2*r], center = true);
    else square([l, w], center = true);
}

// Wall keyhole (spec 3.1): horizontal slot + raised flat roof + V cradle
module wall_keyhole_2d() {
    su = tab_r + c_latch;              // 4.5
    sv = key_t/2 + c_latch;            // 2.05
    h  = (shaft_r + c_roof) - sv;      // 0.8
    a  = sqrt(2) * (shaft_r + c_bore); // diamond, apothem 2.7
    union() {
        square([2*su, 2*sv], center = true);
        polygon([[-su, sv], [su, sv], [su - h, sv + h], [-su + h, sv + h]]);
        intersection() {
            polygon([[a, 0], [0, a], [-a, 0], [0, -a]]);
            translate([-a - 1, -(shaft_r + c_latch)])
                square([2*a + 2, shaft_r + c_latch]);
        }
    }
}

// Leg window round part (spec 3.2 item 1): truncated teardrop, flat at -v
module window_round_2d(nr = notch_r) {
    R = nr + c_window;                 // 3.85
    intersection() {
        hull() {
            circle(r = R);
            translate([0, -sqrt(2) * R]) square(0.001, center = true);
        }
        translate([-R - 1, -(nr + c_window_flat)])
            square([2*R + 2, R + nr + c_window_flat + 1]);
    }
}

// Leg window (spec 3.2): round part + ears with chamfered lower corners
module leg_window_2d(nr = notch_r) {
    eu = tab_r + c_window;             // 4.55
    ev = key_t/2 + c_latch;            // 2.05
    c  = ear_chamfer;
    window_round_2d(nr);
    polygon([[-eu + c, -ev], [eu - c, -ev], [eu, -ev + c], [eu, ev],
             [-eu, ev], [-eu, -ev + c]]);
}

// ---------------------------------------------------------------------
// Station frame. Local origin: hole axis on the wall's OUTER surface.
// local x = world x (u), local y = world z (v, up), local z = outward normal.
module station_frame(st, Wo, zh) {
    x = st[0]; side = st[1];
    rotate([0, 0, side < 0 ? 0 : 180])
        translate([side < 0 ? x : -x, -Wo/2, zh])
            rotate([90, 0, 0]) children();
}

module ring_solid() {
    translate([0, 0, -wall_t/2]) cylinder(r = ring_base_r, h = wall_t/2);
    cylinder(h = ring_h, r1 = ring_base_r, r2 = ring_r);
}

// V-groove in the ring face along direction a (deg), depth d
module groove(a, d) {
    e = 1;
    rotate([0, 0, a]) translate([groove_r0, 0, 0])
        rotate([90, 0, 90])
            linear_extrude(ring_base_r + 2 - groove_r0)
                polygon([[-(groove_flat/2 + d + e), ring_h + e],
                         [  groove_flat/2 + d + e,  ring_h + e],
                         [  groove_flat/2,          ring_h - d],
                         [-(groove_flat/2),         ring_h - d]]);
}

module station_cuts() {
    translate([0, 0, -wall_t - 1])
        linear_extrude(wall_t + ring_h + 2) wall_keyhole_2d();
    for (a = [90, 270]) groove(a, lock_groove_d);     // 12 and 6 o'clock
}

// ---------------------------------------------------------------------
// Box (spec 5). Print orientation = box coordinates.
module box_c(c) { box(c[0], c[1], c[2], c[3], c[4], c[6]); }

// Children (optional) are extra outside solids (chest: plinth, straps,
// lugs, ...). They join the union BEFORE the cavity and the station cuts,
// so a station's keyhole and grooves pass through whatever it stands on.
module box(L, W, H, cr, stations, scallops) {
    Lo = L + 2*wall_t; Wo = W + 2*wall_t; Ho = H + floor_t;
    zh = Ho - hole_drop;
    difference() {
        union() {
            hull() {
                linear_extrude(Ho - rim_chamfer) rr(Lo, Wo, cr);
                translate([0, 0, Ho - 0.01]) linear_extrude(0.01)
                    rr(Lo - 2*rim_chamfer, Wo - 2*rim_chamfer, cr - rim_chamfer);
            }
            for (st = stations) station_frame(st, Wo, zh) ring_solid();
            children();
        }
        translate([0, 0, floor_t]) linear_extrude(Ho) rr(L, W, cr - wall_t);
        for (st = stations) station_frame(st, Wo, zh) station_cuts();
        if (scallops)
            for (s = [-1, 1])
                translate([s * (Lo/2 - wall_t/2), 0, 0])
                    rotate([90, 0, 90])
                        linear_extrude(wall_t + 2, center = true)
                            polygon([[-(scallop_w/2 + 2), Ho + 2],
                                     [  scallop_w/2 + 2,  Ho + 2],
                                     [  scallop_w/2 - scallop_d, Ho - scallop_d],
                                     [-(scallop_w/2 - scallop_d), Ho - scallop_d]]);
    }
}

// ---------------------------------------------------------------------
// Lid (spec 6), in assembled coordinates with the plate underside at z = 0
// (plate z in [0, lid_t], legs hanging down to z = -lid_leg_h).
// dots = list of [y, n]: n marking dots in a row along X at y.
module lid_asm_c(c) { lid_asm(c[0], c[1], c[3], c_slide, leg_h, c[5], [], c[7]); }

// plug-frame outline: cavity offset by cs, minus the finger pockets
module frame_outline(L, W, cr, cs, pockets) {
    difference() {
        offset(r = -cs) rr(L, W, cr - wall_t);
        if (pockets)
            for (s = [-1, 1])
                translate([s > 0 ? L/2 - cs - pocket_d : -(L/2 + 1), -pocket_w/2])
                    square([pocket_d + cs + 1, pocket_w]);
    }
}

module lid_asm(L, W, cr, cs, lid_leg_h, stations, dots, pockets) {
    Lo = L + 2*wall_t; Wo = W + 2*wall_t;
    leg_x = L/2 - leg_end_inset;
    difference() {
        union() {
            // plate with 0.4 chamfer on the top (bed-side) edge
            hull() {
                linear_extrude(lid_t - lid_chamfer) rr(Lo, Wo, cr);
                translate([0, 0, lid_t - 0.01]) linear_extrude(0.01)
                    rr(Lo - 2*lid_chamfer, Wo - 2*lid_chamfer, cr - lid_chamfer);
            }
            // plug frame, detouring around the finger pockets
            translate([0, 0, -rib_h]) linear_extrude(rib_h + lid_t/2)
                difference() {
                    frame_outline(L, W, cr, cs, pockets);
                    offset(r = -leg_t) frame_outline(L, W, cr, cs, pockets);
                }
            // legs on the long sides, lead-in chamfer on free end outer edge
            for (m = [0, 1]) mirror([0, m, 0])
                lid_leg(W, cs, lid_leg_h, leg_x, lid_t/2);
            // marking dots on the plate underside (coupon lids)
            for (dr = dots)
                for (i = [0 : dr[1] - 1])
                    translate([(i - (dr[1] - 1)/2) * dot_pitch, dr[0], -dot_h])
                        cylinder(d = dot_d, h = dot_h + lid_t/2);
        }
        // sticker frame groove on the top face
        translate([0, 0, lid_t - sticker_groove_d])
            linear_extrude(1)
                difference() {
                    offset(r =  sticker_groove_w/2)
                        rr(Lo - 2*sticker_inset, Wo - 2*sticker_inset, sticker_r);
                    offset(r = -sticker_groove_w/2)
                        rr(Lo - 2*sticker_inset, Wo - 2*sticker_inset, sticker_r);
                }
        leg_windows(stations, Wo, cs);
    }
}

// One leg on the y < 0 side (lid coordinates: hanging below z = 0, top
// edge at z = top so it overlaps what it hangs from), over |x| <= leg_x,
// face toward the box wall at y = -(W/2 - cs); 0.8 lead-in chamfer on the
// free end's outer edge.
module lid_leg(W, cs, h, leg_x, top) {
    y_out = W/2 - cs;          // leg face toward the box wall
    y_in  = y_out - leg_t;     // leg face toward the cavity
    translate([-leg_x, 0, 0]) rotate([90, 0, 90])
        linear_extrude(2*leg_x)
            polygon([[-y_out, top],
                     [-y_out, -h + leg_chamfer],
                     [-y_out + leg_chamfer, -h],
                     [-y_in, -h],
                     [-y_in, top]]);
}

// Leg windows (lid coordinates, rim / plate underside at z = 0): centred
// hole_drop below it, flat toward the leg's free end (-v = down in use)
module leg_windows(stations, Wo, cs) {
    for (st = stations)
        station_frame(st, Wo, -hole_drop)
            translate([0, 0, -(wall_t + cs + leg_t + 0.5)])
                linear_extrude(leg_t + 1) leg_window_2d(st_nr(st));
}

// print orientation: top face on the bed, legs up
module lid_print(L, W, cr, cs, lid_leg_h, stations, dots, pockets) {
    translate([0, 0, lid_t]) rotate([180, 0, 0])
        lid_asm(L, W, cr, cs, lid_leg_h, stations, dots, pockets);
}

// ---------------------------------------------------------------------
// Latch (spec 4). Key coordinates = print orientation, z in [0, key_t].
// nr = notch radius (K1 = notch_r, K2 = k2_notch_r), notches = 0..3 marks.

module lip_2d() {
    c = lip_chamfer_xy;
    polygon([[-tab_r, y_lip_0], [tab_r, y_lip_0], [tab_r, y_tip - c],
             [tab_r - c, y_tip], [-(tab_r - c), y_tip], [-tab_r, y_tip - c]]);
}

// shaft: circle about the Y axis, truncated by the print faces
module latch_shaft() {
    intersection() {
        translate([0, -0.5, key_t/2]) rotate([-90, 0, 0])
            cylinder(r = shaft_r, h = grip_len + 0.5 + 0.01);
        translate([-shaft_r - 1, -1, 0]) cube([2*shaft_r + 2, grip_len + 2, key_t]);
    }
}

// tab root (notch): |X| <= nr, trimmed to a cylinder r = nr; no chamfers
module latch_root(nr = notch_r) {
    intersection() {
        translate([-nr, grip_len, 0]) cube([2*nr, notch_len, key_t]);
        translate([0, grip_len - 1, key_t/2]) rotate([-90, 0, 0])
            cylinder(r = nr, h = notch_len + 2);
    }
}

// lips: XY chamfered tip corners, Z lead-in chamfer on the leading outline,
// trimmed to a cylinder r = tab_r; back face (Y = y_lip_0) square
module latch_lip() {
    intersection() {
        hull() {
            translate([0, 0, lip_chamfer_z])
                linear_extrude(key_t - 2*lip_chamfer_z) lip_2d();
            linear_extrude(key_t)
                intersection() {
                    lip_2d();
                    translate([0, -lip_chamfer_z]) lip_2d();
                }
        }
        translate([0, y_lip_0 - 1, key_t/2]) rotate([-90, 0, 0])
            cylinder(r = tab_r, h = lip_len + 2);
    }
}

// everything ahead of the collar except the nubs
module latch_front(nr = notch_r) { latch_shaft(); latch_root(nr); latch_lip(); }

module latch_body_2d(notches = 0) {
    difference() {
        union() {
            // collar
            translate([-collar_hw, -collar_t]) square([2*collar_hw, collar_t]);
            // neck + spring bar with r = 0.5 fillets at the inside corners
            offset(r = -bar_fillet_r) offset(delta = bar_fillet_r) union() {
                translate([-neck_hw, y_neck_b])
                    square([2*neck_hw, -collar_t - y_neck_b]);
                translate([-grip_hw, y_bar_b]) square([2*grip_hw, arm_t]);
            }
            // nub posts on the arm tips, reaching to the shoulder plane
            for (s = [-1, 1])
                translate([s > 0 ? grip_hw - post_w : -grip_hw, y_bar_f])
                    square([post_w, -y_bar_f]);
            // grip with chamfered rear corners
            polygon([[-grip_hw, y_neck_b], [grip_hw, y_neck_b],
                     [grip_hw, y_grip_b + grip_chamfer],
                     [grip_hw - grip_chamfer, y_grip_b],
                     [-(grip_hw - grip_chamfer), y_grip_b],
                     [-grip_hw, y_grip_b + grip_chamfer]]);
        }
        if (notches > 0)
            for (i = [0 : notches - 1])
                translate([(i - (notches - 1)/2) * notch_pitch, y_grip_b])
                    polygon([[-notch_w/2 - 0.01, -0.01], [notch_w/2 + 0.01, -0.01],
                             [0, notch_d]]);
    }
}

// nub ridge on a post's front face: trapezoid in (Y, Z), 45 deg flanks
module nub(s) {
    e = 0.2;   // overlap into the post, same 45 deg flanks
    translate([s > 0 ? grip_hw - post_w : -grip_hw, 0, 0])
        rotate([90, 0, 90]) linear_extrude(post_w)
            polygon([[-e,    key_t/2 - nub_h - nub_flat/2 - e],
                     [nub_h, key_t/2 - nub_flat/2],
                     [nub_h, key_t/2 + nub_flat/2],
                     [-e,    key_t/2 + nub_h + nub_flat/2 + e]]);
}

module latch(nr = notch_r, notches = 0, nubs = true) {
    union() {
        linear_extrude(key_t) latch_body_2d(notches);
        latch_front(nr);
        if (nubs) for (s = [-1, 1]) nub(s);
    }
}

// Latch posed at a station (box coordinates).
// Locked: grip VERTICAL (key X -> world Z). Insert: grip HORIZONTAL.
// pull = distance pulled out along the pin axis (away from the box).
module latch_posed(st, Wo, zh, insert = false, pull = 0, nubs = true) {
    x = st[0]; side = st[1];
    rotate([0, 0, side < 0 ? 0 : 180])
        translate([side < 0 ? x : -x, -Wo/2 - ring_h, zh])
            rotate([0, insert ? 0 : 90, 0])
                translate([0, -pull, -key_t/2]) latch(nubs = nubs);
}

// ---------------------------------------------------------------------
// Assembly views

latch_colors = ["orange", "gold", "tomato", "darkorange"];

module cut_keep(cut, cx) {
    if (cut)
        intersection() {
            children();
            translate([section_depth > 0 ? cx - section_depth : cx - 1000,
                       -1000, -1000])
                cube([section_depth > 0 ? section_depth : 1000, 2000, 2000]);
        }
    else children();
}

module assembly(c, exploded = false, cut = false) {
    Wo = c_Wo(c); Ho = c_Ho(c); zh = Ho - hole_drop;
    cx = c[4][0][0];   // section plane: first station's pin axis
    color("lightsteelblue") cut_keep(cut, cx) box_c(c);
    color("mediumseagreen") cut_keep(cut, cx)
        translate([0, 0, Ho + (exploded ? explode_lid : 0)]) lid_asm_c(c);
    for (i = [0 : len(c[4]) - 1])
        color(latch_colors[i % 4]) cut_keep(cut, cx)
            latch_posed(c[4][i], Wo, zh,
                        insert = exploded, pull = exploded ? explode_latch : 0);
}

// ---------------------------------------------------------------------
// Spec 7 interference checks; touching faces backed off by chk_eps

module latches_all(c, insert, pull, side = 0, nubs = true) {
    for (st = c[4]) if (side == 0 || st[1] == side)
        latch_posed(st, c_Wo(c), c_Ho(c) - hole_drop, insert, pull, nubs);
}

module lid_seated(c, off = [0, 0, 0]) {
    translate([0, 0, c_Ho(c)] + off) lid_asm_c(c);
}

module interference(c, which = "all") {
    if (which == "all" || which == "lid_box")
        intersection() { box_c(c); lid_seated(c, [0, 0, chk_eps]); }
    if (which == "all" || which == "locked")
        intersection() {
            latches_all(c, false, chk_eps);
            union() { box_c(c); lid_seated(c); }
        }
    if (which == "all" || which == "insert")
        intersection() {
            latches_all(c, true, insert_pull);
            union() { box_c(c); lid_seated(c); }
        }
    if (which == "all" || which == "insert_seated")
        intersection() {
            latches_all(c, true, chk_eps, nubs = false);
            lid_seated(c);
        }
    if (which == "all" || which == "lid_float")
        for (off = [[c_slide, 0, 0], [-c_slide, 0, 0],
                    [0, c_slide, 0], [0, -c_slide, 0]])
            intersection() {
                latches_all(c, false, chk_eps);
                lid_seated(c, off);
            }
    if (which == "all" || which == "hook_worst")
        for (s = [-1, 1])   // side -1: cavity is +y, side +1: cavity is -y
            intersection() {
                latches_all(c, false, axial_play, side = s);
                lid_seated(c, [0, -s * c_slide, 0]);
            }
    // play measurement helpers
    if (which == "latch_box" || which == "latch_both")
        intersection() {
            translate(chk_latch_off) latches_all(c, false, chk_pull);
            box_c(c);
        }
    if (which == "latch_lid" || which == "latch_both")
        intersection() {
            translate(chk_latch_off) latches_all(c, false, chk_pull);
            lid_seated(c, chk_lid_off);
        }
}

// ---------------------------------------------------------------------
// Latch plate (spec 8): 20 latches, 4 x 5
module latch_plate() {
    for (i = [0 : plate_cols - 1], j = [0 : plate_rows - 1])
        translate([(i - (plate_cols - 1)/2) * plate_pitch[0],
                   (j - (plate_rows - 1)/2) * plate_pitch[1]
                       - (y_grip_b + y_tip)/2,
                   0])
            latch();
}

// ---------------------------------------------------------------------
// Coupon A (spec 8.1), rev 3 geometry; not exported by default.
// The rev 2 d-offset key variants are gone: three K1 keys (1 notch each).
module test_coupon() {
    c = cfg("coupon");
    L = c[0]; W = c[1]; Lo = c_Lo(c); Wo = c_Wo(c);
    lat_len = y_tip - y_grip_b;
    box_c(c);
    translate([0, Wo/2 + cp_gap + Wo/2, 0])
        lid_print(L, W, c[3], cp_slides[1], leg_h, c[5], [[0, 2]], false);
    xB = Lo + cp_gap;
    translate([xB, 0, 0])
        lid_print(L, W, c[3], cp_slides[0], cp_gauge_leg_h, [], [[0, 1]], false);
    translate([xB, Wo/2 + cp_gap + Wo/2, 0])
        lid_print(L, W, c[3], cp_slides[2], cp_gauge_leg_h, [], [[0, 3]], false);
    xC = xB + Lo/2 + cp_gap + grip_hw;
    y_start = -Wo/2 - ring_h;
    for (i = [0 : 2])
        translate([xC, y_start - y_grip_b + i * (lat_len + cp_gap), 0])
            latch(notch_r, 1);
}

// Coupon B (spec 8.2): one mini lid (leg A window 3.45, leg B window 3.25,
// dots 1 / 2 next to the leg), keys K1 (1 notch) and K2 (2 notches).
// Leg A is the -y leg in assembled coordinates (+y in print orientation).
module test_coupon_b() {
    c = cfg("coupon");
    L = c[0]; W = c[1]; Lo = c_Lo(c); Wo = c_Wo(c);
    lat_len = y_tip - y_grip_b;
    yd = W/2 - c_slide - leg_t - dot_leg_gap - dot_d/2;   // dot row offset
    lid_print(L, W, c[3], c_slide, leg_h,
              [[0, -1, notch_r], [0, 1, k2_notch_r]],
              [[-yd, 1], [yd, 2]], false);
    xK = Lo/2 + cp_gap + grip_hw;
    y0 = -(2*lat_len + cp_gap)/2 - y_grip_b;
    translate([xK, y0, 0]) latch(notch_r, 1);
    translate([xK, y0 + lat_len + cp_gap, 0]) latch(k2_notch_r, 2);
}

// ---------------------------------------------------------------------
// 2D verification helpers (spec 7), station (u, v) coordinates

// insert pose (grip horizontal): projection along the pin axis
module insert_proj() { projection() rotate([-90, 0, 0]) translate([0, 0, -key_t/2]) children(); }
// locked pose (grip vertical): projection along the pin axis
module locked_proj() {
    projection() rotate([-90, 0, 0]) rotate([0, 90, 0])
        translate([0, 0, -key_t/2]) children();
}
module upper_half() { intersection() { children(); translate([-50, 0]) square(100); } }
module lower_half() { intersection() { children(); translate([-50, -100]) square(100); } }

// ---------------------------------------------------------------------
// XL treasure chest (design/chest-spec.md). Uses everything above; its
// parts are listed in chest.scad and dispatched below.
include <chest.scad>

// ---------------------------------------------------------------------
// Part selector

if (is_chest_part(part)) chest_part(part);
else if (part == "box") box_c(cfg(size));
else if (part == "lid") {
    c = cfg(size);
    lid_print(c[0], c[1], c[3], c_slide, leg_h, c[5], [], c[7]);
}
else if (part == "latch") latch();
else if (part == "latch_plate") latch_plate();
else if (part == "test_coupon") test_coupon();
else if (part == "test_coupon_b") test_coupon_b();
else if (part == "assembly") assembly(cfg(size));
else if (part == "exploded") assembly(cfg(size), exploded = true);
else if (part == "section") assembly(cfg(size), cut = true);
else if (part == "interference") interference(cfg(size), check);
else if (part == "check_pullout_wall")
    difference() { insert_proj() latch_front(); wall_keyhole_2d(); }
else if (part == "check_pullout_window")
    difference() {
        insert_proj() latch_front();
        translate([check_du, 0]) leg_window_2d(check_wnr);
    }
else if (part == "check_pullout_shape") insert_proj() latch_front();
else if (part == "check_rotation_wall")
    difference() { circle(r = shaft_r, $fn = 720); wall_keyhole_2d(); }
else if (part == "check_rotation_window")
    difference() {
        translate([check_du, 0]) circle(r = notch_r, $fn = 720);
        window_round_2d(check_wnr);
    }
else if (part == "check_retention_up")
    upper_half() difference() { locked_proj() latch_root(); wall_keyhole_2d(); }
else if (part == "check_retention_down")
    lower_half() difference() { locked_proj() latch_root(); wall_keyhole_2d(); }
else if (part == "check_lip_up")
    upper_half() difference() { locked_proj() latch_lip(); leg_window_2d(check_wnr); }
else if (part == "check_lip_down")
    lower_half() difference() { locked_proj() latch_lip(); leg_window_2d(check_wnr); }
else if (part == "station_detail") {
    c = cfg(size); st = c[4][0]; Wo = c_Wo(c); zh = c_Ho(c) - hole_drop;
    intersection() {
        box_c(c);
        translate([st[0] - 14, -Wo/2 - 5, zh - 14]) cube([28, 10, 28]);
    }
}
else if (part == "leg_window_detail") {
    // lid in print orientation; window on the +y leg, seen from -y (inside)
    c = cfg(size); xs = c[5][0][0];
    intersection() {
        lid_print(c[0], c[1], c[3], c_slide, leg_h, c[5], [], c[7]);
        translate([xs - 9, 0, -1]) cube([18, c_Wo(c)/2 + 1, leg_h + lid_t + 2]);
    }
}
else echo(str("Unknown part: ", part));
