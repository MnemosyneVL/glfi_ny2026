import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { timerBag } from '../adventure/shared';
import { nearestBulb, tapBulb, type Pt } from './logic';

// Day 24: Pip's Fairy Lights, a dot-to-dot in light bulbs (design/puzzles/days20-24.md, revision 2).

interface Cfg { points: Pt[]; outline: number }

const JEWELS = ['#FF6B6B', '#6FD08C', '#FF9F45']; // --berry, --mint, --candle
// rising notes, one scale step per bulb (C major from C4)
const SCALE = [262, 294, 330, 349, 392, 440, 494];
const noteFor = (i: number) => SCALE[i % 7] * 2 ** Math.floor(i / 7);

export const createDots: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const pts = cfg.points;
  const outline = cfg.outline;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('dt24');
  let easy = ctx.easyMode;
  let lit = 0;
  let done = false;

  const size = Math.min(343, (root.clientWidth || 375) - 32);
  const scale = size / 100;
  const centre: Pt = [50, 56];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.classList.add('dt24-svg');
  const fill = document.createElementNS(ns, 'polygon');
  fill.setAttribute('points', pts.slice(0, outline).map((p) => p.join(',')).join(' '));
  fill.classList.add('dt24-fill');
  const wires = document.createElementNS(ns, 'g');
  const bulbs = document.createElementNS(ns, 'g');
  svg.append(fill, wires, bulbs);
  const bulbEls = pts.map(([x, y], i) => {
    const g = document.createElementNS(ns, 'g');
    g.classList.add('dt24-bulb');
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', String(x));
    c.setAttribute('cy', String(y));
    c.setAttribute('r', String(11 / scale)); // about 22 px across
    // the number sits beside the bulb, pushed away from the middle of the shape
    const dx = x - centre[0], dy = y - centre[1];
    const len = Math.hypot(dx, dy) || 1;
    const off = 19 / scale;
    const label = document.createElementNS(ns, 'text');
    label.setAttribute('x', String(x + (dx / len) * off));
    label.setAttribute('y', String(y + (dy / len) * off));
    label.textContent = String(i + 1);
    g.append(c, label);
    bulbs.append(g);
    if (i >= outline) g.style.setProperty('--jewel', JEWELS[(i - outline) % JEWELS.length]);
    return g;
  });
  const panel = h('div.dt24-panel', {});
  panel.append(svg);
  panel.style.width = panel.style.height = `${size}px`;
  const nextEl = h('p.dt24-next');
  root.append(nextEl, panel);

  const wire = (a: Pt, b: Pt) => {
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', String(a[0])); l.setAttribute('y1', String(a[1]));
    l.setAttribute('x2', String(b[0])); l.setAttribute('y2', String(b[1]));
    wires.append(l);
  };

  function paint() {
    bulbEls.forEach((g, i) => {
      g.classList.toggle('on', i < lit);
      g.classList.toggle('jewel', i >= outline);
      g.classList.toggle('next', easy && i === lit && !done);
    });
    nextEl.textContent = done ? 'All lit!' : `Next: ${lit + 1}`;
  }

  function light() {
    const i = lit;
    lit++;
    if (i > 0 && i < outline) wire(pts[i - 1], pts[i]);
    if (i === outline - 1) wire(pts[i], pts[0]); // the string closes back to 1
    ctx.sfx.note(noteFor(i), 160);
    paint();
    if (lit === pts.length) finish();
  }

  svg.addEventListener('pointerdown', (e) => {
    if (done) return;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    const i = nearestBulb(pts, x, y, 30 / scale);
    if (i < 0) return;
    if (tapBulb(lit, i) === 'next') light();
    else {
      const g = bulbEls[i];
      g.classList.remove('flicker');
      void g.getBoundingClientRect();
      g.classList.add('flicker');
    }
  });

  function finish() {
    if (done) return;
    done = true;
    paint();
    t.later(() => {
      root.classList.add('glow');
      ctx.sfx.play('good');
      t.later(() => ctx.complete(), ctx.reducedMotion ? 400 : 1500);
    }, 300);
  }

  paint();
  return {
    setEasyMode(on: boolean) { easy = on; paint(); },
    finishNow() {
      if (done) return;
      while (lit < pts.length) {
        const i = lit++;
        if (i > 0 && i < outline) wire(pts[i - 1], pts[i]);
        if (i === outline - 1) wire(pts[i], pts[0]);
      }
      finish();
    },
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('dt24', 'glow');
    },
  };
};
