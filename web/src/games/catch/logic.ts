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

/**
 * Swept catch test (days12-15 revision 2): the item's centre moved from prevY to y this
 * frame; it is caught if it is inside the mug's mouth horizontally and that segment
 * crosses the band from 14 px above the rim to 22 px below it.
 */
export function sweptCatch(prevY: number, y: number, x: number, mouthX: number, mouthWidth: number, rimY: number): boolean {
  if (Math.abs(x - mouthX) > mouthWidth / 2) return false;
  const top = rimY - 14, bottom = rimY + 22;
  return Math.max(prevY, y) >= top && Math.min(prevY, y) <= bottom;
}

/** Fall-speed factor after `missedRounds` lost rounds: 8 % slower each, never below 70 %. */
export function slowFactor(missedRounds: number): number {
  return Math.max(0.7, 1 - 0.08 * missedRounds);
}
