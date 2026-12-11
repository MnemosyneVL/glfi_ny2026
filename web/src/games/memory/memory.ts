import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { spriteSvg } from '../../art/sprite';
import { timerBag } from '../adventure/shared';
import { FACE_IDS, faceSprites, treeCell } from './art';
import { allSolved, clearMiss, earnsBonus, makeDeck, newState, tap } from './logic';

// Day 15: Memory Match; the solved cards' backs build a tree (design/puzzles/days12-15.md).

interface Cfg { pairs: number; bonusMaxMisses: number }

export const createMemory: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('mm');
  let easy = ctx.easyMode;
  let peeking = false;
  let done = false;

  const st = newState(makeDeck(FACE_IDS, cfg.pairs ?? 8, Math.random));
  const pairsEl = h('span');
  const missesEl = h('span');
  const hud = h('div.mm-hud', {}, pairsEl, missesEl);
  const grid = h('div.mm-grid');
  const cards = st.faces.map((face, i) => {
    const front = h('div.mm-side.mm-front.mm-cover'); // face-down cover, later the picture
    const back = h('div.mm-side.mm-back', { html: spriteSvg(faceSprites[face], 48) });
    const inner = h('div.mm-inner', {}, front, back);
    const el = h('button.mm-card', { type: 'button', 'aria-label': `Card ${i + 1}` }, inner);
    el.addEventListener('click', () => onTap(i));
    grid.append(el);
    return { el, front };
  });
  root.append(hud, grid);

  const paintHud = () => {
    pairsEl.textContent = `Pairs ${st.solved.filter(Boolean).length / 2} / ${cfg.pairs}`;
    missesEl.textContent = `Misses ${st.misses}`;
  };
  const setUp = (i: number, up: boolean) => cards[i].el.classList.toggle('up', up);
  const showPicture = (i: number) => {
    const c = cards[i];
    c.front.classList.remove('mm-cover');
    c.front.classList.add('mm-pic');
    c.front.innerHTML = spriteSvg(treeCell(i % 4, Math.floor(i / 4)), 80);
    c.el.classList.add('solved');
    setUp(i, false); // flip back over, now showing the picture
  };

  function onTap(i: number) {
    if (done || peeking) return;
    const r = tap(st, i);
    if (r === 'ignored') return;
    setUp(i, true);
    ctx.sfx.play('tap');
    if (r === 'match') {
      const pair = st.faces.map((f, k) => (f === st.faces[i] ? k : -1)).filter((k) => k >= 0);
      pair.forEach((k) => cards[k].el.classList.add('pulse'));
      ctx.sfx.play('snap');
      paintHud();
      t.later(() => {
        pair.forEach(showPicture);
        if (allSolved(st)) finish();
      }, 500);
    } else if (r === 'miss') {
      paintHud();
      const shown = [...st.up];
      t.later(() => {
        shown.forEach((k) => setUp(k, false));
        clearMiss(st);
      }, easy ? 1800 : 900);
    }
  }

  function finish() {
    if (done) return;
    done = true;
    t.later(() => {
      grid.classList.add('joined');
      ctx.sfx.play('good');
      t.later(() => ctx.complete({ bonus: earnsBonus(st.misses, cfg.bonusMaxMisses) }), ctx.reducedMotion ? 400 : 1400);
    }, 300);
  }

  function setEasy(on: boolean) {
    const was = easy;
    easy = on;
    if (!on || was || done) return;
    // everything unsolved face up for 4 seconds, then back
    peeking = true;
    st.faces.forEach((_, k) => { if (!st.solved[k]) setUp(k, true); });
    t.later(() => {
      st.faces.forEach((_, k) => { if (!st.solved[k] && !st.up.includes(k)) setUp(k, false); });
      peeking = false;
    }, 4000);
  }

  paintHud();
  if (ctx.easyMode) { easy = false; setEasy(true); }

  return {
    setEasyMode: setEasy,
    finishNow() {
      if (done) return;
      st.solved = st.solved.map(() => true);
      st.up = [];
      st.faces.forEach((_, k) => showPicture(k));
      paintHud();
      finish();
    },
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('mm');
    },
  };
};
