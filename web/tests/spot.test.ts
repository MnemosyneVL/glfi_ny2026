import { describe, expect, it } from 'vitest';
import { buildScene, DIFFERENCES, hitTest, hitZone, SCENE_W, zonesOverlap } from '../src/games/spot/scene';

const scale = 343 / SCENE_W;

describe('Day 18 spot the difference', () => {
  it('has six zones, none overlapping another', () => {
    expect(DIFFERENCES).toHaveLength(6);
    const zones = DIFFERENCES.map((d) => hitZone(d, scale));
    for (let i = 0; i < zones.length; i++)
      for (let j = i + 1; j < zones.length; j++)
        expect(zonesOverlap(zones[i], zones[j]), `${DIFFERENCES[i].id} / ${DIFFERENCES[j].id}`).toBe(false);
  });
  it('every zone is at least 48 px each way at the 343 px layout', () => {
    for (const d of DIFFERENCES) {
      const z = hitZone(d, scale);
      expect(z.w).toBeGreaterThanOrEqual(48);
      expect(z.h).toBeGreaterThanOrEqual(48);
    }
  });
  it('each difference really changes pixels inside its box, and nothing changes outside the boxes', () => {
    const a = buildScene('top').rows, b = buildScene('bottom').rows;
    const inBox = (x: number, y: number) => DIFFERENCES.some((d) => x >= d.box[0] && x <= d.box[2] && y >= d.box[1] && y <= d.box[3]);
    for (const d of DIFFERENCES) {
      let changed = 0;
      for (let y = d.box[1]; y <= d.box[3]; y++) for (let x = d.box[0]; x <= d.box[2]; x++) if (a[y][x] !== b[y][x]) changed++;
      expect(changed, d.id).toBeGreaterThan(0);
    }
    for (let y = 0; y < a.length; y++) for (let x = 0; x < a[y].length; x++) if (a[y][x] !== b[y][x]) expect(inBox(x, y), `${x},${y}`).toBe(true);
  });
  it('tapping a found zone again does nothing', () => {
    const d = DIFFERENCES[0];
    const z = hitZone(d, scale);
    const cx = z.x + z.w / 2, cy = z.y + z.h / 2;
    const found = new Set<string>();
    expect(hitTest(cx, cy, scale, found)?.id).toBe(d.id);
    found.add(d.id);
    expect(hitTest(cx, cy, scale, found)).toBeNull();
  });
});
