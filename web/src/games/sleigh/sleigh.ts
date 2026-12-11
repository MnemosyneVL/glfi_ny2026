import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { motifSprites } from '../../art/motifs';
import { spriteCanvas } from '../catch/catch';
import { sleighShockSprite, sleighSprite } from './art';
import { CHIMNEY_W, earnsBonus, makeCourse, PHYSICS, type Chimney } from './logic';

// Day 23: Sleigh Run, the second real-time canvas game (design/puzzles/days20-24.md).

interface Cfg { stars: number; seed: number }

const SW = 44, SH = 28; // sleigh drawn size
const STAR = 28;

export const createSleigh: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const root = ctx.root;
  root.classList.add('sr');
  const rm = ctx.reducedMotion;
  let easyWanted = ctx.easyMode;
  let destroyed = false;

  const starsEl = h('span.sr-stars');
  const cleanEl = h('span.sr-clean', {}, 'no bumps yet!');
  const hud = h('div.sr-hud', {}, starsEl, cleanEl);
  const canvas = h('canvas.sr-canvas');
  const overlay = h('div.sr-overlay', {}, h('p.ct-msg', {}, 'Touch to climb, let go to sink'));
  root.append(hud, h('div.sr-stage', {}, canvas, overlay));

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = root.clientWidth || 375;
  const H = Math.max(320, Math.min(420, (root.clientHeight || 600) - 60));
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  const g = canvas.getContext('2d')!;
  const art = {
    sleigh: spriteCanvas(sleighSprite, SW, dpr, SH),
    shock: spriteCanvas(sleighShockSprite, SW, dpr, SH),
    star: spriteCanvas(motifSprites.star, STAR, dpr),
    bigStar: spriteCanvas(motifSprites.star, 140, dpr),
  };

  // ---- state ----
  const course = makeCourse(cfg.seed, 0, H);
  let easyActive = easyWanted; // switched on at the next chimney
  const chimneys: (Chimney & { easy: boolean; starTaken: boolean })[] = [];
  const spawn = () => {
    easyActive = easyWanted;
    chimneys.push({ ...course.next(easyActive), easy: easyActive, starTaken: false });
  };
  for (let i = 0; i < 4; i++) spawn();
  let phase: 'ready' | 'flying' | 'finishing' | 'done' = 'ready';
  let worldX = 0;
  const sx = W * 0.28;
  let sy = H * 0.35;
  let vy = 0;
  let touching = false;
  let stars = 0;
  let bumps = 0;
  let blink = 0;
  let endT = 0;
  const pops: { x: number; y: number; age: number }[] = [];
  const collected: { x: number; y: number }[] = [];

  const phys = () => (easyActive ? PHYSICS.easy : PHYSICS.normal);
  const paintHud = () => {
    starsEl.textContent = `★ ${stars} / ${cfg.stars}`;
    cleanEl.classList.toggle('hidden', bumps > 0);
  };

  // ---- input: touching anywhere on the canvas climbs ----
  const down = (e: PointerEvent) => {
    e.preventDefault();
    touching = true;
    if (phase === 'ready') { phase = 'flying'; overlay.classList.add('hidden'); }
  };
  const up = () => { touching = false; };
  canvas.addEventListener('pointerdown', down);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);

  const roofAt = (wx: number) => {
    let roof = 60;
    for (const c of chimneys) if (wx >= c.roofStart) roof = c.roof;
    return roof;
  };

  function step(dt: number) {
    for (const p of pops) p.age += dt;
    while (pops.length && pops[0].age > 0.7) pops.shift();
    if (phase === 'finishing') { endT += dt; return; }
    if (phase !== 'flying') return;
    const p = phys();
    worldX += p.speed * dt;
    const acc = p.gravity - (touching ? PHYSICS.lift : 0);
    vy = Math.max(-PHYSICS.maxVy, Math.min(PHYSICS.maxVy, vy + acc * dt));
    sy += vy * dt;
    if (sy < 4) { sy = 4; vy = Math.max(0, vy); } // soft ceiling
    if (blink > 0) blink -= dt;

    // keep chimneys coming; drop the ones far behind
    while (chimneys[chimneys.length - 1].x - worldX < W + 200) spawn();
    while (chimneys.length > 2 && chimneys[1].x + CHIMNEY_W - worldX < -100) chimneys.shift();

    // bumps: roofs and chimneys
    const bodyL = worldX + sx + 4, bodyR = worldX + sx + SW - 4, bodyB = sy + SH - 2;
    if (blink <= 0) {
      let top = Infinity;
      const roofTop = H - Math.max(roofAt(bodyL), roofAt(bodyR));
      if (bodyB > roofTop) top = roofTop;
      for (const c of chimneys) {
        const cTop = H - c.roof - c.h;
        if (bodyR > c.x && bodyL < c.x + CHIMNEY_W && bodyB > cTop) top = Math.min(top, cTop);
      }
      if (top < Infinity) {
        bumps++;
        blink = 1.2;
        sy = top - SH - 10; // lifted clear
        vy = -120;
        ctx.sfx.play('bad');
        paintHud();
      }
    } else {
      // while blinking, never sink into the roofs
      const roofTop = H - Math.max(roofAt(bodyL), roofAt(bodyR));
      if (sy + SH > roofTop) { sy = roofTop - SH; vy = Math.min(0, vy); }
    }

    // stars
    const cx = worldX + sx + SW / 2, cy = sy + SH / 2;
    for (const c of chimneys) {
      if (c.starTaken) continue;
      const stx = c.star.x, sty = H - c.roof - c.star.alt;
      if (Math.hypot(stx - cx, sty - cy) < STAR / 2 + 16) {
        c.starTaken = true;
        stars++;
        ctx.sfx.play('snap');
        pops.push({ x: stx - worldX, y: sty, age: 0 });
        collected.push({ x: stx - worldX, y: sty });
        paintHud();
        if (stars >= cfg.stars) finish();
      }
    }
  }

  function finish() {
    if (phase === 'finishing' || phase === 'done') return;
    phase = 'finishing';
    endT = 0;
    ctx.sfx.play('good');
    later(() => {
      phase = 'done';
      ctx.complete({ bonus: earnsBonus(bumps) });
    }, rm ? 700 : 1800);
  }

  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    // distant houses (parallax)
    if (!rm) {
      g.fillStyle = 'rgba(52, 69, 127, 0.55)';
      for (let i = -1; i < 8; i++) {
        const x = i * 90 - ((worldX * 0.3) % 90);
        g.fillRect(x, H - 120 - ((i * 37) % 30), 60, 120);
      }
    }
    // roofs
    for (let i = 0; i < chimneys.length; i++) {
      const c = chimneys[i];
      const x0 = c.roofStart - worldX;
      const x1 = (chimneys[i + 1]?.roofStart ?? c.roofStart + 2000) - worldX;
      g.fillStyle = '#2A3566';
      g.fillRect(x0, H - c.roof, x1 - x0, c.roof);
      g.fillStyle = '#E6EDFA';
      g.fillRect(x0, H - c.roof, x1 - x0, 5);
      if (i === 0) {
        g.fillStyle = '#2A3566';
        g.fillRect(0, H - c.roof, Math.max(0, x0), c.roof);
      }
    }
    // chimneys
    for (const c of chimneys) {
      const x = c.x - worldX, top = H - c.roof - c.h;
      g.fillStyle = '#A8323A';
      g.fillRect(x, top, CHIMNEY_W, c.h);
      g.fillStyle = 'rgba(0,0,0,0.25)';
      for (let y = top + 8; y < H - c.roof; y += 8) g.fillRect(x, y, CHIMNEY_W, 1);
      g.fillStyle = '#E6EDFA';
      g.fillRect(x - 3, top - 5, CHIMNEY_W + 6, 6);
    }
    // stars
    if (phase === 'flying' || phase === 'ready') {
      for (const c of chimneys) if (!c.starTaken) g.drawImage(art.star, c.star.x - worldX - STAR / 2, H - c.roof - c.star.alt - STAR / 2, STAR, STAR);
    }
    // the sleigh (blinks after a bump; swoops off at the finish)
    let x = sx, y = sy;
    if (phase === 'finishing') { x = sx + endT * 500; y = sy - endT * 120; }
    if (!(blink > 0 && Math.floor(blink * 10) % 2 === 0)) g.drawImage(blink > 0 ? art.shock : art.sleigh, x, y, SW, SH);
    // the finish: the collected stars fly together into one big star
    if (phase === 'finishing' || phase === 'done') {
      const k = rm ? 1 : Math.min(1, endT / 1.1);
      if (!rm) for (const s of collected) {
        const px = s.x + (W / 2 - s.x) * k, py = s.y + (H / 2 - s.y) * k;
        g.drawImage(art.star, px - STAR / 2, py - STAR / 2, STAR, STAR);
      }
      g.globalAlpha = k;
      g.drawImage(art.bigStar, W / 2 - 70, H / 2 - 70, 140, 140);
      g.globalAlpha = 1;
    }
    g.font = '800 18px Nunito, sans-serif';
    g.textAlign = 'center';
    for (const p of pops) {
      g.globalAlpha = 1 - p.age / 0.7;
      g.fillStyle = '#F2C14E';
      g.fillText('+1', p.x, p.y - 16 - p.age * 30);
    }
    g.globalAlpha = 1;
  }

  // ---- loop ----
  const timers = new Set<number>();
  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(() => { timers.delete(id); if (!destroyed) fn(); }, ms);
    timers.add(id);
  }
  let raf = 0, last = 0;
  const frame = (now: number) => {
    raf = 0;
    if (destroyed) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    step(dt);
    draw();
    if (!destroyed && !document.hidden && phase !== 'done') raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf && !destroyed && phase !== 'done') { last = 0; raf = requestAnimationFrame(frame); } };
  const onVis = () => {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; touching = false; } else start();
  };
  document.addEventListener('visibilitychange', onVis);

  paintHud();
  start();

  return {
    setEasyMode(on: boolean) { easyWanted = on; },
    finishNow() {
      overlay.classList.add('hidden');
      if (phase === 'ready') phase = 'flying';
      stars = cfg.stars;
      paintHud();
      finish();
      start();
    },
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      root.innerHTML = '';
      root.classList.remove('sr');
    },
  };
};
