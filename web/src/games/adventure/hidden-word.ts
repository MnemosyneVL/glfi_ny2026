import type { GameFactory } from '../types';
import { mulberry32 } from '../jigsaw/cut';
import { h } from '../../ui/dom';
import { pipSays } from '../../ui/widgets';
import { normaliseAnswer, parseNoteLine } from './logic';
import { shake, timerBag } from './shared';

// A1: the ransom note in a bottle (design/puzzles/adventure.md, section 2).

interface Cfg { lines: string[]; answer: string; seed: number }

const PAPERS = ['#F4F6FB', '#E8D9A8', '#B8C7E8'];
const FONTS = ['font-head', 'font-heavy', 'font-serif'];

export const createHiddenWord: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const t = timerBag();
  let done = false;
  const root = ctx.root;
  root.classList.add('adv-game', 'hw');

  // the bottle
  const bottle = h('button.hw-bottle', { type: 'button', 'aria-label': 'Open the bottle', html: bottleSvg() });
  const tapLabel = h('p.muted.center', {}, 'Tap the bottle!');
  const sea = h('div.hw-sea', {}, bottle, tapLabel);

  // the note
  const rnd = mulberry32(cfg.seed);
  const note = h('div.hw-note');
  const longest = Math.max(...cfg.lines.map((l) => parseNoteLine(l).length));
  const width = Math.min(343, (root.clientWidth || 375) - 32) - 20; // parchment padding
  const unit = Math.floor(width / longest);
  note.style.setProperty('--u', `${unit}px`);
  const secrets: HTMLElement[] = [];
  for (const line of cfg.lines) {
    const row = h('div.hw-line');
    for (const c of parseNoteLine(line)) {
      if (c.ch === ' ') {
        row.append(h('span.hw-gap'));
        rnd(); rnd(); rnd(); rnd();
        continue;
      }
      const paper = PAPERS[Math.floor(rnd() * PAPERS.length)];
      const font = FONTS[Math.floor(rnd() * FONTS.length)];
      const tilt = (rnd() * 10 - 5).toFixed(1);
      const nudge = (rnd() * 4 - 2).toFixed(1);
      const s = h('span.hw-scrap.' + font + (c.secret ? '.secret' : ''), {}, c.ch);
      if (!c.secret) s.style.background = paper;
      s.style.transform = `translateY(${nudge}px) rotate(${tilt}deg)`;
      if (c.secret) secrets.push(s);
      row.append(s);
    }
    note.append(row);
  }
  const parchment = h('div.hw-parchment.hidden', {}, note);

  const input = h('input.text-input.hw-input', {
    type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false',
    placeholder: 'The hidden word is…', 'aria-label': 'The hidden word is…', enterkeyhint: 'go',
  });
  const reply = h('div.hw-reply');
  const form = h('form.code-form.hidden', {
    onsubmit: (e: Event) => {
      e.preventDefault();
      if (done) return;
      if (normaliseAnswer(input.value) === normaliseAnswer(cfg.answer)) win();
      else {
        ctx.sfx.play('bad');
        shake(input);
        reply.innerHTML = '';
        reply.append(pipSays(["Hmm, that's not it. Look at the letters again."], { pose: 'thinking', compact: true }));
      }
    },
  }, h('div.code-row', {}, input, h('button.btn.primary', { type: 'submit' }, 'Check')), reply);
  const word = h('div.hw-word');

  root.append(parchment, word, form, sea);

  const open = () => {
    if (!parchment.classList.contains('hidden')) return;
    ctx.sfx.play('tap');
    bottle.classList.add('popped');
    t.later(() => {
      sea.classList.add('hidden');
      parchment.classList.remove('hidden');
      form.classList.remove('hidden');
      requestAnimationFrame(() => parchment.classList.add('open'));
    }, ctx.reducedMotion ? 0 : 350);
  };
  bottle.addEventListener('click', open);

  const setEasy = (on: boolean) => note.classList.toggle('easy', on);
  setEasy(ctx.easyMode);

  function win() {
    if (done) return;
    done = true;
    open();
    form.classList.add('hidden');
    note.classList.add('solved');
    // the seven red scraps line up as the word
    word.innerHTML = '';
    secrets.forEach((s, i) => {
      const c = h('span.hw-scrap.secret.font-head', {}, s.textContent ?? '');
      c.style.animationDelay = `${i * 90}ms`;
      word.append(c);
    });
    ctx.sfx.play('good');
    t.later(() => ctx.complete(), ctx.reducedMotion ? 300 : 1500);
  }

  return {
    setEasyMode: setEasy,
    finishNow: win,
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('adv-game', 'hw');
    },
  };
};

function bottleSvg(): string {
  return `<svg viewBox="0 0 120 60" width="140" height="70" aria-hidden="true">
    <g class="hw-bottle-body">
      <rect class="hw-cork" x="96" y="23" width="14" height="14" rx="3" fill="#A0673A"/>
      <path d="M10 18 Q4 18 4 30 Q4 42 10 42 L70 42 Q80 42 86 36 L96 34 L96 26 L86 24 Q80 18 70 18Z" fill="#3C6E78" stroke="#8FD3C8" stroke-width="3"/>
      <rect x="22" y="24" width="40" height="12" rx="6" fill="#F3E3B5"/>
      <path d="M28 30 H56" stroke="#5B3A1E" stroke-width="2"/>
    </g>
  </svg>`;
}
