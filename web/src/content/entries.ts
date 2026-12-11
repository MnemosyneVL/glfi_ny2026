import type { Entry } from '../games/types';
import a1 from './adventure/ch1';
import a2 from './adventure/ch2';
import a3 from './adventure/ch3';
import a4 from './adventure/ch4';
import a5 from './adventure/ch5';
import d11 from './days/day11';
import d12 from './days/day12';
import d13 from './days/day13';
import d14 from './days/day14';
import d15 from './days/day15';
import d16 from './days/day16';
import d17 from './days/day17';
import d18 from './days/day18';
import d19 from './days/day19';
import d20 from './days/day20';
import d21 from './days/day21';
import d22 from './days/day22';
import d23 from './days/day23';
import d24 from './days/day24';
import d25 from './days/day25';

// The 20 entries, always in this order (engine spec 2 and 11).
export const entries: Entry[] = [a1, a2, a3, a4, a5, d11, d12, d13, d14, d15, d16, d17, d18, d19, d20, d21, d22, d23, d24, d25];

export const ENTRY_COUNT = entries.length;

export function entryIndex(id: string): number {
  return entries.findIndex((e) => e.id === id);
}

/** Entries with a physical box: A5 and all days. */
export function hasBox(e: Entry): boolean {
  return !!e.code;
}

export function entryRoute(e: Entry): string {
  return e.kind === 'chapter' ? `#/adventure/${e.number}` : `#/day/${e.number}`;
}
