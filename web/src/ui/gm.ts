import { entries } from '../content/entries';
import { config } from '../content/config';
import { motifSvg } from '../art/motifs';
import { sfx } from '../audio/sfx';
import { baseFor, baseMax, entryScore, rankFor, totalScore, type ScoredSave } from '../state/scoring';
import { decodeSave, decodeMessages, formatCode, normaliseSaveInput } from '../state/savecode';
import { gmSession } from '../state/session';
import { realToday, shortDate } from '../state/clock';
import { freshState, type EntryState } from '../state/store';
import { fillVars, h } from './dom';
import { go, real, renderBanners } from './app';
import { confirmSheet, saveCodeBox, toast } from './widgets';

// Game Master mode (engine spec 6). Not linked from anywhere.

/** Box size as shown in the GM answer key and printable sheet (engine spec 14). */
function boxLabel(size: string | undefined, none: string): string {
  return size === 'XL' ? 'Chest' : size === 'LONG' ? 'Long' : size ?? none;
}

function bar(title: string, back = '#/'): HTMLElement {
  return h('header.topbar.simple-bar', {},
    h('button.icon-btn', { 'aria-label': 'Back', title: 'Back', onclick: () => go(back) }, '⌂'),
    h('h1.bar-heading', {}, title),
    h('span.icon-btn.ghost'),
  );
}

export function renderGmGate(root: HTMLElement, onOk: () => void) {
  const pin = h('input.text-input', { type: 'password', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'PIN', placeholder: 'PIN' });
  const msg = h('p.penalty');
  root.append(bar('Game Master'), h('main.page', {},
    h('p', {}, 'Game Master only. Enter the PIN.'),
    h('form.stack', {
      onsubmit: (e: Event) => {
        e.preventDefault();
        if (pin.value === config.gmPin) {
          gmSession.authed = true;
          sfx.play('good');
          onOk();
        } else {
          sfx.play('bad');
          msg.textContent = 'Wrong PIN.';
          pin.value = '';
        }
      },
    }, pin, h('button.btn.primary', { type: 'submit' }, 'Enter')),
    msg,
  ));
  pin.focus();
}

function saveOf(state = real.state): ScoredSave {
  return { progress: state.progress, entries: entries.map((e) => state.entries[e.id]) };
}

export function inspectTable(save: ScoredSave): HTMLElement {
  const total = totalScore(entries, save);
  const max = baseMax(entries);
  const pct = ((total / max) * 100).toFixed(1);
  return h('div', {},
    h('div.table-wrap', {}, h('table.gm-table', {},
      h('tr', {}, ...['Entry', '✓', 'H', 'W', 'B', 'Pts'].map((t) => h('th', {}, t))),
      ...entries.map((e, i) => {
        const s = save.entries[i];
        const solved = i < save.progress;
        return h('tr' + (i === save.progress ? '.cur' : ''), {},
          h('td', {}, e.id),
          h('td', {}, solved ? '✓' : i === save.progress ? '▶' : ''),
          h('td', {}, String(s.hints)),
          h('td', {}, String(s.wrong)),
          h('td', {}, s.bonus ? '★' : ''),
          h('td', {}, String(entryScore(baseFor(e), s, solved))),
        );
      }),
    )),
    h('p', {}, h('b', {}, `Total ${total}`), ` / ${max} = ${pct} % · projected rank `, h('b', {}, rankFor(total, max))),
  );
}

function section(title: string, open: boolean, ...children: (Node | null)[]): HTMLElement {
  return h('details.gm-section', { open }, h('summary', {}, title), ...children);
}

export function renderGm(root: HTMLElement) {
  const page = h('main.page.gm');
  root.append(bar('Game Master'), page);
  const repaint = () => {
    root.innerHTML = '';
    renderBanners(document.getElementById('banners')!);
    renderGm(root);
  };

  // --- this device ---
  const device = section('This device', true,
    saveCodeBox(real.state),
    inspectTable(saveOf()),
  );

  // --- inspector ---
  const out = h('div');
  const codeIn = h('input.text-input', { type: 'text', autocomplete: 'off', placeholder: 'Paste a save code', 'aria-label': 'Save code to inspect' });
  const inspector = section('Inspect a save code', false,
    h('form.stack', {
      onsubmit: (e: Event) => {
        e.preventDefault();
        out.innerHTML = '';
        const r = decodeSave(codeIn.value);
        if (!r.ok) out.append(h('p.penalty', {}, fillVars(decodeMessages[r.error])));
        else out.append(h('p.mono', {}, formatCode(normaliseSaveInput(codeIn.value))), inspectTable(r.save));
      },
    }, codeIn, h('button.btn', { type: 'submit' }, 'Inspect')),
    out,
  );

  // --- sandbox ---
  const sandbox = section('Sandbox play', false,
    h('p.muted', {}, 'Plays any entry on a throwaway copy. Nothing is saved.'),
    h('div.gm-grid', {}, ...entries.map((e) =>
      h('button.btn.small', { onclick: () => go(`#/gm/play/${e.id}`) }, e.id),
    )),
  );

  // --- date override + unlock all ---
  const dateIn = h('input.text-input', { type: 'date', value: gmSession.dateOverride ?? realToday(), 'aria-label': 'Pretend today is' });
  const unlock = h('input', { type: 'checkbox', checked: gmSession.unlockAll, id: 'gm-unlock' });
  unlock.onchange = () => { gmSession.unlockAll = unlock.checked; repaint(); };
  const time = section('Date and unlocking', false,
    h('label.field', {}, 'Pretend today is…', dateIn),
    h('div.row', {},
      h('button.btn.small', { onclick: () => { if (dateIn.value) { gmSession.dateOverride = dateIn.value; repaint(); } } }, 'Set date'),
      h('button.btn.small', { onclick: () => { gmSession.dateOverride = null; repaint(); } }, 'Use real date'),
    ),
    h('p.muted', {}, gmSession.dateOverride ? `Active: ${shortDate(gmSession.dateOverride)}` : 'Using the real date.'),
    h('label.check', { for: 'gm-unlock' }, unlock, ' Unlock all (open any entry for real play, this browser session only)'),
  );

  // --- edit / grant ---
  const progSel = h('select.text-input', { 'aria-label': 'Progress' },
    ...Array.from({ length: entries.length + 1 }, (_, i) => h('option', { value: String(i), selected: i === real.state.progress }, `${i}${i < entries.length ? ` (current: ${entries[i].id})` : ' (all solved)'}`)),
  );
  progSel.onchange = () => { real.state.progress = Number(progSel.value); real.state.local.started = true; real.commit(); toast('Progress set'); repaint(); };
  const sel = (v: number, onSet: (n: number) => void, label: string) => {
    const s = h('select.mini', { 'aria-label': label }, ...[0, 1, 2, 3].map((n) => h('option', { value: String(n), selected: n === v }, String(n))));
    s.onchange = () => onSet(Number(s.value));
    return s;
  };
  const editRows = entries.map((e) => {
    const es = real.state.entries[e.id];
    const set = (patch: Partial<EntryState>) => { Object.assign(es, patch); real.commit(); };
    const bonus = h('input', { type: 'checkbox', checked: es.bonus, 'aria-label': `${e.id} bonus` });
    bonus.onchange = () => set({ bonus: bonus.checked });
    return h('tr', {},
      h('td', {}, e.id),
      h('td', {}, sel(es.hints, (n) => set({ hints: n as EntryState['hints'] }), `${e.id} hints`)),
      h('td', {}, sel(es.wrong, (n) => set({ wrong: n as EntryState['wrong'] }), `${e.id} wrong`)),
      h('td', {}, bonus),
    );
  });
  const edit = section('Edit / grant', false,
    h('label.field', {}, 'Progress (entries solved)', progSel),
    h('button.btn.small', {
      onclick: () => {
        if (real.state.progress < entries.length) {
          real.state.progress++;
          real.state.local.started = true;
          real.commit();
          toast('Marked solved');
          repaint();
        }
      },
    }, 'Mark current entry solved'),
    h('div.table-wrap', {}, h('table.gm-table', {}, h('tr', {}, ...['Entry', 'Hints', 'Wrong', 'Bonus'].map((t) => h('th', {}, t))), ...editRows)),
    h('button.btn.danger', {
      onclick: async () => {
        const ok = await confirmSheet({ title: 'Reset progress?', lines: ['This wipes all progress on this device. There is no undo.'], yes: 'Reset', no: 'Cancel', pose: 'shocked', danger: true });
        if (!ok) return;
        const s = freshState();
        s.local.muted = real.state.local.muted;
        real.state = s;
        real.commit();
        toast('Progress reset');
        repaint();
      },
    }, 'Reset progress'),
  );

  // --- answer key ---
  const key = section('Answer key', false,
    h('p', {}, 'Rescue code (skips a broken puzzle, no points lost): ', h('b.mono', {}, config.rescueCode)),
    h('div.table-wrap', {}, h('table.gm-table', {},
      h('tr', {}, ...['Entry', 'Date', 'Motif', 'Code', 'Box'].map((t) => h('th', {}, t))),
      ...entries.map((e) => h('tr', {},
        h('td', {}, e.id),
        h('td', {}, shortDate(e.date)),
        h('td', {}, h('span.inline-icon', { html: motifSvg(e.motif?.id ?? '', 20) }), ` ${e.motif?.name ?? ''}`),
        h('td.mono', {}, e.code ?? '(chest)'),
        h('td', {}, boxLabel(e.boxSize, '')),
      )),
    )),
  );

  const results = section('Results preview', false,
    h('div.row', {}, ...(['B', 'A', 'S'] as const).map((r) => h('button.btn.small', { onclick: () => go(`#/gm/results/${r}`) }, `Rank ${r}`))),
    h('button.btn.small', { onclick: () => go('#/gm/results/device') }, "This device's save"),
  );

  page.append(
    device, inspector, sandbox, time, edit, key, results,
    h('button.btn', { onclick: () => go('#/gm/sheet') }, 'Printable sheet'),
    h('button.btn', { onclick: () => { gmSession.authed = false; go('#/'); } }, 'Leave GM mode'),
  );
}

export function renderGmSheet(root: HTMLElement) {
  const boxes = entries.filter((e) => e.code);
  root.append(
    h('div.no-print', {},
      bar('Printable sheet', '#/gm'),
      h('div.page', {}, h('button.btn.primary', { onclick: () => window.print() }, 'Print')),
    ),
    h('article.print-sheet', {},
      h('h1', {}, 'Advent calendar: answer key'),
      h('p.rescue-line', {}, 'Rescue code: ', h('b.mono', {}, config.rescueCode), ' (typed into “I have a code”, it skips a broken puzzle with no points lost)'),
      h('table.key-table', {},
        h('tr', {}, ...['Entry', 'Date', 'Box', 'Sticker motif', 'Code'].map((t) => h('th', {}, t))),
        ...entries.map((e) => h('tr', {},
          h('td', {}, `${e.id} ${e.title}`),
          h('td', {}, shortDate(e.date)),
          h('td', {}, boxLabel(e.boxSize, '–')),
          h('td', {}, e.code ? h('span.print-motif', {}, h('span.inline-icon', { html: motifSvg(e.motif!.id, 18) }), ` ${e.motif!.name}`) : '(no box)'),
          h('td.mono', {}, e.code ?? '–'),
        )),
      ),
      h('h2', {}, 'Code slips (cut along the dashed lines)'),
      h('div.slips', {}, ...boxes.map((e) => h('div.slip', {},
        h('div.slip-code', {}, e.code!),
        h('div.slip-line', {}, e.slipLine ?? ''),
      ))),
    ),
  );
}
