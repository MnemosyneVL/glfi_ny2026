import { mulberry32 } from '../jigsaw/cut';

// Day 13 pure logic (design/puzzles/days12-15.md).

export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3; // index into options
  comment?: string; // Pip's line after the right answer
}

/** Seeded display order of the four options; `right` is where the answer ends up. */
export function shuffledOptions(answer: number, count: number, seed: number): { order: number[]; right: number } {
  const rnd = mulberry32(seed);
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { order, right: order.indexOf(answer) };
}

/** The wrong option (original index) that stays visible in easy mode. */
export function easyKeep(answer: number, count: number, seed: number): number {
  const wrong = Array.from({ length: count }, (_, i) => i).filter((i) => i !== answer);
  return wrong[Math.floor(mulberry32(seed * 7 + 3)() * wrong.length)];
}

/** What each letter tile shows: its letter once lit, a blank "?" before (days12-15 revision 2). */
export function tileTexts(word: string, lit: number): string[] {
  return [...word].map((ch, i) => (i < lit ? ch : '?'));
}

/** How many letters of the word are lit after `done` questions (2, 4, 6, 8 -> 1, 2, 3, 4). */
export function litLetters(done: number, questions: number, letters: number): number {
  return Math.floor((done * letters) / questions);
}
