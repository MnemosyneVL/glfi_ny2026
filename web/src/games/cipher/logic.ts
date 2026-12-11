// Day 17 pure logic: the letter-shift code (design/puzzles/days16-19.md).

const A = 'A'.charCodeAt(0);

/** Move every letter forward by `shift` (Z wraps to A); anything else stays. */
export function encode(text: string, shift: number): string {
  return text.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - A + shift) % 26 + 26) % 26 + A));
}

/** The wheel at setting k moves every letter back by k. */
export function decode(text: string, k: number): string {
  return encode(text, -k);
}

export const NUMBER_WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN',
  'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN', 'TWENTY',
  'TWENTYONE', 'TWENTYTWO', 'TWENTYTHREE', 'TWENTYFOUR', 'TWENTYFIVE'];
