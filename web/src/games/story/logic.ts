import type { PipPose } from '../../art/pip';

// Day 16 pure logic: the branching script (design/puzzles/days16-19.md).

export interface Choice { label: string; chaos: number; to: string }
export interface Scene {
  pose: PipPose;
  lines: string[];
  choices?: Choice[];
  next?: string;
  dim?: boolean; // the blackout
  candle?: boolean; // the last scene: one candle still burning
}
export interface StoryConfig {
  start: string;
  scenes: Record<string, Scene>;
  /** closing line of the candle scene, keyed by the first choice's outcome scene */
  closing: Record<string, string>;
  ratings: { max: number; text: string }[];
  maxChaos: number;
}

/** Every path from the start: the scenes visited and the chaos collected. */
export function allPaths(cfg: StoryConfig): { scenes: string[]; chaos: number }[] {
  const out: { scenes: string[]; chaos: number }[] = [];
  const walk = (id: string, path: string[], chaos: number) => {
    const s = cfg.scenes[id];
    if (!s || path.includes(id) || path.length > 50) {
      out.push({ scenes: [...path, id], chaos });
      return;
    }
    const p = [...path, id];
    if (s.choices?.length) for (const c of s.choices) walk(c.to, p, chaos + c.chaos);
    else if (s.next) walk(s.next, p, chaos);
    else out.push({ scenes: p, chaos });
  };
  walk(cfg.start, [], 0);
  return out;
}

export function referencedScenes(cfg: StoryConfig): string[] {
  const ids = new Set<string>([cfg.start]);
  for (const s of Object.values(cfg.scenes)) {
    if (s.next) ids.add(s.next);
    for (const c of s.choices ?? []) ids.add(c.to);
  }
  for (const k of Object.keys(cfg.closing)) ids.add(k);
  return [...ids];
}

export function ratingFor(cfg: StoryConfig, chaos: number): string {
  return (cfg.ratings.find((r) => chaos <= r.max) ?? cfg.ratings[cfg.ratings.length - 1]).text;
}
