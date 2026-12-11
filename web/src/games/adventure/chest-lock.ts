import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { confetti } from '../../ui/widgets';
import { spriteSvg } from '../../art/sprite';
import { chestOpen, stopSprites, stopSvg } from '../../art/stops';
import { compassDirection, normaliseAnswer } from './logic';
import { digitWheel, shake, timerBag } from './shared';

// A5: dig for the chest with the compass, then open its lock (design/puzzles/adventure.md, section 6).

interface Cfg {
  cols: number;
  rows: number;
  chest: [number, number]; // column, row, counting from 1 at the top left
  number: string;
  word: string;
  clues: { stop: string; label: string; value: string }[];
}

export const createChestLock: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('adv-game', 'cl');
  let done = false;
  let found = false;

  // ---- step 1: dig ----
  const beach = h('div.cl-beach.parchment');
  beach.style.gridTemplateColumns = `repeat(${cfg.cols}, 1fr)`;
  const tiles: HTMLButtonElement[] = [];
  for (let r = 1; r <= cfg.rows; r++)
    for (let c = 1; c <= cfg.cols; c++) {
      const b = h('button.cl-sand', { type: 'button', 'aria-label': `Dig column ${c}, row ${r}` });
      b.addEventListener('click', () => dig(c, r, b));
      tiles.push(b);
      beach.append(b);
    }
  const needle = h('div.cl-needle.spin', { html: '<svg viewBox="0 0 20 80" width="20" height="80"><path d="M10 2 L17 40 L10 78 L3 40Z" fill="#5B3A1E"/><path d="M10 2 L17 40 L3 40Z" fill="#E5484D"/><circle cx="10" cy="40" r="3" fill="#C9973B"/></svg>' });
  const reading = h('div.cl-reading', { 'aria-live': 'polite' }, 'Dig anywhere!');
  const compass = h('div.cl-compass', {}, h('div.cl-dial', {}, h('span.cl-n', {}, 'N'), needle), reading);
  const step1 = h('div.cl-step1', {}, beach, compass);

  // ---- step 2: the lock ----
  const chestImg = h('div.cl-chest', { html: spriteSvg(stopSprites.chest, 128) });
  const wheels = [0, 1, 2].map((i) => digitWheel(ctx.sfx, `Wheel ${i + 1}`));
  const word = h('input.text-input.cl-word', {
    type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false',
    placeholder: 'Password', 'aria-label': 'Password',
  });
  const msg = h('p.cl-msg', { 'aria-live': 'polite' });
  const clues = h('div.cl-clues', {},
    h('p.cl-clues-title', {}, 'Your clues'),
    ...cfg.clues.map((c) => h('div.cl-clue', {}, h('span.inline-icon', { html: stopSvg(c.stop, 24) }), h('span', {}, `${c.label}: `), h('b', {}, c.value))),
  );
  const openBtn = h('button.btn.primary.big', { type: 'button', onclick: () => tryOpen() }, 'Open it');
  const lockRow = h('div.cl-lockrow', {}, ...wheels.map((w) => w.el));
  const step2 = h('div.cl-step2.hidden', {}, chestImg, lockRow, word, msg, openBtn, clues);
  root.append(step1, step2);

  function dig(c: number, r: number, b: HTMLButtonElement) {
    if (found || b.classList.contains('dug')) return;
    b.classList.add('dug');
    ctx.sfx.play('tap');
    if (c === cfg.chest[0] && r === cfg.chest[1]) {
      found = true;
      b.classList.add('chest');
      b.innerHTML = spriteSvg(stopSprites.chest, 36);
      reading.textContent = 'Found it!';
      ctx.sfx.play('good');
      t.later(showLock, ctx.reducedMotion ? 200 : 900);
      return;
    }
    const d = compassDirection([c, r], cfg.chest);
    needle.classList.remove('spin');
    needle.style.transform = `rotate(${d.index * 45}deg)`;
    reading.textContent = d.name;
  }

  function showLock() {
    found = true;
    step1.classList.add('hidden');
    step2.classList.remove('hidden');
  }

  function setEasy(on: boolean) {
    if (!on || done) return;
    showLock();
    [...cfg.number].forEach((d, i) => wheels[i]?.set(Number(d)));
  }
  if (ctx.easyMode) setEasy(true);

  function tryOpen() {
    if (done) return;
    const numOk = wheels.map((w) => w.value).join('') === cfg.number;
    const wordOk = normaliseAnswer(word.value) === normaliseAnswer(cfg.word);
    if (numOk && wordOk) return win();
    ctx.sfx.play('bad');
    shake(chestImg);
    msg.textContent = numOk
      ? "The number is right. The word isn't."
      : wordOk
        ? "The word is right. The number isn't."
        : "Neither the number nor the word is right yet.";
  }

  function win() {
    if (done) return;
    done = true;
    showLock();
    [...cfg.number].forEach((d, i) => { wheels[i]?.set(Number(d)); wheels[i]?.setLocked(true); });
    word.value = cfg.word;
    msg.textContent = '';
    chestImg.innerHTML = spriteSvg(chestOpen, 128);
    chestImg.classList.add('opened');
    openBtn.classList.add('hidden');
    ctx.sfx.play('solve');
    const r = chestImg.getBoundingClientRect();
    confetti({ x: r.left + r.width / 2, y: r.top + r.height / 3 }, { colors: ['#F2C14E', '#FFE9A8', '#C9973B'], discs: true });
    t.later(() => ctx.complete(), ctx.reducedMotion ? 300 : 1600);
  }

  return {
    setEasyMode: setEasy,
    finishNow: win,
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('adv-game', 'cl');
    },
  };
};
