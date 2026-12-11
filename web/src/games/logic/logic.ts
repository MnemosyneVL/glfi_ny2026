// Day 20 pure logic (design/puzzles/days20-24.md).

export interface Assignment { colour?: string; gift?: string }
export interface LogicConfig {
  elves: { id: string; name: string }[];
  colours: string[];
  gifts: { id: string; label: string }[];
  clues: string[];
  extraClue: string;
  solution: Record<string, { colour: string; gift: string }>;
}

export type CheckResult =
  | { kind: 'unset' }
  | { kind: 'duplicate' }
  | { kind: 'wrong'; right: number; wrongElves: string[] }
  | { kind: 'right' };

export function checkAnswer(cfg: LogicConfig, a: Record<string, Assignment>): CheckResult {
  const ids = cfg.elves.map((e) => e.id);
  if (ids.some((id) => !a[id]?.colour || !a[id]?.gift)) return { kind: 'unset' };
  const colours = new Set(ids.map((id) => a[id].colour));
  const gifts = new Set(ids.map((id) => a[id].gift));
  if (colours.size !== ids.length || gifts.size !== ids.length) return { kind: 'duplicate' };
  const wrongElves = ids.filter((id) => a[id].colour !== cfg.solution[id].colour || a[id].gift !== cfg.solution[id].gift);
  return wrongElves.length ? { kind: 'wrong', right: ids.length - wrongElves.length, wrongElves } : { kind: 'right' };
}
