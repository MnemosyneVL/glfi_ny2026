import { personal } from '../content/personal';
import { motifSvg } from '../art/motifs';
import type { PipPose } from '../art/pip';
import { sfx } from '../audio/sfx';
import { fillVars, h } from './dom';
import { go, real } from './app';
import { pipSays } from './widgets';

// The opening show (engine spec 10.1): eight cards, Back / Next / Skip.

interface Card { pose: PipPose; art?: () => string; lines: string[] }

const BOX = (motif: string) => `<span class="ill-box">${motifSvg(motif, 26)}</span>`;

const ART = {
  boxes: () => `<div class="ill-row">${BOX('moon')}${BOX('bell')}${BOX('star')}</div>`,
  motif: () => `<div class="ill-row">${motifSvg('moon', 96)}</div>`,
  keys: () => `<div class="ill-row">
    <svg viewBox="0 0 80 90" width="80" height="90" aria-label="a key, locked">
      <rect x="6" y="40" width="68" height="44" rx="6" fill="#151C3B" stroke="#9AA3C7" stroke-width="2"/>
      <rect x="35" y="10" width="10" height="52" rx="3" fill="#F2C14E"/>
      <rect x="28" y="6" width="24" height="10" rx="4" fill="#F2C14E"/>
      <g transform="translate(52 52)"><path d="M4 10 V4 a6 6 0 0 1 12 0 V10" fill="none" stroke="#F4F6FB" stroke-width="3"/><rect x="0" y="10" width="20" height="16" rx="3" fill="#F4F6FB"/></g>
    </svg>
    <svg viewBox="0 0 110 90" width="110" height="90" aria-label="the key turned sideways and pulled out">
      <rect x="6" y="40" width="68" height="44" rx="6" fill="#151C3B" stroke="#9AA3C7" stroke-width="2"/>
      <g transform="translate(18 0)"><rect x="40" y="25" width="52" height="10" rx="3" fill="#F2C14E" transform="rotate(0)"/><rect x="86" y="18" width="10" height="24" rx="4" fill="#F2C14E"/></g>
      <path d="M40 14 H96 M88 8 L96 14 L88 20" fill="none" stroke="#6FD08C" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 30 a10 10 0 1 1 6 -12" fill="none" stroke="#FF9F45" stroke-width="2.5"/><path d="M38 14 L36 19 L31 16" fill="none" stroke="#FF9F45" stroke-width="2.5"/>
    </svg></div>`,
  slip: () => `<div class="ill-row"><div class="ill-slip">CODE</div></div>`,
  phone: () => `<div class="ill-row"><svg viewBox="0 0 60 100" width="60" height="100" aria-label="a phone with a tick">
      <rect x="4" y="4" width="52" height="92" rx="9" fill="#1F2850" stroke="#9AA3C7" stroke-width="3"/>
      <rect x="10" y="14" width="40" height="68" rx="3" fill="#0B1026"/>
      <path d="M18 48 L27 57 L43 38" fill="none" stroke="#6FD08C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg></div>`,
  map: () => `<div class="ill-row"><svg viewBox="0 0 120 80" width="132" height="88" aria-label="a rolled treasure map">
      <rect x="14" y="14" width="92" height="54" fill="#F3E3B5"/>
      <rect x="6" y="10" width="14" height="62" rx="7" fill="#E2CF98" stroke="#5B3A1E" stroke-width="2"/>
      <rect x="100" y="10" width="14" height="62" rx="7" fill="#E2CF98" stroke="#5B3A1E" stroke-width="2"/>
      <path d="M28 54 Q40 30 56 44 T84 32" fill="none" stroke="#5B3A1E" stroke-width="2.5" stroke-dasharray="3 5"/>
      <path d="M82 24 L94 36 M94 24 L82 36" stroke="#E5484D" stroke-width="4" stroke-linecap="round"/>
    </svg></div>`,
};

const CARDS: Card[] = [
  { pose: 'cheering', lines: ['WELCOME to Pip\'s Advent Party!', "I'm Pip, your host. This is a real game show, with real prizes, in real boxes."] },
  { pose: 'happy', art: ART.boxes, lines: ['See the black boxes {me} gave you? Each one hides a treat.', "Don't open any of them yet! That's what the show is for."] },
  { pose: 'happy', art: ART.motif, lines: ['Every day I have one game for you.', "Win it and I'll show you a picture. Exactly ONE box has that picture on it. That's the box for the day."] },
  { pose: 'thinking', art: ART.keys, lines: ['Each box is locked with little keys.', 'Turn every key sideways until it pops, pull it out, then lift the lid.'] },
  { pose: 'happy', art: ART.slip, lines: ['Inside is a slip of paper with a code word.', "Type it in here. That's how I know you opened the right box."] },
  { pose: 'shocked', lines: ['Stuck? Tap Hint. A hint costs a few points. Opening the WRONG box costs a lot more!', 'Your points add up to a secret rank at the very end. {me} has promised prizes.'] },
  { pose: 'thinking', art: ART.phone, lines: ['Your game is saved on this phone automatically.', 'The SAVE CODE is only a backup, for moving to another phone. You can ignore it until then.'] },
  { pose: 'shocked', art: ART.map, lines: ['Now… a small problem. The first TEN days of the calendar are missing.', "Captain Frostbeard took them and buried them as treasure. But he dropped his map…"] },
];

export function renderIntro(root: HTMLElement) {
  let i = 0;
  const finish = () => {
    real.state.local.introSeen = true;
    real.commit();
    go('#/');
  };
  const page = h('main.page.intro-show');
  const skip = h('button.btn.tiny.intro-skip', { onclick: () => { sfx.play('tap'); finish(); } }, 'Skip');
  root.append(h('header.topbar.simple-bar', {}, h('span.icon-btn.ghost'), h('h1.bar-heading', {}, 'The show'), skip), page);

  const paint = () => {
    const c = CARDS[i];
    page.innerHTML = '';
    const dots = h('div.dots', { 'aria-label': `Card ${i + 1} of ${CARDS.length}` },
      ...CARDS.map((_, k) => h('span.dot' + (k === i ? '.on' : ''))));
    const last = i === CARDS.length - 1;
    page.append(
      pipSays(c.lines.map((t) => fillVars(t, { me: personal.myName })), { pose: c.pose, size: 96, stacked: true }),
      c.art ? h('div.ill', { html: c.art() }) : h('div.ill.empty'),
      dots,
      h('div.row', {},
        h('button.btn', { disabled: i === 0, onclick: () => { if (i > 0) { i--; sfx.play('tap'); paint(); } } }, 'Back'),
        h('button.btn.primary', {
          onclick: () => {
            sfx.play('tap');
            if (last) finish();
            else { i++; paint(); }
          },
        }, last ? 'Show me the map' : 'Next'),
      ),
    );
  };
  paint();
}
