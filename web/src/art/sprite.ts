// Tiny pixel-sprite helper: a sprite is 16 strings of 16 palette characters.
// '.' is transparent. Rendered as crisp SVG rects (horizontal runs merged).

export interface Sprite {
  rows: string[];
  palette: Record<string, string>;
}

export function spriteSvg(sprite: Sprite, size: number, extraAttrs = ''): string {
  const h = sprite.rows.length;
  const w = sprite.rows[0].length;
  let rects = '';
  for (let y = 0; y < h; y++) {
    const row = sprite.rows[y];
    let x = 0;
    while (x < w) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') { x++; continue; }
      let end = x + 1;
      while (end < w && row[end] === ch) end++;
      const fill = sprite.palette[ch];
      if (fill) rects += `<rect x="${x}" y="${y}" width="${end - x}" height="1" fill="${fill}"/>`;
      x = end;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${size}" height="${size}" shape-rendering="crispEdges" ${extraAttrs}>${rects}</svg>`;
}
