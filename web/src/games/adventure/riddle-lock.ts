import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { motifSvg } from '../../art/motifs';
import { digitWheel, shake, timerBag } from './shared';

// A3: the Captain's logbook with a three-wheel lock (design/puzzles/adventure.md, section 4).

interface Riddle { lines: string[]; answer: number; picture: 'rings' | 'reindeer' | 'snowflake' }
interface Cfg { riddles: Riddle[] }

export const createRiddleLock: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('adv-game', 'rl');
  let done = false;

  const wheels = cfg.riddles.map((_, i) => digitWheel(ctx.sfx, `Wheel ${i + 1}`));
  const page = h('div.rl-page.parchment');
  cfg.riddles.forEach((r, i) => {
    page.append(
      h('div.rl-riddle', {},
        h('div.rl-text', {},
          h('span.rl-num', {}, `${i + 1}.`),
          h('p', {}, ...r.lines.flatMap((l, k) => (k ? [h('br'), l] : [l]))),
          h('div.rl-pic', { html: picture(r.picture) }),
        ),
        wheels[i].el,
      ),
    );
  });
  const lock = h('div.rl-lock', { html: lockSvg(), 'aria-hidden': 'true' });
  const tryBtn = h('button.btn.primary', { type: 'button', onclick: () => check() }, 'Try the lock');
  const finalPage = h('div.rl-final.parchment.hidden', {},
    h('div.rl-stamp', {}, 'CHEST COMBINATION', h('br'), cfg.riddles.map((r) => r.answer).join('')),
    h('p.rl-scrawl', {}, 'password: ask Polly'),
  );
  root.append(page, h('div.rl-bottom', {}, lock, tryBtn), finalPage);

  const setEasy = (on: boolean) => page.classList.toggle('easy', on);
  setEasy(ctx.easyMode);

  function check() {
    if (done) return;
    const ok = cfg.riddles.map((r, i) => wheels[i].value === r.answer);
    if (ok.every(Boolean)) return win();
    ctx.sfx.play('bad');
    shake(lock);
    ok.forEach((v, i) => wheels[i].flash(v));
  }

  function win() {
    if (done) return;
    done = true;
    cfg.riddles.forEach((r, i) => { wheels[i].set(r.answer); wheels[i].setLocked(true); });
    lock.classList.add('open');
    ctx.sfx.play('good');
    t.later(() => {
      page.classList.add('hidden');
      finalPage.classList.remove('hidden');
      tryBtn.classList.add('hidden');
      t.later(() => ctx.complete(), ctx.reducedMotion ? 300 : 1600);
    }, ctx.reducedMotion ? 100 : 600);
  }

  return {
    setEasyMode: setEasy,
    finishNow: win,
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('adv-game', 'rl');
    },
  };
};

function picture(kind: Riddle['picture']): string {
  if (kind === 'rings') {
    let s = '';
    for (let i = 0; i < 5; i++) s += `<circle cx="${10 + i * 15}" cy="14" r="6" fill="none" stroke="#C9973B" stroke-width="3.5"/>`;
    return `<svg viewBox="0 0 80 28" width="80" height="28" aria-label="five gold rings">${s}</svg>`;
  }
  if (kind === 'reindeer') {
    let s = '';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) s += `<span>${motifSvg('reindeer', 18)}</span>`;
    return `<div class="rl-deer" aria-label="eight reindeer in two rows">${s}</div>`;
  }
  let arms = '';
  for (let k = 0; k < 6; k++) {
    arms += `<g transform="rotate(${k * 60} 20 20)"><path d="M20 20 V3 M20 9 L15 5 M20 9 L25 5" stroke="#3A6FC4" stroke-width="2.5" stroke-linecap="round" fill="none"/></g>`;
  }
  return `<svg viewBox="0 0 40 40" width="40" height="40" aria-label="a snowflake with six arms">${arms}<circle cx="20" cy="20" r="3" fill="#3A6FC4"/></svg>`;
}

function lockSvg(): string {
  return `<svg viewBox="0 0 40 48" width="40" height="48"><path class="rl-shackle" d="M10 22 V14 a10 10 0 0 1 20 0 V22" fill="none" stroke="#9AA3C7" stroke-width="5"/><rect x="4" y="22" width="32" height="24" rx="4" fill="#C9973B"/><circle cx="20" cy="32" r="4" fill="#5B3A1E"/><rect x="18" y="33" width="4" height="8" fill="#5B3A1E"/></svg>`;
}
