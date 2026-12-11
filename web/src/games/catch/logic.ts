// Day 14 pure logic (design/puzzles/days12-15.md).

export type ItemKind = 'flake' | 'golden' | 'coal';

export const POINTS: Record<ItemKind, number> = { flake: 1, golden: 3, coal: -2 };

/** New count after catching an item; never below 0. */
export function applyCatch(count: number, kind: ItemKind): number {
  return Math.max(0, count + POINTS[kind]);
}

export function targetFor(easy: boolean, cfg: { target: number; easyTarget: number }): number {
  return easy ? cfg.easyTarget : cfg.target;
}

export function roundResult(count: number, target: number, bonusAt: number): { won: boolean; bonus: boolean } {
  const won = count >= target;
  return { won, bonus: won && count >= bonusAt };
}

/** Fall-speed factor after `missedRounds` lost rounds: 8 % slower each, never below 70 %. */
export function slowFactor(missedRounds: number): number {
  return Math.max(0.7, 1 - 0.08 * missedRounds);
}
