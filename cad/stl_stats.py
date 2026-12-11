#!/usr/bin/env python3
"""Volume, PLA mass and bounding box of STL files (ASCII or binary).

Standard library only.  Usage:
    python stl_stats.py file1.stl [file2.stl ...]
    python stl_stats.py cad/stl            (all *.stl in a directory)

Volume is the signed sum of tetrahedra (origin, triangle), so it is exact for
a closed, consistently oriented mesh.  Mass assumes PLA at 1.24 g/cm^3 and a
100 % solid part (slicer infill will make real parts lighter).
"""
import os
import struct
import sys

PLA_DENSITY = 1.24  # g/cm^3


def read_triangles(path):
    with open(path, "rb") as f:
        data = f.read()
    # Binary STL: 80-byte header, uint32 count, 50 bytes per triangle.
    if len(data) >= 84:
        n = struct.unpack_from("<I", data, 80)[0]
        if 84 + 50 * n == len(data):
            tris = []
            off = 84
            for _ in range(n):
                v = struct.unpack_from("<12f", data, off)
                tris.append((v[3:6], v[6:9], v[9:12]))
                off += 50
            return tris
    # ASCII STL
    text = data.decode("ascii", errors="replace")
    verts = []
    for line in text.splitlines():
        parts = line.split()
        if len(parts) == 4 and parts[0] == "vertex":
            verts.append(tuple(float(p) for p in parts[1:]))
    if len(verts) % 3:
        raise ValueError("%s: vertex count not a multiple of 3" % path)
    return [tuple(verts[i:i + 3]) for i in range(0, len(verts), 3)]


def stats(path):
    tris = read_triangles(path)
    vol6 = 0.0
    lo = [float("inf")] * 3
    hi = [float("-inf")] * 3
    for a, b, c in tris:
        vol6 += (a[0] * (b[1] * c[2] - b[2] * c[1])
                 - a[1] * (b[0] * c[2] - b[2] * c[0])
                 + a[2] * (b[0] * c[1] - b[1] * c[0]))
        for p in (a, b, c):
            for k in range(3):
                if p[k] < lo[k]:
                    lo[k] = p[k]
                if p[k] > hi[k]:
                    hi[k] = p[k]
    vol_mm3 = vol6 / 6.0
    if not tris:
        lo = hi = [0.0, 0.0, 0.0]
    return {
        "name": os.path.basename(path),
        "tris": len(tris),
        "vol_mm3": vol_mm3,
        "grams": vol_mm3 / 1000.0 * PLA_DENSITY,
        "size": [hi[k] - lo[k] for k in range(3)],
        "min": lo,
    }


def main(argv):
    files = []
    for arg in argv or ["."]:
        if os.path.isdir(arg):
            files += sorted(os.path.join(arg, f) for f in os.listdir(arg)
                            if f.lower().endswith(".stl"))
        else:
            files.append(arg)
    if not files:
        print("no STL files given")
        return 1
    rows = [stats(f) for f in files]
    w = max(len(r["name"]) for r in rows + [{"name": "file"}])
    print("%-*s %8s %11s %9s   %s" % (w, "file", "tris", "vol [mm3]",
                                       "PLA [g]", "bbox X x Y x Z [mm]"))
    print("-" * (w + 62))
    tot_v = tot_g = 0.0
    for r in rows:
        print("%-*s %8d %11.1f %9.2f   %7.2f x %7.2f x %6.2f" % (
            w, r["name"], r["tris"], r["vol_mm3"], r["grams"], *r["size"]))
        tot_v += r["vol_mm3"]
        tot_g += r["grams"]
    print("-" * (w + 62))
    print("%-*s %8s %11.1f %9.2f" % (w, "total", "", tot_v, tot_g))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
