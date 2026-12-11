import { entries } from '../content/entries';
import { spriteSvg } from '../art/sprite';
import { stopSprites, chestOpen } from '../art/stops';
import { pipSprites } from '../art/pip';
import { h } from './dom';

// Frostbeard's treasure map (engine spec 10.3): five stops on a zigzag trail.

const INK = '#5B3A1E';
const W = 340, H = 150;
const STOPS = [
  { x: 34, y: 46 },
  { x: 100, y: 104 },
  { x: 168, y: 46 },
  { x: 236, y: 104 },
  { x: 292, y: 52 },
];

const pipHead = { palette: pipSprites.happy.palette, rows: pipSprites.happy.rows.slice(0, 8) };

export function chapters() {
  return entries.filter((e) => e.kind === 'chapter');
}

/**
 * @param solved how many chapters are solved (0..5)
 * @param animateLast draw the newest trail segment inking itself in
 */
export function treasureMapSvg(solved: number, animateLast = false): string {
  const ch = chapters();
  const cur = Math.min(solved, 4); // index of the current stop (or the last one)
  const done = solved >= 5;
  let s = `<svg class="tmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="Treasure map, ${solved} of 5 stops reached">`;
  // trail: dotted all the way, solid up to the current stop
  const pts = STOPS.map((p) => `${p.x},${p.y}`).join(' ');
  s += `<polyline points="${pts}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round" opacity="0.5"/>`;
  const solidTo = done ? 4 : cur;
  for (let i = 0; i < solidTo; i++) {
    const a = STOPS[i], b = STOPS[i + 1];
    const last = animateLast && i === solidTo - 1;
    const len = Math.hypot(b.x - a.x, b.y - a.y).toFixed(1);
    s += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${INK}" stroke-width="3" stroke-linecap="round"${last ? ` class="ink-in" style="stroke-dasharray:${len};stroke-dashoffset:${len}"` : ''}/>`;
  }
  // red X beside the last stop
  s += `<g stroke="#E5484D" stroke-width="5" stroke-linecap="round"><line x1="314" y1="96" x2="330" y2="112"/><line x1="330" y1="96" x2="314" y2="112"/></g>`;
  STOPS.forEach((p, i) => {
    const reached = i < solved;
    const isCur = i === solved && !done;
    const icon = ch[i]?.stop?.icon ?? 'chest';
    const sprite = i === 4 && done ? chestOpen : stopSprites[icon];
    s += `<g class="tstop${reached ? ' reached' : isCur ? ' current' : ' ahead'}"${reached ? ` data-chapter="${i + 1}"` : ''}>`;
    if (reached) s += `<circle cx="${p.x}" cy="${p.y}" r="24" fill="transparent"/>`; // a generous tap target
    if (isCur) s += `<circle class="tring" cx="${p.x}" cy="${p.y}" r="22" fill="none" stroke="#E5484D" stroke-width="3"/>`;
    s += `<circle cx="${p.x}" cy="${p.y}" r="18" fill="#F3E3B5" stroke="${INK}" stroke-width="1.5"/>`;
    if (sprite) s += spriteSvg(sprite, 24, `x="${p.x - 12}" y="${p.y - 12}"`);
    s += `<text x="${p.x}" y="${p.y + 32}" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="9" fill="${INK}">${i + 1}</text>`;
    if (reached) s += `<g transform="translate(${p.x + 10} ${p.y - 22}) rotate(-12)"><circle r="8" fill="none" stroke="#3FA65A" stroke-width="2"/><path d="M-4 0 L-1 3 L4 -3" fill="none" stroke="#3FA65A" stroke-width="2.5"/></g>`;
    if (isCur) s += spriteSvg(pipHead, 22, `x="${p.x - 11}" y="${p.y - 44}"`);
    s += `</g>`;
  });
  return s + '</svg>';
}

export function mapCaption(solved: number): string {
  if (solved >= 5) return 'Treasure found!';
  const ch = chapters();
  return `Stop ${solved + 1} of 5: ${ch[solved]?.stop?.name ?? ''}`;
}

export function treasureMapEl(solved: number, animateLast = false): HTMLElement {
  return h('div.tmap-wrap', { html: treasureMapSvg(solved, animateLast) });
}
