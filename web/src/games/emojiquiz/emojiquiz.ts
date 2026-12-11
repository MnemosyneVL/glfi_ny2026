import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { pipSays } from '../../ui/widgets';
import { shake, timerBag } from '../adventure/shared';
import { easyKeep, shuffledOptions } from '../quiz/logic';
import { caneSvg } from './cane';

// Day 21: Emoji Movie Night (design/puzzles/days20-24.md).

interface Round { emoji: string[]; answer: string; wrong: string[] }
interface Cfg { rounds: Round[]; seed: number }

const NOPES = ['Nope! Good film though.', 'Not that one. Popcorn break?'];

export const createEmojiQuiz: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('eq');
  let easy = ctx.easyMode;
  let idx = 0;
  let painted = 0;
  let answered = false;
  let done = false;

  const cane = h('div.eq-cane', { html: caneSvg(0) });
  const label = h('p.eq-label');
  const emoji = h('div.eq-emoji', { role: 'img' });
  const options = h('div.eq-options');
  const reply = h('div.eq-reply');
  const next = h('button.btn.primary.hidden', { type: 'button', onclick: () => { ctx.sfx.play('tap'); idx++; show(); } }, 'Next');
  root.append(h('div.eq-top', {}, h('div', {}, label, emoji), cane), options, reply, next);

  let buttons: HTMLButtonElement[] = [];
  const optionsOf = (r: Round) => [r.answer, ...r.wrong]; // index 0 is the right one

  function applyEasy() {
    if (!easy || answered) return;
    const keepDefault = easyKeep(0, 4, cfg.seed + idx);
    const stillIn = (o: number) => buttons.some((b) => Number(b.dataset.opt) === o && !b.disabled);
    const keep = stillIn(keepDefault) ? keepDefault : [1, 2, 3].find(stillIn) ?? keepDefault;
    buttons.forEach((b) => {
      const o = Number(b.dataset.opt);
      if (o !== 0 && o !== keep) { b.disabled = true; b.classList.add('out'); }
    });
  }

  function show() {
    answered = false;
    next.classList.add('hidden');
    reply.innerHTML = '';
    const r = cfg.rounds[idx];
    label.textContent = `Film ${idx + 1} of ${cfg.rounds.length}`;
    emoji.textContent = r.emoji.join('\u2009');
    emoji.setAttribute('aria-label', r.emoji.join(' '));
    const opts = optionsOf(r);
    const { order } = shuffledOptions(0, 4, cfg.seed + idx);
    options.innerHTML = '';
    buttons = order.map((o) => {
      const b = h('button.btn.eq-opt', { type: 'button', 'data-opt': String(o) }, opts[o]);
      b.addEventListener('click', () => choose(b, o));
      return b;
    });
    options.append(...buttons);
    applyEasy();
  }

  function choose(b: HTMLButtonElement, o: number) {
    if (answered || done || b.disabled) return;
    reply.innerHTML = '';
    if (o !== 0) {
      ctx.sfx.play('bad');
      shake(b);
      b.disabled = true;
      b.classList.add('out');
      reply.append(pipSays([NOPES[Math.floor(Math.random() * NOPES.length)]], { pose: 'thinking', compact: true }));
      return;
    }
    right();
  }

  function right() {
    answered = true;
    buttons.forEach((x) => { x.disabled = true; if (Number(x.dataset.opt) === 0) x.classList.add('right'); });
    ctx.sfx.play('good');
    painted = Math.min(cfg.rounds.length, painted + 1);
    cane.innerHTML = caneSvg(painted);
    if (idx < cfg.rounds.length - 1) next.classList.remove('hidden');
    else finish();
  }

  function finish() {
    if (done) return;
    done = true;
    cane.innerHTML = caneSvg(cfg.rounds.length);
    t.later(() => {
      cane.classList.add('spin');
      t.later(() => ctx.complete(), ctx.reducedMotion ? 300 : 1100);
    }, 400);
  }

  show();
  return {
    setEasyMode(on: boolean) { easy = on; applyEasy(); },
    finishNow() {
      if (done) return;
      idx = cfg.rounds.length - 1;
      show();
      right();
    },
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('eq');
    },
  };
};
