import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { pipSays } from '../../ui/widgets';
import { spriteSvg } from '../../art/sprite';
import { motifSprites } from '../../art/motifs';
import { elfSprites } from '../detective/art';
import { timerBag } from '../adventure/shared';
import { COLOURS, giftSprites, stockingSprite } from './art';
import { checkAnswer, type Assignment, type LogicConfig } from './logic';

// Day 20: Elf Logic (design/puzzles/days20-24.md).

export const createLogic: GameFactory = (ctx) => {
  const cfg = ctx.config as LogicConfig;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('lg');
  let easy = ctx.easyMode;
  let done = false;
  let lastWrong: string[] = [];
  const answer: Record<string, Assignment> = {};

  const rows = cfg.elves.map((elf) => {
    answer[elf.id] = {};
    const colourChips = cfg.colours.map((c) => {
      const b = h('button.lg-chip.lg-colour', { type: 'button', 'aria-label': `${elf.name}: ${c} stocking`, html: spriteSvg(stockingSprite(c), 30) });
      b.style.setProperty('--chip', COLOURS[c]);
      b.addEventListener('click', () => pick(elf.id, 'colour', c));
      b.dataset.v = c;
      return b;
    });
    const giftChips = cfg.gifts.map((g) => {
      const b = h('button.lg-chip.lg-gift', { type: 'button', 'aria-label': `${elf.name}: ${g.label}` },
        h('span', { html: spriteSvg(giftSprites[g.id], 24) }), h('span.lg-gift-word', {}, g.label));
      b.addEventListener('click', () => pick(elf.id, 'gift', g.id));
      b.dataset.v = g.id;
      return b;
    });
    const row = h('div.lg-row', {},
      h('div.lg-elf', {}, h('span', { html: spriteSvg(elfSprites[elf.id], 44) }), h('span.lg-name', {}, elf.name)),
      h('div.lg-pickers', {}, h('div.lg-chips', {}, ...colourChips), h('div.lg-chips', {}, ...giftChips)),
    );
    return { elf, row, colourChips, giftChips };
  });

  const extra = h('li.lg-extra', {}, cfg.extraClue);
  const clues = h('ol.lg-clues', {}, ...cfg.clues.map((c) => h('li', {}, c)), extra);
  const reply = h('div.lg-reply');
  const check = h('button.btn.primary.big', { type: 'button', onclick: () => onCheck() }, 'Check');
  const finale = h('div.lg-finale.hidden');
  root.append(...rows.map((r) => r.row), h('div.card.lg-clue-card', {}, h('p.lg-clue-title', {}, 'Clues'), clues), check, reply, finale);

  function paint() {
    for (const r of rows) {
      const a = answer[r.elf.id];
      r.colourChips.forEach((b) => b.classList.toggle('on', b.dataset.v === a.colour));
      r.giftChips.forEach((b) => b.classList.toggle('on', b.dataset.v === a.gift));
      r.row.classList.toggle('wrong', easy && lastWrong.includes(r.elf.id));
    }
    extra.classList.toggle('hidden', !easy);
  }

  function pick(elf: string, key: 'colour' | 'gift', v: string) {
    if (done) return;
    answer[elf][key] = v;
    lastWrong = lastWrong.filter((e) => e !== elf);
    ctx.sfx.play('tap');
    paint();
  }

  function onCheck() {
    if (done) return;
    const r = checkAnswer(cfg, answer);
    reply.innerHTML = '';
    if (r.kind === 'right') return win();
    ctx.sfx.play('bad');
    const text = r.kind === 'unset'
      ? 'Give every elf a stocking and a gift first.'
      : r.kind === 'duplicate'
        ? 'Each colour and each gift is used exactly once.'
        : `${r.right} of 3 elves are right. Read the clues again!`;
    lastWrong = r.kind === 'wrong' ? r.wrongElves : [];
    reply.append(pipSays([text], { pose: 'thinking', compact: true }));
    paint();
  }

  function win() {
    if (done) return;
    done = true;
    for (const e of cfg.elves) answer[e.id] = { ...cfg.solution[e.id] };
    lastWrong = [];
    paint();
    // the three stockings hang in a row with their gifts, then merge into one big stocking
    const hung = cfg.elves.map((e) => h('div.lg-hung', {},
      h('span.lg-hung-gift', { html: spriteSvg(giftSprites[cfg.solution[e.id].gift], 28) }),
      h('span', { html: spriteSvg(stockingSprite(cfg.solution[e.id].colour), 56) })));
    const big = h('div.lg-big', { html: spriteSvg(motifSprites.stocking, 112) });
    finale.innerHTML = '';
    finale.append(h('div.lg-line', {}, ...hung), big);
    finale.classList.remove('hidden');
    check.classList.add('hidden');
    t.later(() => finale.classList.add('merge'), ctx.reducedMotion ? 100 : 900);
    ctx.sfx.play('good');
    requestAnimationFrame(() => finale.scrollIntoView({ block: 'nearest' }));
    t.later(() => ctx.complete(), ctx.reducedMotion ? 600 : 2200);
  }

  paint();
  return {
    setEasyMode(on: boolean) { easy = on; paint(); },
    finishNow: win,
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('lg');
    },
  };
};
