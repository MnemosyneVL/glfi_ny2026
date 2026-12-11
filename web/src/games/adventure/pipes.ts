import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { flow, generateBoard, isSolvedRotation, type Kind } from './pipes-logic';
import { timerBag } from './shared';

// A2: hot-cocoa pipes to thaw the boathouse door (design/puzzles/adventure.md, section 3).

interface Cfg { cols: number; rows: number; seed: number }

const PIPE_PATHS: Record<Kind, string> = {
  // drawn for rotation 0 in a 0..100 box; openings N/S, N/E, N/E/S
  straight: 'M50 0 V100',
  elbow: 'M50 0 V50 H100',
  tee: 'M50 0 V100 M50 50 H100',
};

export const createPipes: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const board = generateBoard(cfg.cols ?? 5, cfg.rows ?? 5, cfg.seed ?? 1);
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('adv-game', 'pipes');
  let easy = ctx.easyMode;
  let done = false;
  let busy = false; // finishing animation running
  const turns = board.cells.map((c) => c.rot); // cumulative quarter turns, for smooth CSS spin

  const door = h('div.pipes-door', { html: doorSvg() });
  const grid = h('div.pipes-grid');
  grid.style.gridTemplateColumns = `repeat(${board.cols}, var(--tile))`;
  const tiles = board.cells.map((cell, i) => {
    const b = h('button.pipe-tile', { type: 'button', 'aria-label': `Pipe ${i + 1}` });
    b.innerHTML = `<svg viewBox="0 0 100 100" class="pipe-svg"><path class="pipe-main" d="${PIPE_PATHS[cell.kind]}"/><path class="pipe-stripe" d="${PIPE_PATHS[cell.kind]}"/><circle class="pipe-hub" cx="50" cy="50" r="13"/></svg><span class="rivet"></span>`;
    b.addEventListener('click', () => turn(i));
    grid.append(b);
    return b;
  });
  const kettle = h('div.pipes-kettle', { html: kettleSvg(), 'aria-hidden': 'true' });
  const valve = h('div.pipes-valve', { html: valveSvg(), 'aria-hidden': 'true' });
  const field = h('div.pipes-field', {}, kettle, grid, valve);
  root.append(door, field);

  // size tiles: at least 56 px, the grid plus kettle and valve fit the width
  const w = (root.clientWidth || 375) - 32 - 2 * 30;
  const tile = Math.max(56, Math.min(64, Math.floor(w / board.cols)));
  root.style.setProperty('--tile', `${tile}px`);

  function paint() {
    const { filled, solved } = flow(board);
    board.cells.forEach((_, i) => {
      const el = tiles[i];
      el.style.setProperty('--rot', `${turns[i] * 90}deg`);
      el.classList.toggle('filled', filled.has(i));
      const onPath = board.path.includes(i);
      el.classList.toggle('marked', easy && onPath);
      el.classList.toggle('locked', easy && onPath && isSolvedRotation(board, i));
    });
    valve.classList.toggle('filled', solved);
    return solved;
  }

  function turn(i: number) {
    if (done || busy) return;
    if (easy && board.path.includes(i) && isSolvedRotation(board, i)) return;
    board.cells[i].rot = (board.cells[i].rot + 1) % 4;
    turns[i]++;
    ctx.sfx.play('tap');
    if (paint()) finish();
  }

  function finish() {
    if (done) return;
    done = true;
    t.later(() => {
      door.classList.add('open');
      ctx.sfx.play('good');
      t.later(() => ctx.complete(), ctx.reducedMotion ? 300 : 1400);
    }, ctx.reducedMotion ? 0 : 350);
  }

  function solve() {
    if (done || busy) return;
    busy = true;
    const todo = board.path.filter((i) => !isSolvedRotation(board, i));
    const step = (k: number) => {
      if (k >= todo.length) {
        busy = false;
        if (paint()) finish();
        return;
      }
      const i = todo[k];
      while (!isSolvedRotation(board, i)) {
        board.cells[i].rot = (board.cells[i].rot + 1) % 4;
        turns[i]++;
      }
      ctx.sfx.play('tap');
      paint();
      t.later(() => step(k + 1), ctx.reducedMotion ? 0 : 120);
    };
    step(0);
  }

  paint();
  return {
    setEasyMode(on: boolean) { easy = on; paint(); },
    finishNow: solve,
    solve,
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('adv-game', 'pipes');
      root.style.removeProperty('--tile');
    },
  };
};

function doorSvg(): string {
  return `<svg viewBox="0 0 200 110" width="200" height="110" aria-hidden="true">
    <rect x="40" y="10" width="120" height="100" fill="#3A2414"/>
    <g class="door-compass">
      <circle cx="100" cy="62" r="26" fill="#C9973B" stroke="#8A6420" stroke-width="4"/>
      <circle cx="100" cy="62" r="19" fill="#F3E3B5"/>
      <path d="M100 46 L106 62 L100 78 L94 62Z" fill="#E5484D"/>
      <path d="M100 62 L106 62 L100 78 L94 62Z" fill="#5B3A1E"/>
    </g>
    <g class="door-leaf">
      <rect x="40" y="10" width="120" height="100" fill="#8A5A3B"/>
      <path d="M40 35 H160 M40 60 H160 M40 85 H160" stroke="#6E4226" stroke-width="4"/>
      <path d="M70 10 V110 M100 10 V110 M130 10 V110" stroke="#6E4226" stroke-width="2" opacity="0.5"/>
      <circle cx="145" cy="62" r="5" fill="#F2C14E"/>
    </g>
    <g class="door-ice">
      <rect x="34" y="4" width="132" height="106" rx="6" fill="#BFE3FF" opacity="0.4"/>
      <path d="M50 20 L70 40 M120 15 L110 45 M140 70 L155 95 M60 80 L80 95" stroke="#F4F6FB" stroke-width="3" opacity="0.8"/>
    </g>
    <path d="M30 6 L170 6" stroke="#F4F6FB" stroke-width="8" stroke-linecap="round"/>
  </svg>`;
}

function kettleSvg(): string {
  return `<svg viewBox="0 0 30 40" width="30" height="40"><path d="M4 16 Q4 10 15 10 Q26 10 26 16 V34 H4Z" fill="#E5484D"/><rect x="11" y="6" width="8" height="5" rx="2" fill="#B8323A"/><path d="M26 20 H30" stroke="#8B5A2B" stroke-width="8"/><path d="M10 4 q3 -4 0 -8" stroke="#F4F6FB" stroke-width="2" fill="none" opacity=".7"/></svg>`;
}

function valveSvg(): string {
  return `<svg viewBox="0 0 30 40" width="30" height="40"><path d="M0 20 H12" class="valve-pipe" stroke-width="8"/><circle cx="18" cy="20" r="10" fill="#9AA3C7"/><circle cx="18" cy="20" r="5" class="valve-core"/><path d="M18 8 V2 M10 4 H26" stroke="#9AA3C7" stroke-width="3"/></svg>`;
}
