// Day 21: a 16 x 32 pixel candy cane (this day's own motif) whose six stripes are painted one by one.

export interface CanePixel { x: number; y: number; stripe: number } // stripe -1 = always white

export const CANE_W = 16;
export const CANE_H = 32;

export function canePixels(): CanePixel[] {
  const pts: { x: number; y: number }[] = [];
  const cx = 7, cy = 7;
  for (let y = 0; y < CANE_H; y++)
    for (let x = 0; x < CANE_W; x++) {
      const px = x + 0.5, py = y + 0.5;
      const d = Math.hypot(px - cx, py - cy);
      const hook = d >= 2.5 && d <= 6.5 && (py <= cy || px < cx - 2) && py < cy + 4;
      const shaft = px >= cx + 2.5 && px <= cx + 6.5 && py >= cy && py <= CANE_H - 1;
      if (hook || shaft) pts.push({ x, y });
    }
  // twelve diagonal bands from the bottom of the shaft to the tip of the hook; every other one is a stripe
  const ds = pts.map((p) => p.x + p.y);
  const lo = Math.min(...ds), hi = Math.max(...ds) + 1;
  return pts.map((p) => {
    const band = Math.min(11, Math.floor(((hi - (p.x + p.y)) / (hi - lo)) * 12));
    return { ...p, stripe: band % 2 === 0 ? band / 2 : -1 };
  });
}

export function stripeCount(): number {
  return new Set(canePixels().filter((p) => p.stripe >= 0).map((p) => p.stripe)).size;
}

/** SVG of the cane with the first `painted` stripes red. */
export function caneSvg(painted: number, height = 96): string {
  const scale = height / CANE_H;
  const rects = canePixels()
    .map((p) => `<rect x="${p.x}" y="${p.y}" width="1" height="1" fill="${p.stripe >= 0 && p.stripe < painted ? '#E5484D' : '#F4F6FB'}"/>`)
    .join('');
  return `<svg viewBox="0 0 ${CANE_W} ${CANE_H}" width="${CANE_W * scale}" height="${height}" shape-rendering="crispEdges" aria-label="Candy cane, ${painted} of 6 stripes painted">${rects}</svg>`;
}
