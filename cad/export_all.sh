#!/usr/bin/env bash
# Export all STLs to cad/stl/ and preview PNGs to cad/previews/.
# Runs in Git Bash.  OpenSCAD binary: $OPENSCAD, else `openscad` on PATH,
# else the portable build under .tools/.
# Exits non-zero if any OpenSCAD run fails or prints a WARNING/ERROR.
set -u

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCAD="$HERE/advent_box.scad"
STL_DIR="$HERE/stl"
PNG_DIR="$HERE/previews"

if [ -n "${OPENSCAD:-}" ]; then
    OS="$OPENSCAD"
elif command -v openscad >/dev/null 2>&1; then
    OS="openscad"
else
    OS="$HERE/../.tools/openscad/OpenSCAD-2026.12.08-x86-64/openscad.com"
fi

mkdir -p "$STL_DIR" "$PNG_DIR"
FAIL=0
IMG="--imgsize=1400,1000"

# run <output> <part> <size> [extra openscad args...]
run() {
    local out="$1" part="$2" size="$3"; shift 3
    local log
    log="$("$OS" --backend=manifold -o "$out" \
        -D "part=\"$part\"" -D "size=\"$size\"" "$@" "$SCAD" 2>&1)"
    local rc=$?
    if [ $rc -ne 0 ] || echo "$log" | grep -qiE "WARNING:|ERROR:|not a valid 2-manifold|object is empty"; then
        echo "FAIL  $(basename "$out")  (rc=$rc)"
        echo "$log" | grep -iE "WARNING:|ERROR:|2-manifold|empty" | sed 's/^/      /'
        FAIL=1
    else
        echo "ok    $(basename "$out")"
    fi
}

# png <name> <part> <size> <rot_x,rot_y,rot_z> <ortho|perspective> [extra args]
# Camera direction is fixed by the rotation; --viewall/--autocenter fit it.
png() {
    local name="$1" part="$2" size="$3" rot="$4" proj="$5"; shift 5
    run "$PNG_DIR/$name.png" "$part" "$size" --render $IMG --viewall --autocenter \
        --camera="0,0,0,$rot,200" --projection="$proj" --colorscheme=Tomorrow "$@"
}

# stl <name> <part> <size>   (binary STL)
stl() { run "$STL_DIR/$1.stl" "$2" "$3" --export-format binstl; }

echo "== STL"
# coupon A (already printed) only on request: EXPORT_COUPON_A=1 ./export_all.sh
if [ "${EXPORT_COUPON_A:-0}" = "1" ]; then stl test_coupon test_coupon S; fi
# coupon B (printed) only on request:          EXPORT_COUPON_B=1 ./export_all.sh
if [ "${EXPORT_COUPON_B:-0}" = "1" ]; then stl test_coupon_b test_coupon_b S; fi
stl latch       latch       S
stl latch_plate latch_plate S
for s in S M L LONG; do
    stl "box_$s" box "$s"
    stl "lid_$s" lid "$s"
done
# plain XL box / lid (replaced by the chest) only on request: EXPORT_XL=1
if [ "${EXPORT_XL:-0}" = "1" ]; then stl box_XL box XL; stl lid_XL lid XL; fi
# XL treasure chest (design/chest-spec.md); size is ignored by chest parts
stl chest_box    chest_box    S
stl chest_lid    chest_lid    S
stl hinge_coupon hinge_coupon S

echo "== previews"
# viewed along the legs so both dot rows and the key notches are visible
png coupon_b_plate   test_coupon_b  S  40,0,270  perspective
png latch_iso        latch          S  50,0,150  perspective
png latch_profile    latch          S  0,0,0     ortho
png station_face     station_detail S  90,0,0    ortho
# section: a 1.5 mm slab behind the cut plane so the gaps read as background
png section_S        section        S  90,0,90   ortho -D 'section_depth=1.5'
# hook close-up: -Y station of size S, centre (x, y, z) = (11.7, -19.6, 18.5)
# x = (50 + 2*1.2)/2 - 14.5, y = -(40 + 2*1.2)/2 + 1.6, z = 30 + 1 - 12.5
# (update if the spec changes)
run "$PNG_DIR/hook_section.png" section S --render $IMG \
    --camera=11.7,-19.6,18.5,90,0,90,40 --projection=ortho --colorscheme=Tomorrow \
    -D 'section_depth=1.5'
png assembly_S       assembly       S  62,0,330  perspective
png exploded_S       exploded       S  62,0,330  perspective
png lid_S_underside  lid            S  50,0,20   perspective
png lid_S_top        lid            S  145,0,20  perspective
# one leg window seen from inside the lid, lid in print orientation (legs up)
png leg_window       leg_window_detail S 90,0,0  ortho
png assembly_LONG    assembly       LONG 62,0,330 perspective

# XL treasure chest. Front = -y (latches), back = +y (hinges).
png chest_closed     chest_assembly S  62,0,330  perspective
# from high in front: the open lid's inside and its front leg (which lies
# almost flat at the stop angle) with both windows
png chest_open       chest_open     S  35,0,330  perspective
png chest_back       chest_assembly S  62,0,150  perspective
# cut at x = strap_x, 12 mm slab behind it so the hinge lug shows
png chest_section    chest_section  S  90,0,90   ortho -D 'section_depth=12'
# hinge close-up, side view: centre (x, y, z) = (42, 58, 45), i.e.
# x = strap_x, y ~ back wall face + 1.8, z ~ hinge axis (61 - 18) + 2
# (update if the spec changes). Slab 12 deep: the lug and its stop shelf
# behind the cut through the knuckle.
run "$PNG_DIR/chest_hinge_detail.png" chest_section S --render $IMG \
    --camera=42,58,45,90,0,90,100 --projection=ortho --colorscheme=Tomorrow \
    -D 'section_depth=12'
run "$PNG_DIR/chest_hinge_open.png" chest_section S --render $IMG \
    --camera=42,58,45,90,0,90,100 --projection=ortho --colorscheme=Tomorrow \
    -D 'section_depth=12' -D 'section_angle=lid_open_angle'
png chest_lid_print  chest_lid      S  50,0,20   perspective
png chest_box_print  chest_box      S  55,0,330  perspective
# lid in use orientation from below: front leg + windows, end ribs stopping
# short of the back, skirt thickening (its chamfer), arms
png chest_lid_underside chest_lid_use S 130,0,240 perspective
png hinge_coupon     hinge_coupon   S  50,0,150  perspective

if [ $FAIL -ne 0 ]; then
    echo "Some exports FAILED (see above)."
    exit 1
fi
echo "All exports OK."
