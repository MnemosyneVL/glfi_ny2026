import type { GameFactory } from '../types';
import { fillVars, h } from '../../ui/dom';
import { pipSays } from '../../ui/widgets';
import { spriteSvg } from '../../art/sprite';
import { motifSprites } from '../../art/motifs';
import { day25Note, timeline25, type Moment } from '../../content/personal';
import { shake, timerBag } from '../adventure/shared';
import { isNext, shuffleOrder } from './logic';

// Day 25: This Is Us (design/puzzles/days20-24.md, revision 2).

interface Cfg { source: string }
const SOURCES: Record<string, Moment[]> = { timeline25 };
const AWW = ['Aww.', "I'm fine. Something in my eye.", "That one's my favourite. I say that every time."];

export const createTimeline: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const moments = SOURCES[cfg.source] ?? [];
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('tl');
  let easy = ctx.easyMode;
  let placed = 0;
  let done = false;

  const slots = moments.map(() => h('div.tl-slot'));
  const line = h('div.tl-line', {}, ...slots);
  const heart = h('div.tl-heart', { html: spriteSvg(motifSprites.heart, 120) });
  const talk = h('div.tl-talk');
  const order = shuffleOrder(moments.length, Math.random);
  const cards = order.map((i) => {
    const m = moments[i];
    const b = h('button.tl-card', { type: 'button' }, h('span.tl-title', {}, fillVars(m.title)), h('span.tl-when', {}, fillVars(m.when)));
    b.addEventListener('click', () => tap(i, b));
    return b;
  });
  const grid = h('div.tl-grid', {}, ...cards);
  const note = h('div.card.tl-note.hidden');
  root.append(line, heart, talk, grid, note);

  const paintEasy = () => root.classList.toggle('easy', easy);

  function place(i: number, b?: HTMLButtonElement) {
    const m = moments[i];
    slots[placed].classList.add('filled');
    slots[placed].append(h('span.tl-slot-when', {}, fillVars(m.when)), h('span.tl-slot-title', {}, fillVars(m.title)), h('span.tl-slot-note', {}, `“${fillVars(m.note)}”`));
    if (b) { b.classList.add('gone'); b.disabled = true; }
    placed++;
  }

  function tap(i: number, b: HTMLButtonElement) {
    if (done || b.disabled) return;
    talk.innerHTML = '';
    if (!isNext(placed, i)) {
      ctx.sfx.play('bad');
      shake(b);
      talk.append(pipSays(['Not yet! Something else happened first.'], { pose: 'thinking', compact: true }));
      return;
    }
    place(i, b);
    ctx.sfx.play('snap');
    talk.append(pipSays([AWW[Math.floor(Math.random() * AWW.length)]], { pose: 'happy', compact: true }));
    if (placed === moments.length) finish();
  }

  function finish() {
    if (done) return;
    done = true;
    t.later(() => {
      talk.innerHTML = '';
      grid.classList.add('hidden');
      root.classList.add('folding'); // the slots curve round and fade into the heart
      t.later(() => {
        heart.classList.add('on');
        ctx.sfx.play('good');
        t.later(() => {
          note.innerHTML = '';
          note.append(...day25Note.map((l) => h('p', {}, fillVars(l))),
            h('button.btn.primary', { type: 'button', onclick: () => ctx.complete() }, 'Continue'));
          note.classList.remove('hidden');
          note.scrollIntoView({ block: 'nearest' });
        }, ctx.reducedMotion ? 200 : 1200);
      }, ctx.reducedMotion ? 100 : 900);
    }, 600);
  }

  paintEasy();
  return {
    setEasyMode(on: boolean) { easy = on; paintEasy(); },
    finishNow() {
      if (done) return;
      while (placed < moments.length) place(placed, cards[order.indexOf(placed)]);
      finish();
    },
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('tl', 'easy', 'folding');
    },
  };
};
