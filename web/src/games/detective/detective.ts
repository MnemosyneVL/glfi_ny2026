import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { pipSays } from '../../ui/widgets';
import { spriteSvg } from '../../art/sprite';
import { timerBag } from '../adventure/shared';
import { clueSprites, elfSprites } from './art';
import { accuse, lookedAroundEnough, type DetectiveConfig, type Suspect } from './logic';

// Day 12: The Case of the Missing Cookies (design/puzzles/days12-15.md).

export const createDetective: GameFactory = (ctx) => {
  const cfg = ctx.config as DetectiveConfig;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('dt');
  let done = false;
  const cluesSeen = new Set<string>();
  const spokenTo = new Set<string>();
  const answered: Record<string, Set<number>> = {};

  // ---- in-game sheet (inside the game root) ----
  const sheetBody = h('div.dt-sheet-body');
  const sheetTitle = h('h2', {});
  const closeBtn = h('button.icon-btn', { type: 'button', 'aria-label': 'Close', onclick: () => closeSheet() }, '✕');
  const sheet = h('div.dt-sheet', { role: 'dialog', 'aria-modal': 'true' }, h('div.sheet-head', {}, sheetTitle, closeBtn), sheetBody);
  const backdrop = h('div.dt-backdrop.hidden', { onclick: (e: Event) => { if (e.target === backdrop) closeSheet(); } }, sheet);
  const openSheet = (title: string) => {
    sheetTitle.textContent = title;
    sheetBody.innerHTML = '';
    backdrop.classList.remove('hidden');
    ctx.sfx.play('tap');
  };
  const closeSheet = () => backdrop.classList.add('hidden');

  // ---- the board ----
  const notes = h('div.card.dt-notes.hidden', {}, h('p.dt-notes-title', {}, 'Case notes'), h('p', {}, cfg.caseNotes));
  const suspectCards = cfg.suspects.map((s) => {
    const b = h('button.dt-card', { type: 'button', onclick: () => openSuspect(s) },
      h('span.dt-portrait', { html: spriteSvg(elfSprites[s.id], 56) }),
      h('span.dt-name', {}, s.name),
      h('span.dt-job', {}, s.job),
      h('span.dt-tick', { 'aria-hidden': 'true' }, '✓'),
    );
    return b;
  });
  const clueCards = cfg.clues.map((c) =>
    h('button.dt-card.dt-clue', { type: 'button', onclick: () => openClue(c.id) },
      h('span.dt-icon', { html: spriteSvg(clueSprites[c.icon], 40) }),
      h('span.dt-name', {}, c.title),
      h('span.dt-tick', { 'aria-hidden': 'true' }, '✓'),
    ),
  );
  root.append(
    notes,
    h('p.dt-row-title', {}, 'Suspects'),
    h('div.dt-row.three', {}, ...suspectCards),
    h('p.dt-row-title', {}, 'Clues'),
    h('div.dt-row.four', {}, ...clueCards),
    h('button.btn.primary.big', { type: 'button', onclick: () => openAccuse() }, 'Accuse someone'),
    backdrop,
  );

  function openClue(id: string) {
    const c = cfg.clues.find((x) => x.id === id)!;
    cluesSeen.add(id);
    clueCards[cfg.clues.indexOf(c)].classList.add('seen');
    openSheet(c.title);
    sheetBody.append(
      h('div.dt-big', { html: spriteSvg(clueSprites[c.icon], 80) }),
      h('p.dt-clue-text', {}, c.text),
    );
  }

  function openSuspect(s: Suspect) {
    suspectCards[cfg.suspects.indexOf(s)].classList.add('seen');
    openSheet(`${s.name}, ${s.job}`);
    const got = (answered[s.id] ??= new Set());
    // each question with its answer bubble under it; answers already heard stay visible
    const items = s.questions.map((q, i) => {
      const bubble = h('div.bubble.dt-bubble' + (got.has(i) ? '' : '.hidden'), {}, h('p.bubble-text', {}, q.a));
      const btn = h('button.btn.small.dt-q' + (got.has(i) ? '.asked' : ''), {
        type: 'button',
        onclick: () => {
          got.add(i);
          spokenTo.add(s.id);
          btn.classList.add('asked');
          bubble.classList.remove('hidden');
          ctx.sfx.play('tap');
        },
      }, q.q);
      return h('div.dt-qa', {}, btn, bubble);
    });
    sheetBody.append(h('div.dt-big', { html: spriteSvg(elfSprites[s.id], 80) }), ...items);
  }

  function openAccuse() {
    openSheet('Who did it?');
    const reply = h('div.dt-reply');
    if (!lookedAroundEnough(cfg, cluesSeen, spokenTo)) {
      reply.append(pipSays([cfg.tooEarly], { pose: 'shocked', compact: true }));
    }
    const names = cfg.suspects.map((s) =>
      h('button.btn.dt-accuse', { type: 'button', onclick: () => doAccuse(s, reply) },
        h('span.dt-portrait', { html: spriteSvg(elfSprites[s.id], 36) }), s.name),
    );
    sheetBody.append(reply, h('div.stack', {}, ...names));
  }

  function doAccuse(s: Suspect, reply: HTMLElement) {
    if (done) return;
    const r = accuse(cfg, s.id);
    reply.innerHTML = '';
    if (!r.correct) {
      ctx.sfx.play('bad');
      reply.append(pipSays([r.reply], { pose: 'thinking', compact: true }));
      return;
    }
    win(reply);
  }

  function win(reply?: HTMLElement) {
    if (done) return;
    done = true;
    const culprit = cfg.suspects.find((s) => s.id === cfg.culprit)!;
    if (!reply) {
      openSheet('Who did it?');
      reply = h('div.dt-reply');
      sheetBody.append(reply);
    }
    reply.innerHTML = '';
    reply.append(h('div.pip-says.compact.dt-confess', {},
      h('span.dt-portrait', { html: spriteSvg(elfSprites[culprit.id], 56) }),
      h('div.bubble', {}, h('p.bubble-text', {}, cfg.confession)),
    ));
    sheetBody.querySelectorAll('.dt-accuse').forEach((b) => ((b as HTMLButtonElement).disabled = true));
    ctx.sfx.play('good');
    t.later(() => { closeSheet(); ctx.complete(); }, ctx.reducedMotion ? 600 : 2200);
  }

  const setEasy = (on: boolean) => notes.classList.toggle('hidden', !on);
  setEasy(ctx.easyMode);

  return {
    setEasyMode: setEasy,
    finishNow: () => win(),
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('dt');
    },
  };
};
