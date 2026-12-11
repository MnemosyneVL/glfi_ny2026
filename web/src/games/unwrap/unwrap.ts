import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { pipSays } from '../../ui/widgets';
import { spriteSvg } from '../../art/sprite';
import { motifSprites } from '../../art/motifs';
import { timerBag } from '../adventure/shared';
import { brush, GRID, paperShare, thresholds, type UnwrapConfig } from './logic';

// Day 25: Christmas Morning: tear the paper, pop the bubble wrap, lift the stuck lid (days20-24 revision 3).

const LIFT_LINES = ["It's stuck!", 'Heave!', 'Nearly!', 'One more!'];
const LOW = 70; // the paper canvas is drawn at 70 x 70 pixels and scaled up (pixel-art look)

function boxSvg(part: 'body' | 'lid'): string {
  // a plain brown box in pixel art; the lid is a separate piece so it can lift
  const r = (x: number, y: number, w: number, hh: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${c}"/>`;
  if (part === 'lid') {
    return `<svg viewBox="0 0 70 14" width="100%" height="100%" shape-rendering="crispEdges" preserveAspectRatio="none">${r(0, 0, 70, 14, '#8A5A3B')}${r(0, 0, 70, 3, '#B07A4F')}${r(0, 11, 70, 3, '#6E4226')}${r(0, 0, 2, 14, '#6E4226')}${r(68, 0, 2, 14, '#6E4226')}</svg>`;
  }
  return `<svg viewBox="0 0 62 44" width="100%" height="100%" shape-rendering="crispEdges" preserveAspectRatio="none">${r(0, 0, 62, 44, '#A0673A')}${r(0, 0, 62, 4, '#6E4226')}${r(0, 40, 62, 4, '#6E4226')}${r(0, 0, 3, 44, '#8A5A3B')}${r(59, 0, 3, 44, '#6E4226')}${r(10, 12, 2, 20, '#B07A4F')}</svg>`;
}

export const createUnwrap: GameFactory = (ctx) => {
  const cfg = ctx.config as UnwrapConfig;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('uw');
  let easy = ctx.easyMode;
  let step: 1 | 2 | 3 | 4 = 1;
  const cleared = new Array(GRID * GRID).fill(false);
  let popped = 0;
  let lifts = 0;
  let done = false;

  const size = Math.min(280, (root.clientWidth || 375) - 48);
  const talk = h('div.uw-talk');
  const say = (lines: string[]) => {
    talk.innerHTML = '';
    talk.append(pipSays(lines, { pose: 'cheering', compact: true }));
  };

  // the present: box body, lid, bubble wrap, paper, and the light + heart for the end
  const body = h('div.uw-body', { html: boxSvg('body') });
  const lid = h('div.uw-lid', { html: boxSvg('lid') });
  const handle = h('button.uw-handle', { type: 'button', 'aria-label': 'Lift the lid' }, '▲');
  lid.append(handle);
  const light = h('div.uw-light');
  // the day's own motif is only put in the page once the game is finished (no hidden leak)
  const heart = h('div.uw-heart');
  const bubbles = Array.from({ length: 16 }, (_, i) => h('button.uw-bubble', { type: 'button', 'aria-label': `Bubble ${i + 1}` }));
  const wrap = h('div.uw-wrap.hidden', {}, ...bubbles);
  const paper = h('canvas.uw-paper');
  paper.width = paper.height = LOW;
  const present = h('div.uw-present', {}, light, heart, body, lid, wrap, paper);
  present.style.width = present.style.height = `${size}px`;
  const barFill = h('div.uw-bar-fill');
  const bar = h('div.uw-bar', {}, barFill);
  root.append(talk, present, bar);

  // ---- step 1: the striped paper, rubbed off like a scratch card ----
  const g = paper.getContext('2d')!;
  for (let y = 0; y < LOW; y++)
    for (let x = 0; x < LOW; x++) {
      g.fillStyle = Math.floor((x + y) / 5) % 2 ? '#F4F6FB' : '#3FA65A';
      g.fillRect(x, y, 1, 1);
    }
  g.fillStyle = '#E5484D';
  g.fillRect(31, 0, 8, LOW);
  g.fillRect(0, 31, LOW, 8);
  let rubbing = false;
  const rub = (e: PointerEvent) => {
    if (step !== 1) return;
    const r = paper.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const rad = 22 / r.width; // a brush about 44 px wide
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(x * LOW, y * LOW, rad * LOW, 0, Math.PI * 2);
    g.fill();
    g.restore();
    if (brush(cleared, x, y, rad)) check();
  };
  paper.addEventListener('pointerdown', (e) => {
    rubbing = true;
    try { paper.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    rub(e);
  });
  paper.addEventListener('pointermove', (e) => { if (rubbing) rub(e); });
  const stopRub = () => { rubbing = false; };
  paper.addEventListener('pointerup', stopRub);
  paper.addEventListener('pointercancel', stopRub);

  // ---- step 2: bubble wrap ----
  bubbles.forEach((b) => b.addEventListener('click', () => {
    if (step !== 2 || b.classList.contains('popped')) return;
    b.classList.add('popped');
    popped++;
    ctx.sfx.play('tap');
    check();
  }));

  // ---- step 3: the stuck lid ----
  handle.addEventListener('click', () => {
    if (step !== 3) return;
    lifts++;
    ctx.sfx.play('tap');
    check();
  });

  function paint() {
    const th = thresholds(cfg, easy);
    const k = step === 1 ? paperShare(cleared) / th.paper : step === 2 ? popped / th.bubbles : step === 3 ? lifts / th.lidTaps : 1;
    barFill.style.width = `${Math.min(1, k) * 100}%`;
    lid.style.transform = step === 3 && lifts > 0 ? `translateY(${-lifts * 5}px) rotate(${lifts % 2 ? -3 : 3}deg)` : '';
  }

  function check() {
    if (done) return;
    const th = thresholds(cfg, easy);
    if (step === 1 && paperShare(cleared) >= th.paper) {
      step = 2;
      paper.classList.add('away');
      say(['Paper: defeated!', 'Ooh, bubble wrap. I may have… over-protected it.']);
      wrap.classList.remove('hidden');
    } else if (step === 2 && popped >= th.bubbles) {
      step = 3;
      wrap.classList.add('away');
      handle.classList.add('ready');
      say(['That is SO satisfying.']);
    } else if (step === 3) {
      if (lifts >= th.lidTaps) return finish();
      say([LIFT_LINES[Math.min(lifts - 1, LIFT_LINES.length - 1)]]);
    }
    paint();
  }

  function finish() {
    if (done) return;
    done = true;
    step = 4;
    paper.classList.add('away');
    wrap.classList.add('away');
    lid.classList.add('fly');
    paint();
    heart.innerHTML = spriteSvg(motifSprites.heart, 96);
    t.later(() => {
      present.classList.add('open');
      ctx.sfx.play('good');
      t.later(() => ctx.complete(), ctx.reducedMotion ? 500 : 1800);
    }, ctx.reducedMotion ? 100 : 400);
  }

  say(["One present left, and it's for YOU. I wrapped it myself. Thoroughly."]);
  paint();
  return {
    setEasyMode(on: boolean) { easy = on; check(); paint(); },
    finishNow: finish,
    destroy() {
      done = true;
      t.clear();
      root.innerHTML = '';
      root.classList.remove('uw');
    },
  };
};
