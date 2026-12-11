import type { GameFactory } from '../types';
import { makeCut, pieceOutline, tracePath, TAB_MARGIN, type Seg } from './cut';
import { sceneMoonSvg } from './scene-moon';

// Drag-and-snap jigsaw (design/puzzles/day11-jigsaw.md).

interface JigsawConfig {
  cols: number;
  rows: number;
  seed: number;
  scene: string;
}

const scenes: Record<string, string> = { moon: sceneMoonSvg };
const SCENE_MOON_CENTER = { x: 0.52, y: 0.4, r: 0.38 }; // glow pulse, in board fractions

interface Piece {
  col: number;
  row: number;
  el: HTMLCanvasElement;
  outline: Seg[]; // board units of the current layout
  path: Path2D | null; // local canvas coordinates (CSS px)
  x: number; // cell origin, root px
  y: number;
  scale: number;
  locked: boolean;
  z: number;
}

const TRAY_SCALE = 0.7;
const LIFT = 24;
const PAD = 16;
const TOP = 8;
const GAP = 12;
const TRAY_MIN = 200;
const BOARD_MIN = 300;

export const createJigsaw: GameFactory = (ctx) => {
  const cfg = ctx.config as JigsawConfig;
  const cols = cfg.cols ?? 4;
  const rows = cfg.rows ?? 4;
  const cut = makeCut(cols, rows, cfg.seed ?? 1);
  const root = ctx.root;
  let easy = ctx.easyMode;
  let destroyed = false;
  let finished = false;
  let finishing = false;
  let pendingFinishNow = false;
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (!destroyed) fn();
    }, ms);
    timers.add(id);
  };

  root.classList.add('jig');
  root.innerHTML = '';
  const board = document.createElement('div');
  board.className = 'jig-board';
  const ghost = document.createElement('canvas');
  ghost.className = 'jig-ghost';
  const finalPic = document.createElement('canvas');
  finalPic.className = 'jig-final';
  const pulse = document.createElement('div');
  pulse.className = 'jig-pulse';
  board.append(ghost, finalPic, pulse);
  for (let i = 1; i < cols; i++)
    for (let j = 1; j < rows; j++) {
      const d = document.createElement('span');
      d.className = 'jig-dot';
      d.style.left = `${(i / cols) * 100}%`;
      d.style.top = `${(j / rows) * 100}%`;
      board.appendChild(d);
    }
  const tray = document.createElement('div');
  tray.className = 'jig-tray';
  root.append(board, tray);

  // ---- layout ----
  let W = 0, H = 0, S = 0, bx = 0, by = 0, c = 0, m = 0;
  let tray0 = { x: 0, y: 0, w: 0, h: 0 };
  const dpr = Math.min(window.devicePixelRatio || 1, 3);

  function measure() {
    W = root.clientWidth || window.innerWidth;
    H = root.clientHeight || window.innerHeight - root.getBoundingClientRect().top;
    const maxW = W - 2 * PAD;
    const fit = H - TOP - GAP - TRAY_MIN - 8;
    S = Math.floor(Math.min(maxW, Math.max(Math.min(BOARD_MIN, maxW), fit)));
    bx = Math.round((W - S) / 2);
    by = TOP;
    c = S / cols;
    m = Math.ceil(c * TAB_MARGIN);
    const ty = by + S + GAP;
    tray0 = { x: 8, y: ty, w: W - 16, h: Math.max(H - ty - 8, c) };
    Object.assign(board.style, { left: `${bx}px`, top: `${by}px`, width: `${S}px`, height: `${S}px` });
    Object.assign(tray.style, { left: `${tray0.x}px`, top: `${tray0.y}px`, width: `${tray0.w}px`, height: `${tray0.h}px` });
  }

  // ---- scene raster ----
  let scene: HTMLCanvasElement | null = null;
  let img: HTMLImageElement | null = null;
  const blobUrl = URL.createObjectURL(new Blob([scenes[cfg.scene] ?? sceneMoonSvg], { type: 'image/svg+xml' }));

  function rasterScene() {
    if (!img) return;
    scene = document.createElement('canvas');
    scene.width = Math.round(S * dpr);
    scene.height = Math.round(S * dpr);
    scene.getContext('2d')!.drawImage(img, 0, 0, scene.width, scene.height);
    for (const cv of [ghost, finalPic]) {
      cv.width = scene.width;
      cv.height = scene.height;
      cv.getContext('2d')!.drawImage(scene, 0, 0);
    }
  }

  // ---- pieces ----
  const pieces: Piece[] = [];
  let zTop = 10;
  const hitCtx = document.createElement('canvas').getContext('2d')!;

  function drawPiece(p: Piece) {
    const size = c + 2 * m;
    p.el.width = Math.round(size * dpr);
    p.el.height = Math.round(size * dpr);
    p.el.style.width = `${size}px`;
    p.el.style.height = `${size}px`;
    p.outline = pieceOutline(cut, p.col, p.row, c);
    const dx = -p.col * c + m, dy = -p.row * c + m;
    const path = new Path2D();
    tracePath(path, p.outline, dx, dy);
    p.path = path;
    const g = p.el.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);
    g.save();
    g.clip(path);
    if (scene) g.drawImage(scene, dx, dy, S, S);
    // 1 px darker inner edge (half of a 2 px stroke survives the clip)
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(5, 8, 25, 0.55)';
    g.stroke(path);
    g.restore();
  }

  function place(p: Piece) {
    p.el.style.transform = `translate(${p.x - m}px, ${p.y - m}px) scale(${p.scale})`;
    p.el.style.zIndex = String(p.z);
  }

  const home = (p: Piece) => ({ x: bx + p.col * c, y: by + p.row * c });

  function clampToRoot(p: Piece) {
    const half = (c / 2) * p.scale;
    const cx = Math.min(Math.max(p.x + c / 2, half), W - half);
    const cy = Math.min(Math.max(p.y + c / 2, half), H - half);
    p.x = cx - c / 2;
    p.y = cy - c / 2;
  }

  function clampToTray(p: Piece) {
    const hb = TRAY_SCALE * (c / 2 + m);
    const minX = tray0.x + hb, maxX = tray0.x + tray0.w - hb;
    const minY = tray0.y + hb, maxY = tray0.y + tray0.h - hb;
    const cx = maxX > minX ? Math.min(Math.max(p.x + c / 2, minX), maxX) : tray0.x + tray0.w / 2;
    const cy = maxY > minY ? Math.min(Math.max(p.y + c / 2, minY), maxY) : tray0.y + tray0.h / 2;
    p.x = cx - c / 2;
    p.y = cy - c / 2;
  }

  function scatter() {
    // Stratified random positions in the tray, fresh every visit.
    const hb = TRAY_SCALE * (c / 2 + m);
    const gc = 6, gr = 3;
    const slots: { x: number; y: number }[] = [];
    const sw = (tray0.w - 2 * hb) / (gc - 1);
    const sh = (tray0.h - 2 * hb) / (gr - 1);
    for (let i = 0; i < gc; i++) for (let j = 0; j < gr; j++) slots.push({ x: tray0.x + hb + i * sw, y: tray0.y + hb + j * sh });
    shuffle(slots);
    const order = shuffle(pieces.slice());
    order.forEach((p, k) => {
      const s = slots[k % slots.length];
      p.x = s.x + (Math.random() - 0.5) * sw * 0.5 - c / 2;
      p.y = s.y + (Math.random() - 0.5) * sh * 0.5 - c / 2;
      p.scale = TRAY_SCALE;
      p.z = zTop++;
      clampToTray(p);
      place(p);
    });
  }

  function buildPieces() {
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < cols; col++) {
        const el = document.createElement('canvas');
        el.className = 'jig-piece loose';
        el.style.touchAction = 'none';
        const p: Piece = { col, row, el, outline: [], path: null, x: 0, y: 0, scale: TRAY_SCALE, locked: false, z: 0 };
        pieces.push(p);
        root.appendChild(el);
      }
  }

  // ---- relayout on resize, keeping positions relative to the board ----
  let lastS = 0;
  function relayout() {
    if (destroyed) return;
    const old = { bx, by, c };
    measure();
    if (!img) return;
    if (S !== lastS) {
      rasterScene();
      for (const p of pieces) drawPiece(p);
      lastS = S;
    }
    for (const p of pieces) {
      if (p.locked) {
        const h = home(p);
        p.x = h.x;
        p.y = h.y;
      } else if (old.c > 0) {
        p.x = bx + ((p.x - old.bx) / old.c) * c;
        p.y = by + ((p.y - old.by) / old.c) * c;
        if (p.scale < 1) clampToTray(p);
        else clampToRoot(p);
      }
      place(p);
    }
    if (finished) collapse();
  }

  let resizeTimer = 0;
  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(relayout, 150);
  };
  window.addEventListener('resize', onResize);

  // ---- dragging ----
  let drag: {
    p: Piece;
    pointerId: number;
    dx: number;
    dy: number;
    origin: { x: number; y: number; scale: number };
  } | null = null;

  function rootPoint(e: PointerEvent) {
    const r = root.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function hit(pt: { x: number; y: number }): Piece | null {
    const loose = pieces.filter((p) => !p.locked).sort((a, b) => b.z - a.z);
    for (const p of loose) {
      if (!p.path) continue;
      const cx = p.x + c / 2, cy = p.y + c / 2;
      const lx = (pt.x - cx) / p.scale + c / 2 + m;
      const ly = (pt.y - cy) / p.scale + c / 2 + m;
      if (hitCtx.isPointInPath(p.path, lx, ly)) return p;
    }
    return null;
  }

  function onDown(e: PointerEvent) {
    if (drag || finished || finishing || !img) return; // one piece at a time
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const pt = rootPoint(e);
    const p = hit(pt);
    if (!p) return;
    e.preventDefault();
    try {
      root.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    const origin = { x: p.x, y: p.y, scale: p.scale };
    p.z = zTop++;
    p.scale = 1;
    p.y -= LIFT;
    clampToRoot(p);
    p.el.style.transition = 'none';
    p.el.classList.add('dragging');
    place(p);
    drag = { p, pointerId: e.pointerId, dx: p.x - pt.x, dy: p.y - pt.y, origin };
    ctx.sfx.play('tap');
  }

  function onMove(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    e.preventDefault();
    const pt = rootPoint(e);
    drag.p.x = pt.x + drag.dx;
    drag.p.y = pt.y + drag.dy;
    clampToRoot(drag.p);
    place(drag.p);
  }

  const inside = (x: number, y: number, r: { x: number; y: number; w: number; h: number }) =>
    x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

  function onUp(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { p, origin } = drag;
    drag = null;
    p.el.classList.remove('dragging');
    try {
      root.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    if (e.type === 'pointercancel') {
      Object.assign(p, origin);
      place(p);
      return;
    }
    const h = home(p);
    const snap = (easy ? 0.4 : 0.2) * c;
    if (Math.hypot(p.x - h.x, p.y - h.y) <= snap) {
      lock(p, true);
      return;
    }
    const cx = p.x + c / 2, cy = p.y + c / 2;
    if (inside(cx, cy, { x: bx, y: by, w: S, h: S })) {
      p.scale = 1;
      clampToRoot(p);
    } else if (inside(cx, cy, tray0)) {
      p.scale = TRAY_SCALE;
      clampToTray(p);
    } else {
      Object.assign(p, origin);
    }
    p.el.style.transition = 'transform 120ms ease-out';
    place(p);
  }

  function lock(p: Piece, animate: boolean) {
    const h = home(p);
    p.x = h.x;
    p.y = h.y;
    p.scale = 1;
    p.locked = true;
    p.z = 1;
    p.el.classList.remove('loose');
    p.el.style.transition = animate && !ctx.reducedMotion ? 'transform 120ms ease-out' : 'none';
    place(p);
    if (animate) {
      ctx.sfx.play('snap');
      if (!ctx.reducedMotion) {
        later(() => {
          p.el.style.transition = 'none';
          p.el.style.transform = `translate(${p.x - m}px, ${p.y - m}px) scale(1.06)`;
          later(() => {
            p.el.style.transition = 'transform 110ms ease-out';
            place(p);
          }, 34);
        }, 125);
      }
    }
    if (pieces.every((q) => q.locked)) finish();
  }

  function finish() {
    if (finishing) return;
    finishing = true;
    const fade = ctx.reducedMotion ? 150 : 400;
    later(() => {
      finalPic.style.transition = `opacity ${fade}ms ease`;
      finalPic.style.opacity = '1';
      for (const p of pieces) {
        p.el.style.transition = `opacity ${fade}ms ease`;
        p.el.style.opacity = '0';
      }
      later(() => {
        for (const p of pieces) p.el.style.display = 'none';
        ghost.style.display = 'none';
        if (!ctx.reducedMotion) {
          Object.assign(pulse.style, {
            left: `${SCENE_MOON_CENTER.x * 100}%`,
            top: `${SCENE_MOON_CENTER.y * 100}%`,
            width: `${SCENE_MOON_CENTER.r * 200}%`,
            height: `${SCENE_MOON_CENTER.r * 200}%`,
          });
          pulse.classList.add('on');
        }
        ctx.sfx.play('good');
        later(
          () => {
            finished = true;
            collapse();
            ctx.complete();
          },
          ctx.reducedMotion ? 50 : 750,
        );
      }, fade);
    }, 250);
  }

  function collapse() {
    // Finished: no tray, no drag lock; the picture stays visible above the reveal.
    tray.style.display = 'none';
    root.style.touchAction = 'auto';
    root.style.height = `${by + S + 8}px`;
  }

  // Engine spec 10.8: while a piece is held, stop the browser from scrolling the page.
  const onTouchMove = (e: TouchEvent) => {
    if (drag) e.preventDefault();
  };
  root.addEventListener('touchmove', onTouchMove, { passive: false });
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerup', onUp);
  root.addEventListener('pointercancel', onUp);

  // ---- start ----
  measure();
  buildPieces();
  ghost.style.display = easy ? 'block' : 'none';
  img = new Image();
  const loading = img;
  img.onload = () => {
    if (destroyed) return;
    img = loading;
    measure();
    rasterScene();
    for (const p of pieces) drawPiece(p);
    lastS = S;
    scatter();
    if (pendingFinishNow) finishNowImpl();
  };
  img.onerror = () => {
    /* leave the board empty: should never happen with an inline SVG */
  };
  // keep `img` null until it has loaded so drags wait for the pieces
  img = null;
  loading.src = blobUrl;

  function finishNowImpl() {
    if (finishing) return;
    drag = null;
    for (const p of pieces) if (!p.locked) lock(p, false);
  }

  return {
    setEasyMode(on: boolean) {
      easy = on;
      if (!finished) ghost.style.display = on ? 'block' : 'none';
    },
    finishNow() {
      if (!img) pendingFinishNow = true;
      else finishNowImpl();
    },
    destroy() {
      destroyed = true;
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      root.removeEventListener('touchmove', onTouchMove);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onUp);
      loading.onload = null;
      URL.revokeObjectURL(blobUrl);
      root.innerHTML = '';
      root.classList.remove('jig');
      root.removeAttribute('style');
    },
  };
};

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
