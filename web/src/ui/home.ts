import { entries, entryRoute } from '../content/entries';
import { config } from '../content/config';
import { motifSvg } from '../art/motifs';
import { sfx } from '../audio/sfx';
import { entryScore, baseFor } from '../state/scoring';
import { isBefore, shortDate, today } from '../state/clock';
import { h, line } from './dom';
import { go, muteButton, real, scoreChip } from './app';
import { pipSays } from './widgets';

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
  let pipLine: string;
  let pose: 'happy' | 'shocked' | 'thinking' | 'cheering' = 'happy';
  if (flash) {
    pipLine = flash;
    pose = 'shocked';
    flash = null;
  } else if (p >= entries.length) {
    pipLine = line('homeDone');
    pose = 'cheering';
  } else if (!isBefore(t, cur.date)) {
    pipLine = line('homeNew');
  } else {
    pipLine = line('homeIdle');
  }

  const header = h('header.topbar.home-bar', {},
    h('h1.app-title', {}, "Pip's Advent", h('br'), 'Party'),
    scoreChip(st),
    muteButton(),
  );

  // Grand Adventure tile
  const chaptersSolved = Math.min(p, 5);
  const advCurrent = p < 5;
  const pips = h('div.chapter-pips', {});
  for (let i = 0; i < 5; i++) {
    pips.append(h('span.cpip' + (i < p ? '.solved' : i === p ? '.current' : ''), { title: entries[i].title }, String(i + 1)));
  }
  const tokens = h('div.tokens', { 'aria-label': `${chaptersSolved * 2} of 10 candy tokens` });
  for (let i = 0; i < 10; i++) tokens.append(h('span.token' + (i < chaptersSolved * 2 ? '.got' : ''), {}));
  const advTarget = entries[advCurrent ? p : 4];
  const adv = h('button.tile.adventure' + (advCurrent ? '.current' : '.solved'), {
    onclick: () => { sfx.play('tap'); go(entryRoute(advTarget)); },
  },
    h('div.adv-head', {}, h('span.adv-days', {}, 'Days 1–10'), h('span.adv-title', {}, 'The Great Candy Heist')),
    pips,
    tokens,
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
  if (p >= entries.length) {
    buttons.append(h('button.btn.primary.big', { onclick: () => go('#/results') }, 'See your results'));
  }
  buttons.append(
    h('div.row', {},
      h('button.btn', { onclick: () => go('#/save') }, 'Save code'),
      h('button.btn', { onclick: () => go('#/how') }, 'How to play'),
    ),
  );

  root.append(header, h('main.page', {}, pipSays([pipLine], { pose }), adv, grid, buttons));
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
    go('#/');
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
