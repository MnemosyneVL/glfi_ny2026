// Day 24 pure logic (design/puzzles/days20-24.md).

/** Is card `index` (its true position in the timeline) the next one, after `placed` cards? */
export function isNext(placed: number, index: number): boolean {
  return index === placed;
}

/** A display order for n cards that is never already in order. */
export function shuffleOrder(n: number, rnd: () => number): number[] {
  for (;;) {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.some((v, i) => v !== i)) return a;
  }
}
