import { entries } from '../content/entries';
import { sfx } from '../audio/sfx';
import { decodeSave, decodeMessages, formatCode, normaliseSaveInput } from '../state/savecode';
import { freshState, type GameState } from '../state/store';
import { totalScore } from '../state/scoring';
import { fillVars, h, line } from './dom';
import { go, muteButton, real, totalOf } from './app';
import { confirmSheet, pipSays, saveCodeBox } from './widgets';

function simpleBar(title: string): HTMLElement {
  return h('header.topbar.simple-bar', {},
    h('button.icon-btn', { 'aria-label': 'Back to the calendar', title: 'Home', onclick: () => go('#/') }, '⌂'),
    h('h1.bar-heading', {}, title),
    muteButton(),
  );
}

export function codeInputForm(submitLabel: string, onCode: (code: string) => void): HTMLElement {
  const input = h('input.text-input', {
    type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false',
    placeholder: 'XXXX-XXXX-XXXX-XXXX-XXXX-XXXX', 'aria-label': 'Save code',
  });
  return h('form.stack', {
    onsubmit: (e: Event) => {
      e.preventDefault();
      if (input.value.trim()) onCode(input.value.trim());
    },
  }, input, h('button.btn', { type: 'submit' }, submitLabel));
}

export function renderSave(root: HTMLElement) {
  const st = real.state;
  root.append(
    simpleBar('Save code'),
    h('main.page', {},
      pipSays([line('saveHelp')], { compact: true }),
      h('dl.qa', {},
        h('dt', {}, 'What is this?'),
        h('dd', {}, 'Your game is saved on this phone automatically. This code is a backup of your whole game.'),
        h('dt', {}, 'When do I need it?'),
        h('dd', {}, 'To carry on on another phone or browser, or if this phone ever forgets your game.'),
        h('dt', {}, 'How do I use it?'),
        h('dd', {}, 'On the other device choose "I have a save code" and type it in. It changes after every game, so always use the newest one.'),
      ),
      saveCodeBox(st),
      h('p.muted.center', {}, `${st.progress} of ${entries.length} solved · ${totalOf(st)} points`),
      h('h3', {}, 'Enter a code'),
      codeInputForm('Load this code', (c) => go(`#/load/${encodeURIComponent(c)}`)),
    ),
  );
}

function hasProgress(s: GameState): boolean {
  return s.progress > 0 || entries.some((e) => s.entries[e.id].hints || s.entries[e.id].wrong || s.entries[e.id].bonus);
}

export function renderLoad(root: HTMLElement, rawIn: string) {
  let raw = rawIn;
  try {
    raw = decodeURIComponent(rawIn);
  } catch {
    /* keep it raw */
  }
  const res = decodeSave(raw);
  const page = h('main.page');
  root.append(simpleBar('Load a game'), page);
  if (!res.ok) {
    sfx.play('bad');
    page.append(
      pipSays([fillVars(decodeMessages[res.error])], { pose: 'thinking', compact: true }),
      h('p.savecode-raw', {}, normaliseSaveInput(raw) || '(empty)'),
      codeInputForm('Try this one', (c) => go(`#/load/${encodeURIComponent(c)}`)),
      h('button.btn', { onclick: () => go('#/') }, 'Back to the calendar'),
    );
    return;
  }
  const save = res.save;
  const total = totalScore(entries, save);
  const apply = () => {
    const s = freshState();
    s.progress = save.progress;
    entries.forEach((e, i) => (s.entries[e.id] = { ...save.entries[i] }));
    s.local.muted = real.state.local.muted;
    s.local.started = true;
    real.state = s;
    real.commit();
    sfx.play('good');
    go('#/');
  };
  page.append(
    pipSays(['A save code! Let me have a look…'], { pose: 'thinking', compact: true }),
    h('p.savecode-raw', {}, formatCode(normaliseSaveInput(raw))),
    h('p.center', {}, `${save.progress} of ${entries.length} solved · ${total} points`),
  );
  const cur = real.state;
  if (cur.local.started && hasProgress(cur)) {
    page.append(h('button.btn.primary.big', {
      onclick: async () => {
        const ok = await confirmSheet({
          title: 'Replace progress?',
          lines: ['This replaces the progress on this device.'],
          yes: 'Load it',
          no: 'Keep mine',
          pose: 'shocked',
          danger: true,
        });
        if (ok) apply();
      },
    }, 'Load this game'), h('button.btn', { onclick: () => go('#/') }, 'Cancel'));
  } else {
    page.append(h('button.btn.primary.big', { onclick: apply }, 'Load this game'), h('button.btn', { onclick: () => go('#/') }, 'Cancel'));
  }
}

export function renderHow(root: HTMLElement) {
  const items = [
    ['🗺️', "First, the treasure hunt: five stops on Captain Frostbeard's map. The treasure is in the chest."],
    ['🗓️', 'Then one game a day. Win it and I show you a picture: the box with that picture is yours.'],
    ['📦', 'Turn the keys sideways until they pop, pull them out and lift the lid. There is a code word inside.'],
    ['🔑', 'Type the code with “I have a code”. Right code, game solved!'],
    ['💡', 'Stuck? Hints are cheap: 10, 10, then 20 points.'],
    ['😱', 'A wrong box costs 50. Close it back up. No snacking.'],
    ['💾', 'Your save code holds your whole game. Type it on another device to carry on there.'],
    ['🏆', 'On Christmas Eve I add it all up. The better your rank, the more treat bags you get.'],
  ];
  root.append(
    simpleBar('How to play'),
    h('main.page', {},
      h('button.btn.primary', { onclick: () => go('#/intro') }, 'Watch the intro again'),
      pipSays(['Gather round! Here is how my show works.'], { pose: 'happy', compact: true }),
      h('ul.how-list', {}, ...items.map(([icon, text]) => h('li', {}, h('span.how-icon', { 'aria-hidden': 'true' }, icon), h('span', {}, text)))),
      h('button.btn', { onclick: () => go('#/') }, 'Got it!'),
    ),
  );
}
