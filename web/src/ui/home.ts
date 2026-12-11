import { entries, entryRoute } from '../content/entries';
import { config } from '../content/config';
import { motifSvg } from '../art/motifs';
import { sfx } from '../audio/sfx';
import { entryScore, baseFor } from '../state/scoring';
import { isBefore, shortDate, today } from '../state/clock';
import { h, line } from './dom';
import { go, muteButton, real, scoreChip } from './app';
import { pipSays } from './widgets';
import { mapCaption, treasureMapEl } from './treasuremap';

let flash: string | null = null;

/** A Pip line to show once on the next home render (e.g. "Not yet!"). */
export function flashHome(text: string) {
  flash = text;
}

export function renderHome(root: HTMLElement) {
  const st = real.state;
  if (!st.local.started) return renderFirstVisit(root);

  const p = st.progress;
  const cur = entries[p];
  const t = today();

  // Now card (engine spec 10.2): one sentence, one button.
  let pipLine: string;
  let pose: 'happy' | 'shocked' | 'thinking' | 'cheering' = 'happy';
  let nowText: string;
  let nowBtn: HTMLElement;
  if (p >= entries.length) {
    pipLine = line('homeDone');
    pose = 'cheering';
    nowText = 'You finished the whole calendar!';
    nowBtn = h('div.stack', {},
      h('button.btn.primary.big', { onclick: () => go('#/results') }, 'See your results'),
      h('p.muted.center.now-replay', {}, 'Every game is still here. Tap any day to play it again.'),
    );
  } else if (p < 5) {
    pipLine = line('homeHunt');
    nowText = `Next stop on the treasure trail: ${cur.stop?.name ?? cur.title}.`;
    nowBtn = h('button.btn.primary.big', { onclick: () => { sfx.play('tap'); go(entryRoute(cur)); } }, p === 0 ? 'Start the hunt' : 'Continue the hunt');
  } else if (!isBefore(t, cur.date)) {
    pipLine = line('homeNew');
    nowText = `Day ${cur.number} is ready!`;
    nowBtn = h('button.btn.primary.big', { onclick: () => { sfx.play('tap'); go(entryRoute(cur)); } }, `Play Day ${cur.number}`);
  } else {
    pipLine = line('homeWait');
    nowText = `That's everything for today. Day ${cur.number} opens on ${shortDate(cur.date)}.`;
    nowBtn = config.strictDates
      ? h('span')
      : h('button.btn.small.now-early', { onclick: () => { sfx.play('tap'); go(entryRoute(cur)); } }, 'Play it early');
  }
  if (flash) {
    pipLine = flash;
    pose = 'shocked';
    flash = null;
  }
  const nowCard = h('section.card.now-card', {}, h('p.now-text', {}, nowText), nowBtn);

  const header = h('header.topbar.home-bar', {},
    h('h1.app-title', {}, "Pip's Advent", h('br'), 'Party'),
    scoreChip(st),
    muteButton(),
  );

  // Treasure map tile (engine spec 10.3)
  const solvedCh = Math.min(p, 5);
  const advTarget = entries[p < 5 ? p : 4];
  const adv = h('button.tile.map-tile' + (p < 5 ? '.current-map' : ''), {
    'aria-label': `The Hunt for Frostbeard's Treasure. ${mapCaption(solvedCh)}`,
    onclick: (ev: Event) => {
      sfx.play('tap');
      // a reached stop opens that chapter's result (engine spec 13); anywhere else opens the current chapter
      const stop = (ev.target as Element).closest?.('[data-chapter]');
      const n = stop ? Number(stop.getAttribute('data-chapter')) : 0;
      go(n && n <= solvedCh ? entryRoute(entries[n - 1]) : entryRoute(advTarget));
    },
  },
    h('span.map-days', {}, 'Days 1–10'),
    h('span.map-title', {}, "The Hunt for Frostbeard's Treasure"),
    treasureMapEl(solvedCh),
    h('span.map-caption', {}, mapCaption(solvedCh)),
  );

  // Day tiles
  const grid = h('div.day-grid', {});
  entries.forEach((e, i) => {
    if (e.kind !== 'day') return;
    const solved = i < p;
    const current = i === p;
    const waiting = current && config.strictDates && isBefore(t, e.date);
    if (solved) {
      const pts = entryScore(baseFor(e), st.entries[e.id], true);
      grid.append(h('button.tile.day.solved', {
        'aria-label': `Day ${e.number}, solved, ${pts} points`,
        onclick: () => { sfx.play('tap'); go(entryRoute(e)); },
      }, h('span.day-num', {}, String(e.number)), h('span.day-icon', { html: motifSvg(e.motif!.id, 28) }), h('span.day-pts', {}, `${pts}`)));
    } else if (current && !waiting) {
      grid.append(h('button.tile.day.current', {
        'aria-label': `Day ${e.number}, play now`,
        onclick: () => { sfx.play('tap'); go(entryRoute(e)); },
      }, h('span.day-num', {}, String(e.number)), h('span.day-play', {}, 'Play')));
    } else if (waiting) {
      grid.append(h('div.tile.day.locked.waiting', { 'aria-label': `Day ${e.number} opens on ${shortDate(e.date)}` },
        h('span.day-num', {}, String(e.number)), h('span.day-opens', {}, `opens ${shortDate(e.date)}`)));
    } else {
      grid.append(h('div.tile.day.locked', { 'aria-label': `Day ${e.number}, locked` },
        h('span.day-num', {}, String(e.number)), h('span.day-lock', { 'aria-hidden': 'true' }, '🔒')));
    }
  });

  const buttons = h('div.stack.home-buttons', {});
  buttons.append(
    h('div.row', {},
      h('button.btn', { onclick: () => go('#/save') }, 'Save code'),
      h('button.btn', { onclick: () => go('#/how') }, 'How to play'),
    ),
  );

  root.append(header, h('main.page', {}, pipSays([pipLine], { pose }), nowCard, adv, grid, buttons));
}

function renderFirstVisit(root: HTMLElement) {
  const codeIn = h('input.text-input', {
    type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false',
    placeholder: 'XXXX-XXXX-XXXX-XXXX-XXXX-XXXX', 'aria-label': 'Save code',
  });
  const loadForm = h('form.stack.hidden', {
    onsubmit: (e: Event) => {
      e.preventDefault();
      const v = codeIn.value.trim();
      if (v) go(`#/load/${encodeURIComponent(v)}`);
    },
  }, codeIn, h('button.btn.primary', { type: 'submit' }, 'Load my game'));

  const newGame = () => {
    sfx.play('good');
    real.state.local.started = true;
    real.commit();
    go(real.state.local.introSeen ? '#/' : '#/intro');
  };

  root.append(
    h('header.topbar.home-bar', {}, h('h1.app-title', {}, "Pip's Advent", h('br'), 'Party'), muteButton()),
    h('main.page.first-visit', {},
      pipSays([line('firstVisit')], { pose: 'cheering', size: 112 }),
      h('p.lead', {}, 'New here, or have you played before?'),
      h('div.stack', {},
        h('button.btn.primary.big', { onclick: newGame }, 'New game'),
        h('button.btn', {
          onclick: () => { loadForm.classList.remove('hidden'); codeIn.focus(); },
        }, 'I have a save code'),
        loadForm,
      ),
    ),
  );
}
