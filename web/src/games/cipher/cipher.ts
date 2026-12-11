import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { spriteSvg } from '../../art/sprite';
import { motifSprites } from '../../art/motifs';
import { timerBag } from '../adventure/shared';
import { decode, encode } from './logic';

// Day 17: Secret Message, a decoder wheel (design/puzzles/days16-19.md).

interface Cfg { lines: { text: string; shift: number }[] }

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function wheelSvg(): string {
  const R1 = 118, R2 = 88, C = 130;
  let outer = '', inner = '';
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 - Math.PI / 2;
    const deg = (i / 26) * 360;
    outer += `<text x="${C + Math.cos(a) * (R1 - 14)}" y="${C + Math.sin(a) * (R1 - 14)}" transform="rotate(${deg} ${C + Math.cos(a) * (R1 - 14)} ${C + Math.sin(a) * (R1 - 14)})" class="cw-l">${ABC[i]}</text>`;
    inner += `<text x="${C + Math.cos(a) * (R2 - 14)}" y="${C + Math.sin(a) * (R2 - 14)}" transform="rotate(${deg} ${C + Math.cos(a) * (R2 - 14)} ${C + Math.sin(a) * (R2 - 14)})" class="cw-l inner">${ABC[i]}</text>`;
  }
  return `<svg viewBox="0 0 260 260" width="260" height="260" aria-hidden="true">
    <circle cx="${C}" cy="${C}" r="${R1}" fill="#1F2850" stroke="#F2C14E" stroke-width="3"/>
    <g class="cw-outer">${outer}</g>
    <g class="cw-inner"><circle cx="${C}" cy="${C}" r="${R2}" fill="#151C3B" stroke="#9AA3C7" stroke-width="2"/>${inner}</g>
    <circle cx="${C}" cy="${C}" r="56" fill="#0B1026"/>
    <path d="M${C} ${C - R1 - 2} l-6 -10 h12z" fill="#F2C14E"/>
  </svg>`;
}

export const createCipher: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('cw');
  let setting = 0;
  let easy = ctx.easyMode;
  let done = false;
  const solved = cfg.lines.map(() => false);
  const coded = cfg.lines.map((l) => encode(l.text, l.shift));

  const wheel = h('div.cw-wheel', { html: wheelSvg() });
  const settingEl = h('div.cw-setting');
  wheel.append(settingEl);
  const inner = wheel.querySelector('.cw-inner') as SVGGElement;

  const repeatBtn = (label: string, aria: string, delta: number) => {
    const b = h('button.btn.cw-btn', { type: 'button', 'aria-label': aria }, label);
    // a tap turns once (on click); holding repeats after 400 ms
    let hold = 0, rep = 0, repeated = false;
    const stop = () => { window.clearTimeout(hold); window.clearInterval(rep); hold = rep = 0; };
    b.addEventListener('pointerdown', () => {
      stop();
      repeated = false;
      hold = window.setTimeout(() => { repeated = true; turn(delta); rep = window.setInterval(() => turn(delta), 120); }, 400);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop);
    b.addEventListener('click', () => {
      stop();
      if (!repeated) turn(delta);
      repeated = false;
    });
    return { b, stop };
  };
  const left = repeatBtn('◀', 'Turn the wheel back', -1);
  const right = repeatBtn('▶', 'Turn the wheel forward', 1);

  const cards = cfg.lines.map((l, i) => {
    const codedEl = h('p.cw-coded', {}, coded[i]);
    const plainEl = h('p.cw-plain');
    const tick = h('span.cw-tick', {}, '✓');
    const crib = h('p.cw-crib', {}, `It starts with: ${l.text.split(' ')[0]}`);
    const lock = h('p.cw-lock', {}, 'Decode the first line to unlock this one');
    const card = h('div.card.cw-card', {}, h('p.cw-label', {}, `Line ${i + 1}`, tick), codedEl, plainEl, crib, lock);
    return { card, plainEl, crib, lock };
  });
  // the day's own motif is only put in the page once the game is finished (no hidden leak)
  const snowman = h('div.cw-snowman');
  root.append(wheel, h('div.cw-controls', {}, left.b, right.b), ...cards.map((c) => c.card), snowman);

  function paint() {
    settingEl.textContent = `Setting ${setting}`;
    inner.style.transform = `rotate(${(setting / 26) * 360}deg)`;
    cards.forEach((c, i) => {
      const locked = i > 0 && !solved[i - 1];
      c.card.classList.toggle('locked', locked);
      c.card.classList.toggle('solved', solved[i]);
      c.plainEl.textContent = solved[i] ? cfg.lines[i].text : decode(coded[i], setting);
      c.crib.classList.toggle('hidden', !easy || solved[i] || locked);
    });
  }

  function turn(delta: number) {
    if (done) return;
    setting = (setting + delta + 26) % 26;
    ctx.sfx.play('tick');
    check();
    paint();
  }

  function check() {
    cfg.lines.forEach((l, i) => {
      const locked = i > 0 && !solved[i - 1];
      if (!solved[i] && !locked && setting === l.shift) {
        solved[i] = true;
        ctx.sfx.play('snap');
      }
    });
    if (solved.every(Boolean)) win();
  }

  function win() {
    if (done) return;
    done = true;
    solved.fill(true);
    left.stop();
    right.stop();
    paint();
    snowman.innerHTML = spriteSvg(motifSprites.snowman, 72);
    snowman.classList.add('up');
    ctx.sfx.play('good');
    t.later(() => ctx.complete(), ctx.reducedMotion ? 400 : 1400);
  }

  paint();
  return {
    setEasyMode(on: boolean) { easy = on; paint(); },
    finishNow: win,
    destroy() {
      done = true;
      left.stop();
      right.stop();
      t.clear();
      root.innerHTML = '';
      root.classList.remove('cw');
    },
  };
};
