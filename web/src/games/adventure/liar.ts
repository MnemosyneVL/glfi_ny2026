import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { spriteSvg } from '../../art/sprite';
import { pollySprite } from '../../art/stops';
import { normaliseAnswer, pollyAnswer } from './logic';
import { timerBag } from './shared';

// A4: Polly the parrot, who fibs every second answer (design/puzzles/adventure.md, section 5).

interface Cfg { questions: { text: string; truth: boolean }[]; candidates: string[]; answer: string }

export const createLiar: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('adv-game', 'liar');
  let count = 0;
  let done = false;
  let easy = ctx.easyMode;

  const polly = h('div.polly', { html: spriteSvg(pollySprite, 80) });
  const say = h('p.bubble-text', {}, 'Squawk! Ask me anything!');
  const bubble = h('div.bubble', { 'aria-live': 'polite' }, say);
  const perch = h('div.polly-row', {}, h('div.polly-perch', {}, polly), bubble);
  const notebook = h('ol.notebook', { 'aria-label': 'Notebook' });
  const empty = h('p.muted.notebook-empty', {}, 'Your notebook is empty. Ask Polly something!');
  const nbBox = h('div.notebook-box', {}, empty, notebook);
  const questions = h('div.liar-questions', {},
    ...cfg.questions.map((q) => h('button.btn.small.liar-q', { type: 'button', onclick: () => ask(q) }, q.text)),
  );
  const pwButtons = h('div.liar-pw.hidden', {},
    ...cfg.candidates.map((c) => h('button.btn.small', { type: 'button', onclick: () => guess(c) }, c)),
  );
  const know = h('button.btn.primary', {
    type: 'button',
    onclick: () => {
      pwButtons.classList.toggle('hidden');
      ctx.sfx.play('tap');
      if (!pwButtons.classList.contains('hidden')) pwButtons.scrollIntoView({ block: 'nearest', behavior: ctx.reducedMotion ? 'auto' : 'smooth' });
    },
  }, 'I know the password!');
  root.append(perch, nbBox, questions, know, pwButtons);

  const bob = () => {
    polly.classList.remove('bob');
    void polly.offsetWidth;
    polly.classList.add('bob');
  };

  function paintEasy() {
    notebook.querySelectorAll('li').forEach((li, i) => li.classList.toggle('fib', easy && (i + 1) % 2 === 0));
  }

  function ask(q: { text: string; truth: boolean }) {
    if (done) return;
    count++;
    const yes = pollyAnswer(count, q.truth);
    say.textContent = yes ? 'YES! Squawk!' : 'NO! Squawk!';
    ctx.sfx.play('tap');
    bob();
    empty.classList.add('hidden');
    notebook.append(h('li', {}, h('span', {}, `${q.text} `), h('b', {}, yes ? 'YES' : 'NO'), h('span.fib-tag', {}, ' fib?')));
    paintEasy();
    nbBox.scrollTop = nbBox.scrollHeight;
  }

  function guess(c: string) {
    if (done) return;
    if (normaliseAnswer(c) !== normaliseAnswer(cfg.answer)) {
      say.textContent = 'WRONG! HA HARR!';
      ctx.sfx.play('bad');
      bob();
      return;
    }
    win();
  }

  function win() {
    if (done) return;
    done = true;
    say.textContent = '*gasp*';
    polly.classList.add('faint');
    ctx.sfx.play('good');
    t.later(() => ctx.complete(), ctx.reducedMotion ? 300 : 1500);
  }

  return {
    setEasyMode(on: boolean) { easy = on; paintEasy(); },
    finishNow: win,
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('adv-game', 'liar');
    },
  };
};
