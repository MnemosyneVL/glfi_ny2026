import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { spriteSvg } from '../../art/sprite';
import { timerBag } from '../adventure/shared';
import { CELL_KEYS, reindeerCell, reindeerPicture } from './art';
import { GAP, N, nextMove, pictureSolved, shuffle, slide, type State } from './logic';

// Day 22: Slide Puzzle (design/puzzles/days20-24.md).

interface Cfg { size: number; shuffleMoves: number; minDistance: number }

export const createSlide: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('sl');
  let easy = ctx.easyMode;
  let done = false;
  let moves = 0;
  let state: State = shuffle(Math.random, cfg.shuffleMoves ?? 60, cfg.minDistance ?? 12);

  const size = Math.min(343, (root.clientWidth || 375) - 32);
  const cell = size / N;
  const guide = h('div.sl-guide', { html: spriteSvg(reindeerPicture, 72) });
  const counter = h('p.sl-count');
  const hintBtn = h('button.btn.small.sl-hint', { type: 'button', onclick: () => showMove() }, 'Show me a move');
  const board = h('div.sl-board');
  board.style.width = board.style.height = `${size}px`;
  const tiles: HTMLButtonElement[] = [];
  for (let id = 0; id < 8; id++) {
    const b = h('button.sl-tile', { type: 'button', 'aria-label': `Tile ${id + 1}`, html: spriteSvg(reindeerCell(id % N, Math.floor(id / N)), cell) });
    b.append(h('span.sl-num', {}, String(id + 1)));
    b.style.width = b.style.height = `${cell}px`;
    b.addEventListener('click', () => tap(id));
    tiles.push(b);
    board.append(b);
  }
  const ninth = h('div.sl-ninth', { html: spriteSvg(reindeerCell(2, 2), cell) });
  Object.assign(ninth.style, { width: `${cell}px`, height: `${cell}px`, left: `${2 * cell}px`, top: `${2 * cell}px` });
  const glow = h('div.sl-glow');
  // the nose sits at (23.5, 27.5) of the 48 x 48 picture
  Object.assign(glow.style, { left: `${(23.5 / 48) * size - 30}px`, top: `${(27.5 / 48) * size - 30}px` });
  board.append(ninth, glow);
  root.append(h('div.sl-top', {}, guide, h('div', {}, counter, hintBtn)), board);

  function paint() {
    state.forEach((tile, pos) => {
      if (tile === GAP) return;
      tiles[tile].style.transform = `translate(${(pos % N) * cell}px, ${Math.floor(pos / N) * cell}px)`;
    });
    counter.textContent = `Moves: ${moves}`;
    root.classList.toggle('easy', easy);
    hintBtn.classList.toggle('hidden', !easy || done);
  }

  function tap(tile: number) {
    if (done) return;
    const next = slide(state, state.indexOf(tile));
    if (!next) return;
    state = next;
    moves++;
    tiles.forEach((b) => b.classList.remove('pulse'));
    ctx.sfx.play('tap');
    paint();
    if (pictureSolved(state, CELL_KEYS)) finish();
  }

  function showMove() {
    if (done) return;
    const c = nextMove(state);
    tiles.forEach((b) => b.classList.remove('pulse'));
    if (c >= 0) {
      const b = tiles[state[c]];
      void b.offsetWidth;
      b.classList.add('pulse');
    }
  }

  function finish() {
    if (done) return;
    done = true;
    paint();
    t.later(() => {
      ninth.classList.add('in');
      t.later(() => {
        glow.classList.add('on');
        ctx.sfx.play('good');
        t.later(() => ctx.complete(), ctx.reducedMotion ? 400 : 1300);
      }, ctx.reducedMotion ? 100 : 500);
    }, 250);
  }

  paint();
  return {
    setEasyMode(on: boolean) { easy = on; paint(); },
    finishNow() {
      if (done) return;
      state = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      finish();
    },
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('sl', 'easy');
    },
  };
};
