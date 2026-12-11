import type { GameFactory } from '../types';
import { h, fillVars } from '../../ui/dom';
import { pipSays } from '../../ui/widgets';
import { motifSvg } from '../../art/motifs';
import { personal } from '../../content/personal';
import { timerBag, shake } from '../adventure/shared';
import { easyKeep, litLetters, shuffledOptions, tileTexts, type QuizQuestion } from './logic';

// Day 13: Pip's Christmas Quiz (design/puzzles/days12-15.md, revision 2).

interface Cfg { questions: QuizQuestion[]; word: string; seed: number }

const TEASES = ['Bold guess. Wrong, but bold.', "I'll pretend I didn't see that.", 'So close. Well. Not close. But confident!'];
const PRAISE = ['Correct!', 'You DO pay attention!'];

export const createQuiz: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const qs = cfg.questions ?? [];
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('qz');
  const fill = (s: string) => fillVars(s, { me: personal.myName });
  const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
  let easy = ctx.easyMode;
  let idx = 0;
  let done = false;
  let answered = false;

  // unlit tiles are blank: no letter in the DOM or in any label until it lights
  const letters = tileTexts(cfg.word, 0).map((t) => h('span.qz-letter', {}, t));
  const word = h('div.qz-word', { 'aria-label': 'The hidden word' }, ...letters);
  const label = h('p.qz-label');
  const question = h('h2.qz-question');
  const options = h('div.qz-options');
  const reply = h('div.qz-reply');
  const next = h('button.btn.primary.hidden', { type: 'button', onclick: () => { ctx.sfx.play('tap'); idx++; show(); } }, 'Next');
  // the day's own motif is only put in the page once the game is finished (no hidden leak)
  const bell = h('div.qz-bell.hidden');
  root.append(word, label, question, options, reply, next, bell);

  const paintLetters = (n: number) => {
    const texts = tileTexts(cfg.word, n);
    letters.forEach((l, i) => { l.classList.toggle('lit', i < n); l.textContent = texts[i]; });
  };

  let buttons: HTMLButtonElement[] = [];
  let rightBtn: HTMLButtonElement | null = null;

  function applyEasy() {
    // grey out wrong options until two remain: the right one and one seeded wrong one
    if (!easy || answered) return;
    const q = qs[idx];
    let keep = easyKeep(q.answer, q.options.length, cfg.seed + idx);
    const stillIn = (o: number) => buttons.some((b) => Number(b.dataset.opt) === o && !b.disabled);
    if (!stillIn(keep)) keep = q.options.findIndex((_, o) => o !== q.answer && stillIn(o));
    buttons.forEach((b) => {
      const orig = Number(b.dataset.opt);
      if (orig !== q.answer && orig !== keep) {
        b.disabled = true;
        b.classList.add('out');
      }
    });
  }

  function show() {
    answered = false;
    next.classList.add('hidden');
    reply.innerHTML = '';
    const q = qs[idx];
    label.textContent = `Question ${idx + 1} of ${qs.length}`;
    question.textContent = fill(q.question);
    const { order } = shuffledOptions(q.answer, q.options.length, cfg.seed + idx);
    options.innerHTML = '';
    buttons = order.map((orig) => {
      const b = h('button.btn.qz-opt', { type: 'button', 'data-opt': String(orig) }, fill(q.options[orig]));
      b.addEventListener('click', () => choose(b, orig));
      return b;
    });
    rightBtn = buttons.find((b) => Number(b.dataset.opt) === q.answer) ?? null;
    options.append(...buttons);
    applyEasy();
  }

  function choose(b: HTMLButtonElement, orig: number) {
    if (answered || done || b.disabled) return;
    const q = qs[idx];
    reply.innerHTML = '';
    if (orig !== q.answer) {
      ctx.sfx.play('bad');
      shake(b);
      b.disabled = true;
      b.classList.add('out');
      reply.append(pipSays([fill(pick(TEASES))], { pose: 'thinking', compact: true }));
      return;
    }
    right(q);
  }

  function right(q: QuizQuestion) {
    answered = true;
    rightBtn?.classList.add('right');
    buttons.forEach((x) => (x.disabled = true));
    ctx.sfx.play('good');
    paintLetters(litLetters(idx + 1, qs.length, letters.length));
    reply.append(pipSays([q.comment ? fill(q.comment) : pick(PRAISE)], { pose: 'cheering', compact: true }));
    if (idx < qs.length - 1) next.classList.remove('hidden');
    else finish();
  }

  function finish() {
    if (done) return;
    done = true;
    paintLetters(letters.length);
    t.later(() => {
      label.textContent = '';
      question.textContent = '';
      options.innerHTML = '';
      reply.innerHTML = '';
      bell.innerHTML = motifSvg('bell', 112);
      bell.classList.remove('hidden');
      bell.classList.add('ring');
      // three rising notes
      [[784, 0], [988, 220], [1319, 440]].forEach(([f, ms]) => t.later(() => ctx.sfx.note(f, 260), ms));
      t.later(() => ctx.complete(), ctx.reducedMotion ? 500 : 1500);
    }, ctx.reducedMotion ? 200 : 900);
  }

  show();
  return {
    setEasyMode(on: boolean) { easy = on; applyEasy(); },
    finishNow() {
      if (done) return;
      idx = qs.length - 1;
      show();
      right(qs[idx]);
    },
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('qz');
    },
  };
};
