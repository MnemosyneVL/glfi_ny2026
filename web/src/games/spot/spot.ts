import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { spriteSvg } from '../../art/sprite';
import { timerBag } from '../adventure/shared';
import { buildGift, buildScene, DIFFERENCES, hitTest, hitZone, SCENE_H, SCENE_W } from './scene';

// Day 18: Spot the Difference (design/puzzles/days16-19.md).

export const createSpot: GameFactory = (ctx) => {
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('sp');
  let easy = ctx.easyMode;
  let done = false;
  const found = new Set<string>();

  const width = Math.min(343, (root.clientWidth || 375) - 32);
  const scale = width / SCENE_W;
  const height = SCENE_H * scale;

  const makePic = (variant: 'top' | 'bottom') => {
    const svg = spriteSvg(buildScene(variant), width).replace(`height="${width}"`, `height="${height}"`);
    const overlay = h('div.sp-overlay');
    const pic = h('div.sp-pic', { role: 'button', 'aria-label': variant === 'top' ? 'Top picture' : 'Bottom picture', html: svg }, overlay);
    pic.style.width = `${width}px`;
    pic.style.height = `${height}px`;
    pic.addEventListener('pointerdown', (e) => onTap(e, pic));
    return { pic, overlay };
  };
  const pics = [makePic('top'), makePic('bottom')];

  const counter = h('p.sp-count');
  const gift = h('div.sp-gift', { html: spriteSvg(buildGift(), 144).replace('height="144"', 'height="96"') });
  const tiles = Array.from({ length: 6 }, () => h('span.sp-tile', {}, '?'));
  const mystery = h('div.sp-mystery', {}, gift, h('div.sp-tiles', {}, ...tiles));
  root.append(pics[0].pic, h('div.sp-mid', {}, counter, mystery), pics[1].pic);

  const paint = () => {
    counter.textContent = `Found ${found.size} of ${DIFFERENCES.length}`;
    for (const p of pics) {
      p.overlay.innerHTML = '';
      for (const d of DIFFERENCES) {
        const z = hitZone(d, scale);
        if (found.has(d.id)) {
          const r = Math.max(z.w, z.h) / 2 + 2;
          const ring = h('span.sp-ring');
          Object.assign(ring.style, { left: `${z.x + z.w / 2 - r}px`, top: `${z.y + z.h / 2 - r}px`, width: `${2 * r}px`, height: `${2 * r}px` });
          p.overlay.append(ring);
        } else if (easy) {
          // a soft patch twice the size of the hit zone, centred on it
          const patch = h('span.sp-patch');
          Object.assign(patch.style, { left: `${z.x - z.w / 2}px`, top: `${z.y - z.h / 2}px`, width: `${z.w * 2}px`, height: `${z.h * 2}px` });
          p.overlay.append(patch);
        }
      }
    }
    tiles.forEach((tile, i) => tile.classList.toggle('off', i < found.size));
  };

  function onTap(e: PointerEvent, pic: HTMLElement) {
    if (done) return;
    const r = pic.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const d = hitTest(x, y, scale, found);
    if (!d) {
      const ripple = h('span.sp-ripple');
      Object.assign(ripple.style, { left: `${x - 14}px`, top: `${y - 14}px` });
      pic.querySelector('.sp-overlay')!.append(ripple);
      t.later(() => ripple.remove(), 500);
      return;
    }
    found.add(d.id);
    ctx.sfx.play('snap');
    paint();
    if (found.size === DIFFERENCES.length) finish();
  }

  function finish() {
    if (done) return;
    done = true;
    t.later(() => {
      gift.classList.add('bounce');
      ctx.sfx.play('good');
      t.later(() => ctx.complete(), ctx.reducedMotion ? 400 : 1300);
    }, 500);
  }

  paint();
  return {
    setEasyMode(on: boolean) { easy = on; paint(); },
    finishNow() {
      for (const d of DIFFERENCES) found.add(d.id);
      paint();
      finish();
    },
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('sp');
    },
  };
};
