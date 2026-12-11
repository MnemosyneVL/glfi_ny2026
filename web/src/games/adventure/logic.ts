// Pure logic for the adventure games (testable without a DOM).

/** Answers are compared upper-cased with everything except A–Z and 0–9 removed. */
export function normaliseAnswer(s: string): string {
  return s.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export interface NoteChar {
  ch: string;
  secret: boolean;
}

/** Parse note lines where secret letters are marked [X]. */
export function parseNoteLine(line: string): NoteChar[] {
  const out: NoteChar[] = [];
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '[' && line[i + 2] === ']') {
      out.push({ ch: line[i + 1], secret: true });
      i += 2;
    } else out.push({ ch: line[i], secret: false });
  }
  return out;
}

/** The word spelled by the bracketed letters, in reading order. */
export function hiddenWord(lines: string[]): string {
  return lines
    .flatMap(parseNoteLine)
    .filter((c) => c.secret)
    .map((c) => c.ch)
    .join('');
}

/** Polly: answer number n (1-based) is true when n is odd, a lie when even. */
export function pollyTells(n: number): boolean {
  return n % 2 === 1;
}

export function pollyAnswer(n: number, truth: boolean): boolean {
  return pollyTells(n) ? truth : !truth;
}

const DIRS = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];

/**
 * Compass reading from a dug tile toward the chest, in eight directions.
 * Columns and rows count from 1 at the top left; up the screen is North.
 * Returns the index 0..7 (0 = North, clockwise) and its name.
 */
export function compassDirection(from: [number, number], to: [number, number]): { index: number; name: string } {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const angle = Math.atan2(dx, -dy); // 0 = up, clockwise positive
  const index = (Math.round(angle / (Math.PI / 4)) + 8) % 8;
  return { index, name: DIRS[index] };
}
