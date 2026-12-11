import type { Sprite } from '../../art/sprite';

// Day 18: "Pip's cocoa stand at the ice rink", 96 x 60 pixels, drawn from one
// description. `variant` 'bottom' applies the six differences, so the two
// pictures cannot drift apart; the hit zones come from the same data.

export const SCENE_W = 96;
export const SCENE_H = 60;

export type Variant = 'top' | 'bottom';

export interface Difference {
  id: string;
  label: string;
  box: [number, number, number, number]; // x0, y0, x1, y1 in scene pixels, inclusive
}

/** The six differences, in the order of the spec's table. */
export const DIFFERENCES: Difference[] = [
  { id: 'awning', label: 'the middle awning stripe', box: [44, 13, 50, 18] },
  { id: 'mug', label: 'the third mug', box: [59, 22, 63, 28] },
  { id: 'scarf', label: "the penguin's scarf", box: [80, 37, 88, 46] },
  { id: 'clock', label: 'the clock', box: [25, 21, 32, 29] },
  { id: 'flag', label: 'the second flag', box: [24, 4, 29, 8] },
  { id: 'lamp', label: 'the lamp', box: [1, 7, 11, 17] },
];

const PALETTE: Record<string, string> = {
  N: '#0B1026', // sky top
  o: '#131A45', // sky middle
  n: '#1B2A5E', // sky low
  '*': '#C9D3EE', // square stars
  S: '#E6EDFA', // snow
  s: '#B8C7E8', // snow shade
  I: '#9FD3F0', // ice rink
  i: '#C9ECFF',
  B: '#A0673A', // wood
  D: '#6E4226', // dark wood
  R: '#E5484D', // red stripe
  W: '#F4F6FB', // white
  U: '#4E7FD6', // blue (difference 1)
  F: '#FF9F45', // fish sign / orange
  f: '#C26A1E',
  M: '#F4F6FB', // mug
  m: '#8B5A2B', // cocoa
  t: '#C9D3EE', // steam
  C: '#F3E3B5', // clock face
  c: '#5B3A1E', // clock hands
  G: '#3FA65A', // flags / scarf green
  Y: '#F2C14E', // flag / lamp
  P: '#B05CC8', // flag purple
  L: '#3A4570', // lamp post
  l: '#FFE9A8', // lamp light
  g: '#2F3D70', // lamp glow (on sky)
  K: '#1B2140', // penguin body
  O: '#FF9F45', // beak, feet, orange scarf
  E: '#FFFFFF', // eye
  e: '#0B1026', // pupil
  H: '#9AA3C7', // skates blade / hook
  h: '#5A3A2A', // skate boot
};

export function buildScene(variant: Variant): Sprite {
  const g: string[][] = Array.from({ length: SCENE_H }, (_, y) =>
    Array.from({ length: SCENE_W }, (_, x) => {
      // night sky in three tones with checkerboard dithering between them
      if (y < 18) return 'N';
      if (y < 20) return (x + y) % 2 ? 'N' : 'o';
      if (y < 28) return 'o';
      if (y < 30) return (x + y) % 2 ? 'o' : 'n';
      return 'n';
    }),
  );
  const px = (x: number, y: number, c: string) => {
    if (x >= 0 && y >= 0 && x < SCENE_W && y < SCENE_H) g[y][x] = c;
  };
  const rect = (x0: number, y0: number, x1: number, y1: number, c: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const disc = (cx: number, cy: number, r: number, c: string) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) px(x, y, c);
  };
  const bottom = variant === 'bottom';

  // square dot stars (plain squares, never star-shaped)
  for (const [x, y] of [[16, 12], [35, 9], [53, 4], [70, 10], [90, 6], [80, 17], [12, 22], [66, 1], [93, 20]]) px(x, y, '*');

  // snowy ground and the ice rink
  for (let x = 0; x < SCENE_W; x++) {
    const crest = 44 + Math.round(Math.sin(x / 9) * 1.2);
    for (let y = crest; y < SCENE_H; y++) px(x, y, y === crest ? 'W' : 'S');
  }
  rect(30, 52, 95, 58, 'I');
  rect(34, 54, 48, 54, 'i');
  rect(60, 56, 80, 56, 'i');

  // ---- 6: the lamp post on the left ----
  if (!bottom) disc(6, 12, 5.5, 'g'); // glow
  rect(5, 16, 6, 46, 'L');
  rect(3, 46, 8, 47, 'L');
  rect(3, 9, 8, 10, 'L'); // lamp cap
  rect(4, 11, 7, 14, bottom ? 'D' : 'l');
  rect(4, 15, 7, 15, 'L');

  // ---- 5: string of five triangular flags across the top ----
  for (let x = 12; x <= 84; x++) px(x, 2 + Math.round(Math.sin(((x - 12) / 72) * Math.PI) * 2), 'W');
  const flags: [number, string][] = [[14, 'R'], [24, 'G'], [38, 'Y'], [55, 'P'], [72, 'U']];
  flags.forEach(([fx, col], i) => {
    if (bottom && i === 1) return; // the second from the left is missing
    const top = 3 + Math.round(Math.sin(((fx + 2 - 12) / 72) * Math.PI) * 2);
    for (let r = 0; r < 5; r++) for (let k = r; k <= 5 - r; k++) px(fx + k - 0, top + r, col);
  });

  // ---- the stand ----
  // posts
  rect(28, 13, 29, 44, 'D');
  rect(66, 13, 67, 44, 'D');
  // ---- 1: the striped awning, five stripes (x 30..64, 7 px each) ----
  const stripes = ['R', 'W', 'R', 'W', 'R'];
  stripes.forEach((col, i) => {
    const c = bottom && i === 2 ? 'U' : col;
    rect(30 + i * 7, 13, 36 + i * 7, 17, c);
    // scalloped edge
    px(31 + i * 7, 18, c); px(32 + i * 7, 18, c); px(34 + i * 7, 18, c); px(35 + i * 7, 18, c);
  });
  rect(27, 12, 68, 12, 'D');
  // counter
  rect(28, 29, 67, 30, 'D');
  rect(30, 31, 65, 44, 'B');
  for (let y = 33; y <= 43; y += 3) rect(30, y, 65, y, 'D');
  // ---- 2: three steaming mugs (the right one is gone in the bottom picture) ----
  const mugs = [41, 50, 59];
  mugs.forEach((mx, i) => {
    if (bottom && i === 2) return;
    rect(mx, 25, mx + 3, 28, 'M');
    rect(mx, 25, mx + 3, 25, 'm');
    px(mx + 4, 26, 'M'); px(mx + 4, 27, 'M');
    px(mx + 1, 23, 't'); px(mx + 2, 22, 't'); px(mx + 2, 24, 't');
  });
  // the fish-shaped sign on the front
  rect(41, 35, 52, 39, 'F');
  rect(40, 36, 40, 38, 'F');
  for (const [x, y] of [[53, 36], [53, 38], [54, 35], [54, 39], [55, 34], [55, 40], [53, 37]]) px(x, y, 'F');
  px(43, 36, 'e');
  for (let x = 46; x <= 51; x += 2) px(x, 37, 'f');

  // ---- 4: the round clock on the left post ----
  disc(28.5, 25.5, 4, 'c');
  disc(28.5, 25.5, 3.2, 'C');
  rect(28, 22, 28, 25, 'c'); // minute hand pointing up (12)
  if (!bottom) rect(29, 25, 31, 25, 'c'); // hour hand to 3
  else rect(28, 26, 28, 28, 'c'); // hour hand to 6 (straight down)

  // a pair of ice skates hanging from a hook on the right post
  rect(68, 19, 71, 19, 'H'); // hook
  px(71, 20, 'H');
  const skate = (x: number, y: number, boot: string) => {
    rect(x, y, x + 2, y + 4, boot); // ankle
    rect(x, y + 5, x + 5, y + 6, boot); // foot, toe to the right
    rect(x - 1, y + 8, x + 6, y + 8, 'H'); // blade
    px(x, y + 7, 'H'); px(x + 4, y + 7, 'H'); px(x + 7, y + 7, 'H'); // blade posts and curled toe
    px(x + 1, y, 'W'); // laces
  };
  skate(72, 22, 'D');
  skate(69, 21, 'h');

  // ---- 3: the penguin customer on the right, with a long scarf ----
  disc(84, 34, 4, 'K'); // head
  rect(80, 37, 88, 49, 'K'); // body
  rect(79, 40, 79, 47, 'K');
  rect(89, 40, 89, 47, 'K');
  rect(82, 40, 86, 49, 'W'); // belly
  rect(82, 33, 83, 34, 'E'); px(82, 34, 'e'); // eye (looking at the stand)
  rect(78, 34, 80, 35, 'O'); // beak, facing left
  rect(81, 50, 83, 50, 'O'); rect(85, 50, 87, 50, 'O'); // feet
  const scarf = bottom ? 'O' : 'G';
  rect(80, 37, 88, 38, scarf);
  rect(86, 39, 87, 45, scarf);
  px(86, 46, scarf); px(88, 46, scarf);

  return { palette: PALETTE, rows: g.map((r) => r.join('')) };
}

/** Hit zone of a difference in screen pixels: its box grown to at least `min` px each way. */
export function hitZone(d: Difference, scale: number, min = 48): { x: number; y: number; w: number; h: number } {
  const [x0, y0, x1, y1] = d.box;
  const w = Math.max((x1 - x0 + 1) * scale, min);
  const h = Math.max((y1 - y0 + 1) * scale, min);
  const cx = ((x0 + x1 + 1) / 2) * scale;
  const cy = ((y0 + y1 + 1) / 2) * scale;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

export function zonesOverlap(a: { x: number; y: number; w: number; h: number }, b: typeof a): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** Which unfound difference a tap at scene-screen coordinates hits, if any. */
export function hitTest(x: number, y: number, scale: number, found: Set<string>): Difference | null {
  for (const d of DIFFERENCES) {
    if (found.has(d.id)) continue;
    const z = hitZone(d, scale);
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return d;
  }
  return null;
}

/** The 48 x 32 mystery picture: a wrapped gift (this day's own motif). */
export function buildGift(): Sprite {
  const W = 48, H = 32;
  const g: string[][] = Array.from({ length: H }, () => Array(W).fill('.'));
  const rect = (x0: number, y0: number, x1: number, y1: number, c: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c;
  };
  rect(0, 0, 47, 31, 'N');
  rect(10, 13, 37, 30, 'R'); // box
  rect(9, 10, 38, 14, 'r'); // lid
  rect(22, 10, 25, 30, 'Y'); // ribbon vertical
  rect(10, 20, 37, 22, 'Y'); // ribbon horizontal
  rect(9, 15, 38, 15, 'd'); // lid shadow
  // bow
  for (const [x0, y0, x1, y1] of [[15, 6, 21, 9], [26, 6, 32, 9], [13, 4, 17, 7], [30, 4, 34, 7]]) rect(x0, y0, x1, y1, 'Y');
  rect(17, 7, 20, 8, 'y'); rect(27, 7, 30, 8, 'y');
  rect(22, 7, 25, 10, 'y');
  rect(11, 16, 12, 28, 'h'); // highlight
  return {
    palette: { N: '#151C3B', R: '#E5484D', r: '#F06A6E', d: '#A8323A', Y: '#F2C14E', y: '#C9973B', h: '#F06A6E' },
    rows: g.map((r) => r.join('')),
  };
}
