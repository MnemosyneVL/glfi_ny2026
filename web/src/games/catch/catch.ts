import type { GameFactory } from '../types';
import type { Sprite } from '../../art/sprite';
import { h } from '../../ui/dom';
import { motifSprites } from '../../art/motifs';
import { coalSprite, flakeSprite, goldenFlakeSprite, MUG_MOUTH, pipMugShockedSprite, pipMugSprite } from './art';
import { applyCatch, roundResult, slowFactor, sweptCatch, targetFor, type ItemKind } from './logic';

// Day 14: Snowflake Catch, a 40-second canvas round (design/puzzles/days12-15.md).

interface Cfg { seconds: number; target: number; bonusAt: number; easyTarget: number }
interface Item { x: number; y: number; vy: number; vx: number; kind: ItemKind; phase: number }
interface Pop { x: number; y: number; text: string; age: number; color: string }

const PIP = 56; // drawn size of Pip with his mug
const ITEM = 26; // drawn size of a falling item
// the mug's mouth, relative to Pip's centre (he holds it up on his right)
const MOUTH_DX = ((MUG_MOUTH.from + MUG_MOUTH.to + 1) / 2) * (PIP / 16) - PIP / 2;

export function spriteCanvas(s: Sprite, size: number, dpr: number, height = size): HTMLCanvasElement {
  // size = drawn width; height defaults to square
  const c = document.createElement('canvas');
  c.width = Math.ceil(size * dpr);
  c.height = Math.ceil(height * dpr);
  const g = c.getContext('2d')!;
  const pxw = (size * dpr) / s.rows[0].length;
  const pxh = (height * dpr) / s.rows.length;
  s.rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const col = (s.palette as Record<string, string>)[ch];
      if (!col) return;
      g.fillStyle = col;
      g.fillRect(Math.floor(x * pxw), Math.floor(y * pxh), Math.ceil(pxw), Math.ceil(pxh));
    });
  });
  return c;
}

export const createCatch: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const root = ctx.root;
  root.classList.add('ct');
  const rm = ctx.reducedMotion;
  let easy = ctx.easyMode;
  let lostRounds = 0;
  let destroyed = false;

  // ---- DOM ----
  const countEl = h('span.ct-count');
  const bonusEl = h('span.ct-bonus', {}, `★ ${cfg.bonusAt}`);
  const timeFill = h('div.ct-time-fill');
  const hud = h('div.ct-hud', {}, countEl, h('div.ct-time', {}, timeFill), bonusEl);
  const canvas = h('canvas.ct-canvas');
  const overlay = h('div.ct-overlay');
  const stage = h('div.ct-stage', {}, canvas, overlay);
  root.append(hud, stage);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;
  function size() {
    W = root.clientWidth || 375;
    const avail = (root.clientHeight || 600) - hud.offsetHeight - 24;
    H = Math.max(320, Math.min(420, avail));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
  }
  size();
  const g = canvas.getContext('2d')!;
  const art = {
    flake: spriteCanvas(flakeSprite, ITEM, dpr),
    golden: spriteCanvas(goldenFlakeSprite, ITEM, dpr),
    coal: spriteCanvas(coalSprite, ITEM, dpr),
    pip: spriteCanvas(pipMugSprite, PIP, dpr),
    pipShock: spriteCanvas(pipMugShockedSprite, PIP, dpr),
    giant: spriteCanvas(motifSprites.snowflake, 160, dpr),
  };

  // ---- round state ----
  let phase: 'ready' | 'running' | 'ending' | 'over' | 'won' = 'ready';
  let count = 0;
  let timeLeft = cfg.seconds;
  let elapsed = 0;
  let items: Item[] = [];
  let pops: Pop[] = [];
  let pipX = 0;
  let targetX = 0;
  let spawnIn = 0.3;
  let shockFor = 0;
  let endT = 0; // seconds since the round ended (for the swirl)

  const target = () => targetFor(easy, cfg);
  const zone = () => (easy ? 60 : 50);

  function paintHud() {
    countEl.textContent = `${count} / ${target()}`;
    countEl.classList.toggle('met', count >= target());
    bonusEl.classList.toggle('met', count >= cfg.bonusAt);
    timeFill.style.width = `${(timeLeft / cfg.seconds) * 100}%`;
  }

  function showOverlay(html: string, button?: { label: string; on: () => void }) {
    overlay.innerHTML = '';
    overlay.classList.remove('hidden');
    overlay.append(h('p.ct-msg', { html }));
    if (button) overlay.append(h('button.btn.primary', { type: 'button', onclick: button.on }, button.label));
  }

  function reset() {
    phase = 'ready';
    count = 0;
    timeLeft = cfg.seconds;
    elapsed = 0;
    items = [];
    pops = [];
    pipX = targetX = W / 2;
    spawnIn = 0.3;
    shockFor = 0;
    paintHud();
    showOverlay('Touch and slide to move Pip');
  }

  function spawn() {
    const r = Math.random();
    let kind: ItemKind = 'flake';
    if (!easy && elapsed >= 8 && r < 1 / 8) kind = 'coal';
    else if (Math.random() < 0.1) kind = 'golden';
    const speed = (110 + Math.random() * 60) * slowFactor(lostRounds) * (easy ? 0.75 : 1) * (kind === 'golden' ? 1.15 : 1);
    items.push({
      x: ITEM / 2 + Math.random() * (W - ITEM),
      y: -ITEM,
      vy: speed,
      vx: rm ? 0 : (Math.random() - 0.5) * 30,
      kind,
      phase: Math.random() * 6,
    });
  }

  // ---- input ----
  const setTarget = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    // the finger steers the mug's mouth, not Pip's middle
    targetX = Math.max(PIP / 2, Math.min(W - PIP / 2, e.clientX - r.left - MOUTH_DX));
  };
  const onDown = (e: PointerEvent) => {
    e.preventDefault();
    setTarget(e);
    if (phase === 'ready') {
      phase = 'running';
      overlay.classList.add('hidden');
    }
  };
  const onMove = (e: PointerEvent) => {
    if (phase === 'running' || phase === 'ready') setTarget(e);
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);

  // ---- loop ----
  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    raf = 0;
    if (destroyed) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    step(dt);
    draw();
    // keep animating until the round is won and drawn; then the picture just stays
    if (!destroyed && !document.hidden && phase !== 'won') raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (!raf && !destroyed) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };
  const onVisibility = () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else start();
  };
  document.addEventListener('visibilitychange', onVisibility);

  function step(dt: number) {
    // Pip follows the finger, fast but not instant
    const maxStep = 900 * dt;
    pipX += Math.max(-maxStep, Math.min(maxStep, targetX - pipX));
    if (shockFor > 0) shockFor -= dt;
    pops = pops.filter((p) => (p.age += dt) < 0.7);

    if (phase === 'running') {
      elapsed += dt;
      timeLeft = Math.max(0, cfg.seconds - elapsed);
      spawnIn -= dt;
      if (spawnIn <= 0) {
        spawn();
        spawnIn = 0.55 * (0.5 + Math.random());
      }
      const mugTop = H - PIP - 4; // the rim is the top row of the sprite
      const mouthX = pipX + MOUTH_DX;
      items = items.filter((it) => {
        const prevY = it.y;
        it.y += it.vy * dt;
        it.phase += dt * 2;
        it.x += (it.vx + (rm ? 0 : Math.sin(it.phase) * 12)) * dt;
        if (sweptCatch(prevY, it.y, it.x, mouthX, zone(), mugTop)) {
          count = applyCatch(count, it.kind);
          if (it.kind === 'coal') {
            shockFor = 0.6;
            ctx.sfx.play('bad');
            pops.push({ x: it.x, y: mugTop - 10, text: '−2', age: 0, color: '#FF6B6B' });
          } else {
            ctx.sfx.play('snap');
            pops.push({ x: it.x, y: mugTop - 10, text: it.kind === 'golden' ? '+3' : '+1', age: 0, color: it.kind === 'golden' ? '#F2C14E' : '#F4F6FB' });
          }
          return false;
        }
        return it.y < H + ITEM;
      });
      paintHud();
      if (timeLeft <= 0) endRound();
    } else if (phase === 'ending') {
      endT += dt;
      // flakes swirl to the centre
      const cx = W / 2, cy = H / 2 - 30;
      for (const it of items) {
        const k = Math.min(1, dt * 3);
        const a = Math.atan2(it.y - cy, it.x - cx) + dt * 4;
        const r = Math.hypot(it.x - cx, it.y - cy) * (1 - k);
        it.x = cx + Math.cos(a) * r;
        it.y = cy + Math.sin(a) * r;
      }
    }
  }

  function endRound(forceWin = false) {
    const res = roundResult(count, target(), cfg.bonusAt);
    if (res.won || forceWin) {
      phase = 'ending';
      endT = 0;
      items = rm ? [] : items.filter((it) => it.kind !== 'coal');
      ctx.sfx.play('good');
      later(() => {
        phase = 'won';
        ctx.complete({ bonus: res.bonus && !forceWin });
      }, rm ? 600 : 1600);
    } else {
      phase = 'over';
      items = [];
      showOverlay(`So close: <b>${count}</b> of ${target()}! Again?`, {
        label: 'Play again',
        on: () => {
          lostRounds++;
          ctx.sfx.play('tap');
          reset();
        },
      });
    }
  }

  const timers = new Set<number>();
  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(() => { timers.delete(id); if (!destroyed) fn(); }, ms);
    timers.add(id);
  }

  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    // ground
    g.fillStyle = 'rgba(230, 237, 250, 0.12)';
    g.fillRect(0, H - 10, W, 10);
    for (const it of items) {
      const img = art[it.kind];
      if (it.kind === 'golden' && !rm) {
        g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(it.phase * 3));
        g.fillStyle = '#FFE9A8';
        g.fillRect(it.x + 9, it.y - 12, 2, 2);
        g.fillRect(it.x - 12, it.y + 6, 2, 2);
        g.globalAlpha = 1;
      }
      g.drawImage(img, it.x - ITEM / 2, it.y - ITEM / 2, ITEM, ITEM);
    }
    if (phase === 'ending' || phase === 'won') {
      const k = rm ? 1 : Math.min(1, endT / 0.9);
      g.globalAlpha = k;
      const s = 160 * (0.6 + 0.4 * k);
      g.drawImage(art.giant, W / 2 - s / 2, H / 2 - 30 - s / 2, s, s);
      g.globalAlpha = 1;
    }
    g.drawImage(shockFor > 0 ? art.pipShock : art.pip, pipX - PIP / 2, H - PIP - 4, PIP, PIP);
    g.font = '800 18px Nunito, sans-serif';
    g.textAlign = 'center';
    for (const p of pops) {
      g.globalAlpha = 1 - p.age / 0.7;
      g.fillStyle = p.color;
      g.fillText(p.text, p.x, p.y - p.age * 40);
    }
    g.globalAlpha = 1;
  }

  reset();
  start();

  return {
    setEasyMode(on: boolean) {
      easy = on;
      paintHud();
    },
    finishNow() {
      if (phase === 'ending' || phase === 'won') return;
      overlay.classList.add('hidden');
      count = Math.max(count, target());
      paintHud();
      endRound(true);
    },
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      root.innerHTML = '';
      root.classList.remove('ct');
    },
  };
};
