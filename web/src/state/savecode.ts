import type { EntryState } from './store';

// Save code (engine spec 4, version 2 in section 11.2): 120 bits -> 24 Crockford Base32 characters.
// 4 version | 5 progress | 20 x (2 hints + 2 wrong) | 15 bonus flags (days only) | 16 CRC.

export const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const N = 20; // entries
const CHAPTERS = 5; // chapters never have a bonus, so only the 15 days carry a flag
const VERSION = 2;

export interface SaveData {
  progress: number;
  entries: EntryState[]; // exactly 20, in entry order
}

export type DecodeError = 'length' | 'char' | 'checksum' | 'version' | 'old';
export type DecodeResult = { ok: true; save: SaveData } | { ok: false; error: DecodeError };

export function crc16(bytes: number[]): number {
  let crc = 0xffff;
  for (const b of bytes) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

function pushBits(bits: number[], value: number, n: number) {
  for (let i = n - 1; i >= 0; i--) bits.push((value >> i) & 1);
}

function readBits(bits: number[], pos: number, n: number): number {
  let v = 0;
  for (let i = 0; i < n; i++) v = (v << 1) | bits[pos + i];
  return v;
}

function bitsToBytes(bits: number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < bits.length; i += 8) out.push(readBits(bits, i, 8));
  return out;
}

export function encodeSave(save: SaveData): string {
  const bits: number[] = [];
  pushBits(bits, VERSION, 4);
  pushBits(bits, save.progress, 5);
  for (let i = 0; i < N; i++) {
    pushBits(bits, save.entries[i].hints, 2);
    pushBits(bits, save.entries[i].wrong, 2);
  }
  for (let i = CHAPTERS; i < N; i++) bits.push(save.entries[i].bonus ? 1 : 0);
  pushBits(bits, crc16(bitsToBytes(bits)), 16); // over the first 104 bits = 13 bytes
  let s = '';
  for (let i = 0; i < bits.length; i += 5) s += ALPHABET[readBits(bits, i, 5)];
  return s;
}

export function formatCode(code: string): string {
  return code.match(/.{1,4}/g)?.join('-') ?? code;
}

/** Upper-case, drop spaces and dashes, map O->0 and I/L->1. */
export function normaliseSaveInput(input: string): string {
  return input
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
}

export function decodeSave(input: string): DecodeResult {
  const s = normaliseSaveInput(input);
  if (s.length !== 24) return { ok: false, error: 'length' };
  const bits: number[] = [];
  for (const ch of s) {
    const v = ALPHABET.indexOf(ch);
    if (v < 0) return { ok: false, error: 'char' };
    pushBits(bits, v, 5);
  }
  const crc = readBits(bits, 104, 16);
  if (crc !== crc16(bitsToBytes(bits.slice(0, 104)))) return { ok: false, error: 'checksum' };
  const version = readBits(bits, 0, 4);
  if (version < VERSION) return { ok: false, error: 'old' };
  if (version !== VERSION) return { ok: false, error: 'version' };
  const progress = readBits(bits, 4, 5);
  if (progress > N) return { ok: false, error: 'checksum' };
  const entries: EntryState[] = [];
  for (let i = 0; i < N; i++) {
    const v = readBits(bits, 9 + i * 4, 4);
    const bonusBit = 9 + N * 4 + (i - CHAPTERS);
    entries.push({ hints: (v >> 2) as EntryState['hints'], wrong: (v & 3) as EntryState['wrong'], bonus: i >= CHAPTERS && bits[bonusBit] === 1 });
  }
  return { ok: true, save: { progress, entries } };
}

export const decodeMessages: Record<DecodeError, string> = {
  length: 'A save code has 24 characters. That one has a different number.',
  char: "There's a character in there that can't be in a save code.",
  checksum: 'One of those characters is off. Check it against the original?',
  version: 'That code is from a newer version of the calendar.',
  old: 'That code is from an older version of the game. Ask {me} for help.', // {me} is filled in by the UI
};
