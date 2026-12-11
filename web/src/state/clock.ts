import { gmSession } from './session';

// "Today" as an ISO date in the device's local time, or the GM override.

export function realToday(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function today(): string {
  return gmSession.dateOverride ?? realToday();
}

/** True if `iso` is still in the future. ISO strings compare correctly as text. */
export function isBefore(todayIso: string, iso: string): boolean {
  return todayIso < iso;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-12-17' -> 'Dec 17' */
export function shortDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}
