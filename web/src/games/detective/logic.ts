// Day 12 pure logic (design/puzzles/days12-15.md).

export interface Clue { id: string; title: string; icon: string; text: string }
export interface Suspect { id: string; name: string; job: string; questions: { q: string; a: string }[] }
export interface DetectiveConfig {
  clues: Clue[];
  suspects: Suspect[];
  culprit: string;
  wrongReplies: Record<string, string>;
  confession: string;
  caseNotes: string;
  tooEarly: string;
}

/** Pip's "Already?" applies until two clues are read and all three elves were questioned. */
export function lookedAroundEnough(cfg: DetectiveConfig, cluesSeen: Set<string>, spokenTo: Set<string>): boolean {
  return cluesSeen.size >= 2 && cfg.suspects.every((s) => spokenTo.has(s.id));
}

export type Accusation = { correct: true; reply: string } | { correct: false; reply: string };

export function accuse(cfg: DetectiveConfig, suspectId: string): Accusation {
  if (suspectId === cfg.culprit) return { correct: true, reply: cfg.confession };
  return { correct: false, reply: cfg.wrongReplies[suspectId] ?? 'Try again!' };
}
