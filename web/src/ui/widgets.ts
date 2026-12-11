import { pipSvg, type PipPose } from '../art/pip';
import { sfx } from '../audio/sfx';
import { encodeSave, formatCode } from '../state/savecode';
import type { GameState } from '../state/store';
import { entries } from '../content/entries';
import { copyText, h, reducedMotion } from './dom';

// ---------- Pip ----------

export function pipEl(pose: PipPose = 'happy', size = 88): HTMLElement {
  return h('div.pip', { html: pipSvg(pose, size), style: `width:${size}px;height:${size}px` });
}

export function setPose(el: HTMLElement, pose: PipPose) {
  const size = parseInt(el.style.width, 10) || 88;
  el.innerHTML = pipSvg(pose, size);
}

/**
 * Pip with a speech bubble. With several lines, each tap shows the next one;
 * `onLast` fires once the last line is on screen (at once for a single line).
 */
export function pipSays(
  textLines: string[],
  opts: { pose?: PipPose; size?: number; onLast?: () => void; compact?: boolean; stacked?: boolean } = {},
): HTMLElement {
  if (opts.stacked && textLines.length > 1) {
    // all lines at once, one paragraph each (sheets and replies: nothing hidden behind a tap)
    const bubble = h('div.bubble.pop', { role: 'status', 'aria-live': 'polite' }, ...textLines.map((t) => h('p.bubble-text', {}, t)));
    queueMicrotask(() => opts.onLast?.());
    return h('div.pip-says' + (opts.compact ? '.compact' : ''), {}, pipEl(opts.pose ?? 'happy', opts.size ?? (opts.compact ? 56 : 80)), bubble);
  }
  const pip = pipEl(opts.pose ?? 'happy', opts.size ?? (opts.compact ? 56 : 80));
  const text = h('p.bubble-text');
  const more = h('span.bubble-more', { 'aria-hidden': 'true' }, '▸');
  const bubble = h('div.bubble', { role: 'status', 'aria-live': 'polite' }, text, more);
  const wrap = h('div.pip-says' + (opts.compact ? '.compact' : ''), {}, pip, bubble);
  let i = 0;
  let fired = false;
  const show = () => {
    text.textContent = textLines[i] ?? '';
    const last = i >= textLines.length - 1;
    more.style.display = last ? 'none' : '';
    wrap.classList.toggle('tappable', !last);
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
    if (last && !fired) {
      fired = true;
      queueMicrotask(() => opts.onLast?.());
    }
  };
  wrap.addEventListener('click', () => {
    if (i < textLines.length - 1) {
      i++;
      sfx.play('tap');
      show();
    }
  });
  show();
  return wrap;
}

// ---------- Sheets and dialogs ----------

export interface SheetHandle {
  el: HTMLElement;
  body: HTMLElement;
  close(): void;
}

let openSheets: SheetHandle[] = [];

export function openSheet(title: string, onClose?: () => void): SheetHandle {
  const body = h('div.sheet-body');
  const closeBtn = h('button.icon-btn', { 'aria-label': 'Close', title: 'Close' }, '✕');
  const panel = h('div.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div.sheet-head', {}, h('h2', {}, title), closeBtn),
    body,
  );
  const backdrop = h('div.sheet-backdrop', {}, panel);
  document.body.appendChild(backdrop);
  requestAnimationFrame(() => backdrop.classList.add('open'));
  let closed = false;
  const handle: SheetHandle = {
    el: panel,
    body,
    close() {
      if (closed) return;
      closed = true;
      openSheets = openSheets.filter((s) => s !== handle);
      backdrop.classList.remove('open');
      setTimeout(() => backdrop.remove(), reducedMotion() ? 0 : 200);
      onClose?.();
    },
  };
  closeBtn.onclick = () => handle.close();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) handle.close();
  });
  openSheets.push(handle);
  return handle;
}

export function closeAllSheets() {
  for (const s of openSheets.slice()) s.close();
}

/**
 * Engine spec 12.2: a button that cannot be mis-tapped. It acts only on a click whose
 * pointerdown began on this same button, and it stays disabled for the first 300 ms.
 * Keyboard clicks (no pointer) still work.
 */
export function guardedButton(cls: string, label: string, onPick: () => void): HTMLButtonElement {
  const b = h('button.' + cls, { type: 'button', disabled: true }, label) as HTMLButtonElement;
  let downHere = false;
  b.addEventListener('pointerdown', () => { downHere = true; });
  b.addEventListener('pointercancel', () => { downHere = false; });
  b.addEventListener('click', (e) => {
    const keyboard = (e as MouseEvent).detail === 0;
    if (!keyboard && !downHere) return;
    downHere = false;
    onPick();
  });
  setTimeout(() => { b.disabled = false; }, 300);
  return b;
}

/** Two choices side by side, equal width, primary on the right (engine spec 12.2). */
export function twoChoices(secondary: HTMLButtonElement, primary: HTMLButtonElement): HTMLElement {
  return h('div.two-choices', {}, secondary, primary);
}

/** A two-button confirm in a sheet. Resolves true for `yes`. */
export function confirmSheet(opts: {
  title: string;
  lines: string[];
  yes: string;
  no: string;
  pose?: PipPose;
  danger?: boolean;
}): Promise<boolean> {
  return new Promise((resolve) => {
    let answered = false;
    const s = openSheet(opts.title, () => {
      if (!answered) resolve(false);
    });
    s.body.append(
      pipSays(opts.lines, { pose: opts.pose ?? 'thinking', compact: true }),
      twoChoices(
        guardedButton('btn', opts.no, () => { answered = true; resolve(false); s.close(); }),
        guardedButton('btn.' + (opts.danger ? 'danger' : 'primary'), opts.yes, () => { answered = true; resolve(true); s.close(); }),
      ),
    );
  });
}

// ---------- Toast ----------

export function toast(text: string) {
  const t = h('div.toast', { role: 'status' }, text);
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, 1800);
}

// ---------- Save code box ----------

export function saveCodeOf(state: GameState): string {
  return encodeSave({ progress: state.progress, entries: entries.map((e) => state.entries[e.id]) });
}

export function saveCodeBox(state: GameState): HTMLElement {
  const code = saveCodeOf(state);
  const pretty = formatCode(code);
  const groups = pretty.split('-');
  const codeEl = h('div.savecode', { 'aria-label': `Save code ${pretty}` },
    h('span', {}, groups.slice(0, 3).join('-')), h('span', {}, groups.slice(3).join('-')),
  );
  const link = () => `${location.href.split('#')[0]}#/load/${pretty}`;
  return h('div.savecode-box', {},
    codeEl,
    h('div.row', {},
      h('button.btn.small', { onclick: async () => toast((await copyText(pretty)) ? 'Code copied!' : 'Could not copy. Write it down?') }, 'Copy code'),
      h('button.btn.small', { onclick: async () => toast((await copyText(link())) ? 'Link copied!' : 'Could not copy the link.') }, 'Copy link'),
    ),
  );
}

// ---------- Confetti ----------

export function confetti(origin?: { x: number; y: number }, opts: { colors?: string[]; discs?: boolean } = {}) {
  if (reducedMotion()) return;
  const cv = h('canvas.confetti');
  const W = window.innerWidth, H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr;
  cv.height = H * dpr;
  document.body.appendChild(cv);
  const g = cv.getContext('2d')!;
  g.scale(dpr, dpr);
  const colors = opts.colors ?? ['#F2C14E', '#F4F6FB', '#6FD08C', '#FF9F45'];
  const ox = origin?.x ?? W / 2, oy = origin?.y ?? H * 0.4;
  const parts = Array.from({ length: 90 }, () => {
    const a = Math.random() * Math.PI * 2;
    const v = 4 + Math.random() * 7;
    return {
      x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4,
      w: 5 + Math.random() * 5, h: 3 + Math.random() * 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      c: colors[Math.floor(Math.random() * colors.length)],
    };
  });
  const t0 = performance.now();
  const step = (t: number) => {
    const el = t - t0;
    g.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.25;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      g.save();
      g.globalAlpha = Math.max(0, 1 - el / 1800);
      g.translate(p.x, p.y);
      g.rotate(p.r);
      g.fillStyle = p.c;
      if (opts.discs) {
        g.beginPath();
        g.ellipse(0, 0, p.w * 0.8, p.w * 0.8 * Math.abs(Math.cos(p.r)) + 1, 0, 0, Math.PI * 2);
        g.fill();
      } else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      g.restore();
    }
    if (el < 1800) requestAnimationFrame(step);
    else cv.remove();
  };
  requestAnimationFrame(step);
}

// ---------- Falling snow ----------

export function startSnow() {
  if (reducedMotion()) return;
  const cv = h('canvas.snow', { 'aria-hidden': 'true' });
  document.body.prepend(cv);
  const g = cv.getContext('2d')!;
  let W = 0, H = 0;
  const resize = () => {
    W = cv.width = window.innerWidth;
    H = cv.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);
  const flakes = Array.from({ length: 40 }, () => ({
    x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 1.8,
    v: 0.15 + Math.random() * 0.35, d: Math.random() * Math.PI * 2,
  }));
  const step = () => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(244,246,251,0.55)';
    for (const f of flakes) {
      f.y += f.v;
      f.d += 0.01;
      f.x += Math.sin(f.d) * 0.2;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      g.beginPath();
      g.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      g.fill();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
