import type { GameFactory } from '../types';
import { fillVars, h } from '../../ui/dom';
import { pipSays } from '../../ui/widgets';
import { spriteSvg, type Sprite } from '../../art/sprite';
import { motifSprites } from '../../art/motifs';
import { timerBag } from '../adventure/shared';
import { ratingFor, type StoryConfig } from './logic';

// Day 16: Pip Cooks Christmas Dinner, a choose-your-own-disaster (design/puzzles/days16-19.md).

export const flameSprite: Sprite = {
  palette: { Y: '#F2C14E', O: '#FF9F45', R: '#E5484D', W: '#FFF6D2' },
  rows: [
    '................',
    '.......Y........',
    '.......Y........',
    '......YY........',
    '......YYY.......',
    '.....YYOY.......',
    '.....YOOYY......',
    '....YYOWOY......',
    '....YOWWOY......',
    '....YOWWOYY.....',
    '....ROOWOOY.....',
    '.....ROOOR......',
    '......RRR.......',
    '................',
    '................',
    '................',
  ],
};

export const createStory: GameFactory = (ctx) => {
  const cfg = ctx.config as StoryConfig;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('st');
  let chaos = 0;
  let firstOutcome = '';
  let done = false;

  const flames = Array.from({ length: cfg.maxChaos }, () => h('span.st-flame', { html: spriteSvg(flameSprite, 22) }));
  const meter = h('div.st-meter', {}, h('span.st-meter-label', {}, 'Kitchen chaos'), h('div.st-flames', {}, ...flames));
  const body = h('div.st-body');
  const dark = h('div.st-dark');
  root.append(meter, body, dark);

  const paintMeter = () => flames.forEach((f, i) => f.classList.toggle('lit', i < chaos));

  function show(id: string) {
    const s = cfg.scenes[id];
    body.innerHTML = '';
    dark.classList.toggle('on', !!s.dim);
    root.classList.toggle('dimmed', !!s.dim);
    let lines = s.lines.map((l) => fillVars(l));
    if (s.candle) {
      lines = [...lines, fillVars(cfg.closing[firstOutcome] ?? '')].filter(Boolean);
      showCandle();
    }
    const actions = h('div.stack.st-actions');
    body.append(pipSays(lines, { pose: s.pose, size: 88, onLast: () => showActions(s, actions) }), h('p.muted.st-tap', {}, lines.length > 1 ? 'Tap Pip for more.' : ''), actions);
  }

  function showActions(s: StoryConfig['scenes'][string], actions: HTMLElement) {
    body.querySelector('.st-tap')!.textContent = '';
    if (s.choices?.length) {
      for (const c of s.choices) {
        actions.append(h('button.btn', {
          type: 'button',
          onclick: () => {
            ctx.sfx.play('tap');
            chaos = Math.min(cfg.maxChaos, chaos + c.chaos);
            if (!firstOutcome) firstOutcome = c.to;
            paintMeter();
            show(c.to);
          },
        }, c.label));
      }
    } else if (s.next) {
      const next = s.next;
      actions.append(h('button.btn.primary', { type: 'button', onclick: () => { ctx.sfx.play('tap'); show(next); } }, 'Carry on'));
    } else if (s.candle) {
      actions.append(h('button.btn.primary', { type: 'button', onclick: () => finalCard() }, 'And the verdict is…'));
    }
  }

  let candleEl: HTMLElement | null = null;
  function showCandle() {
    // a single small flame fades in at the centre and grows into a lit candle (this day's own motif)
    candleEl = h('div.st-candle', {},
      h('div.st-candle-flame', { html: spriteSvg(flameSprite, 40) }),
      h('div.st-candle-full', { html: spriteSvg(motifSprites.candle, 112) }),
    );
    body.before(candleEl);
    requestAnimationFrame(() => candleEl?.classList.add('lit'));
    t.later(() => candleEl?.classList.add('grown'), ctx.reducedMotion ? 0 : 1200);
  }

  function finalCard() {
    if (done) return;
    dark.classList.remove('on');
    root.classList.remove('dimmed');
    body.innerHTML = '';
    body.append(h('div.card.st-final', {},
      h('p.st-final-score', {}, `Kitchen chaos: ${chaos} of ${cfg.maxChaos}`),
      h('p.st-final-rating', {}, ratingFor(cfg, chaos)),
      h('div.stack', {},
        h('button.btn.primary', { type: 'button', onclick: () => complete() }, 'Serve it up!'),
        h('button.btn', { type: 'button', onclick: () => restart() }, 'Cook it again'),
      ),
    ));
    ctx.sfx.play('good');
  }

  function complete() {
    if (done) return;
    done = true;
    ctx.complete();
  }

  /** "Cook it again": back to S1 with the chaos meter reset, to see the other disasters. */
  function restart() {
    ctx.sfx.play('tap');
    chaos = 0;
    firstOutcome = '';
    paintMeter();
    candleEl?.remove();
    candleEl = null;
    show(cfg.start);
  }

  show(cfg.start);
  return {
    finishNow() {
      if (done) return;
      if (!candleEl) showCandle();
      candleEl?.classList.add('lit', 'grown');
      finalCard();
      complete();
    },
    destroy() {
      t.clear();
      root.innerHTML = '';
      root.classList.remove('st', 'dimmed');
    },
  };
};
