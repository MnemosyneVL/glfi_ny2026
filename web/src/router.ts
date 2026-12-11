import { entries } from './content/entries';
import { gmSession } from './state/session';
import { sandboxSession } from './state/store';
import { closeAllSheets } from './ui/widgets';
import { go, lockedLine, real, renderBanners } from './ui/app';
import { flashHome, renderHome } from './ui/home';
import { renderEntry } from './ui/entry';
import { renderHow, renderLoad, renderSave } from './ui/savescreen';
import { renderResults, syntheticSave } from './ui/results';
import { renderGm, renderGmGate, renderGmSheet } from './ui/gm';
import { renderIntro } from './ui/intro';

// Hash router (engine spec 5). Each screen renders into #screen and may return a cleanup.

type Cleanup = (() => void) | void;
let cleanup: Cleanup;

function screenEl(): HTMLElement {
  return document.getElementById('screen')!;
}

function resolve(path: string, root: HTMLElement): Cleanup {
  const parts = path.replace(/^\/+/, '').split('/').filter(Boolean);
  const [a, b, c] = parts;

  if (a === 'gm') {
    if (!gmSession.authed) return renderGmGate(root, () => route());
    if (!b) return renderGm(root);
    if (b === 'sheet') return renderGmSheet(root);
    if (b === 'play' && c) {
      const i = entries.findIndex((e) => e.id === c.toUpperCase());
      if (i < 0) return go('#/gm');
      return renderEntry(root, i, sandboxSession(i), { sandbox: true, back: '#/gm' });
    }
    if (b === 'results' && c) {
      const save = c === 'device'
        ? { progress: real.state.progress, entries: entries.map((e) => real.state.entries[e.id]) }
        : syntheticSave((['B', 'A', 'S'].includes(c) ? c : 'S') as 'B' | 'A' | 'S');
      return renderResults(root, save, { back: '#/gm', backLabel: 'Back to GM' });
    }
    return go('#/gm');
  }

  if (a === 'load' && b) return renderLoad(root, parts.slice(1).join('/'));
  if (a === 'how') return renderHow(root);

  if (!real.state.local.started) {
    if (a) return go('#/');
    return renderHome(root);
  }

  if (!a) return renderHome(root);
  if (a === 'intro') return renderIntro(root);
  if (a === 'save') return renderSave(root);
  if (a === 'replay' && b) {
    // engine spec 13: replay a solved entry on a throwaway copy of the state (the sandbox mechanism)
    const i = entries.findIndex((e) => e.id === b.toUpperCase());
    if (i < 0 || i >= real.state.progress) return go('#/');
    return renderEntry(root, i, sandboxSession(i), { sandbox: false, replay: true, back: '#/' });
  }
  if (a === 'results') {
    if (real.state.progress < entries.length) return go('#/');
    const save = { progress: real.state.progress, entries: entries.map((e) => real.state.entries[e.id]) };
    return renderResults(root, save, { back: '#/', backLabel: 'Back to the calendar' });
  }
  if ((a === 'adventure' || a === 'day') && b) {
    const n = Number(b);
    const i = entries.findIndex((e) => (a === 'adventure' ? e.kind === 'chapter' : e.kind === 'day') && e.number === n);
    if (i < 0) return go('#/');
    if (i > real.state.progress && !gmSession.unlockAll) {
      flashHome(lockedLine());
      return go('#/');
    }
    return renderEntry(root, i, real, { sandbox: false, back: '#/' });
  }
  return go('#/');
}

export function route() {
  if (typeof cleanup === 'function') cleanup();
  cleanup = undefined;
  closeAllSheets();
  const root = screenEl();
  root.innerHTML = '';
  root.className = 'screen';
  document.body.classList.toggle('wide', location.hash.startsWith('#/gm/sheet') && gmSession.authed);
  renderBanners(document.getElementById('banners')!);
  window.scrollTo(0, 0);
  let path = location.hash.replace(/^#/, '') || '/';
  try {
    path = decodeURI(path);
  } catch {
    /* keep it raw */
  }
  cleanup = resolve(path, root);
}

export function startRouter() {
  window.addEventListener('hashchange', route);
  route();
}
