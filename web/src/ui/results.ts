import { entries } from '../content/entries';
import { config } from '../content/config';
import { personal } from '../content/personal';
import { motifSvg } from '../art/motifs';
import { sfx } from '../audio/sfx';
import { baseFor, baseMax, entryScore, rankFor, totalScore, type ScoredSave } from '../state/scoring';
import { h, reducedMotion } from './dom';
import { go, muteButton } from './app';
import { confetti, pipEl, setPose } from './widgets';

// Results ceremony (engine spec 5.4): skippable, about 40 s if untouched.

export function highlightLines(save: ScoredSave): string[] {
  const solvedIdx = entries.map((_, i) => i).filter((i) => i < save.progress);
  const noHint = solvedIdx.filter((i) => save.entries[i].hints === 0).length;
  const stars = solvedIdx.filter((i) => save.entries[i].bonus).length;
  const wrong = save.entries.reduce((a, e) => a + e.wrong, 0);
  const pl = (n: number, one: string, many: string) => (n === 1 ? one : many);
  return [
    noHint === 0
      ? 'Hints? You used them wisely. Asking is a skill too!'
      : `${noHint} ${pl(noHint, 'puzzle', 'puzzles')} solved without a single hint. Big brain energy.`,
    stars === 0
      ? 'No bonus stars this time. The stars were shy, not you.'
      : `${stars} bonus ${pl(stars, 'star', 'stars')} collected. Show-off. I love it.`,
    wrong === 0
      ? 'Zero wrong boxes. Not one illegal snack. Impressive!'
      : `${wrong} wrong ${pl(wrong, 'box', 'boxes')} opened along the way. I saw nothing. 👀`,
  ];
}

export function renderResults(root: HTMLElement, save: ScoredSave, opts: { back: string; backLabel: string }): () => void {
  const total = totalScore(entries, save);
  const max = baseMax(entries);
  const rank = rankFor(total, max);
  const bags = config.bags[rank];
  const rm = reducedMotion();
  const timers: number[] = [];
  let alive = true;

  const pip = pipEl('thinking', 72);
  const bubble = h('p.bubble-text');
  const top = h('div.pip-says.compact', {}, pip, h('div.bubble', { 'aria-live': 'polite' }, bubble));
  const ladder = h('ol.ladder');
  const totalEl = h('div.total-count');
  const rankEl = h('div.rank-letter');
  const tail = h('div.ceremony-tail');
  const middle = h('div.ceremony-mid', {}, ladder, totalEl, rankEl);
  const skip = h('p.muted.center.tap-on', {}, 'Tap to skip ahead');
  const stageEl = h('main.page.ceremony', {}, top, middle, tail, skip);
  root.append(
    h('header.topbar.simple-bar', {},
      h('button.icon-btn', { 'aria-label': 'Leave', title: 'Leave', onclick: () => go(opts.back) }, '⌂'),
      h('h1.bar-heading', {}, 'Results'),
      muteButton(),
    ),
    stageEl,
  );

  const say = (t: string, pose: Parameters<typeof setPose>[1] = 'happy') => {
    bubble.textContent = t;
    setPose(pip, pose);
  };
  const clearTimers = () => { while (timers.length) clearTimeout(timers.pop()); };
  const after = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => alive && fn(), rm ? Math.min(ms, 400) : ms));

  const scores = entries.map((e, i) => entryScore(baseFor(e), save.entries[i], i < save.progress));
  const fillLadder = (n: number) => {
    ladder.innerHTML = '';
    entries.slice(0, n).forEach((e, i) => {
      ladder.append(h('li', {},
        h('span.l-icon', { html: motifSvg(e.motif?.id ?? 'key', 20) }),
        h('span.l-name', {}, e.kind === 'day' ? `Day ${e.number}` : `Chapter ${e.number}`),
        h('span.l-pts', {}, `${scores[i]}`),
      ));
    });
    ladder.scrollTop = ladder.scrollHeight;
  };

  const highlights = highlightLines(save);
  const steps: { run: () => void; wait: number }[] = [
    { run: () => { say('Ladies, gentlemen and penguins… it is RESULTS TIME!', 'shocked'); sfx.play('drumroll'); }, wait: 4000 },
    { run: () => say(highlights[0], 'happy'), wait: 4000 },
    { run: () => say(highlights[1], 'cheering'), wait: 4000 },
    { run: () => say(highlights[2], 'thinking'), wait: 4000 },
    {
      run: () => {
        say('Now, the day-by-day tally…', 'happy');
        let n = 0;
        const tick = () => {
          if (!alive || n >= entries.length) return;
          n++;
          fillLadder(n);
          sfx.play('tick');
          timers.push(window.setTimeout(tick, rm ? 30 : 280));
        };
        tick();
      },
      wait: 6500,
    },
    {
      run: () => {
        clearTimers();
        fillLadder(entries.length);
        say('Which makes a grand total of…', 'thinking');
        // count up from 0; the clock starts at the first frame, and a later step (or skipping) stops it
        const myStep = step;
        let t0 = -1;
        const dur = rm ? 1 : 2200;
        const frame = (t: number) => {
          if (!alive || step !== myStep) return;
          if (t0 < 0) t0 = t;
          const k = Math.max(0, Math.min(1, (t - t0) / dur));
          totalEl.textContent = `${Math.round(total * k)}`;
          if (k < 1) requestAnimationFrame(frame);
        };
        totalEl.textContent = '0';
        requestAnimationFrame(frame);
      },
      wait: 4000,
    },
    {
      run: () => {
        totalEl.textContent = `${total}`;
        say('And your rank is…', 'shocked');
        sfx.play('drumroll');
      },
      wait: 1800,
    },
    {
      run: () => {
        rankEl.textContent = rank;
        rankEl.classList.add('slam');
        sfx.play('slam');
        confetti();
        say(`RANK ${rank}!`, 'cheering');
      },
      wait: 4000,
    },
    {
      run: () => {
        say(`Rank ${rank}: claim ${bags} bonus treat ${bags === 1 ? 'bag' : 'bags'} from ${personal.myName}!`, 'cheering');
      },
      wait: 4500,
    },
    {
      run: () => {
        say('One more thing…', 'happy');
        tail.innerHTML = '';
        tail.append(
          h('div.closing', {}, ...personal.closingMessage.map((t) => h('p', {}, t))),
          h('div.stack', {},
            h('button.btn.primary', { onclick: (e: Event) => { e.stopPropagation(); restart(); } }, 'Replay'),
            h('button.btn', { onclick: (e: Event) => { e.stopPropagation(); go(opts.back); } }, opts.backLabel),
          ),
        );
        skip.style.display = 'none';
      },
      wait: 0,
    },
  ];

  let step = -1;
  const next = () => {
    if (!alive || step >= steps.length - 1) return;
    clearTimers();
    step++;
    steps[step].run();
    if (steps[step].wait) after(steps[step].wait, next);
  };
  const restart = () => {
    clearTimers();
    ladder.innerHTML = '';
    totalEl.textContent = '';
    rankEl.textContent = '';
    rankEl.classList.remove('slam');
    tail.innerHTML = '';
    skip.style.display = '';
    step = -1;
    next();
  };
  stageEl.addEventListener('click', () => {
    if (step < steps.length - 1) {
      sfx.play('tap');
      next();
    }
  });
  next();

  return () => {
    alive = false;
    clearTimers();
  };
}

/** Synthetic saves for the GM results preview, landing on B, A or S. */
export function syntheticSave(rank: 'B' | 'A' | 'S'): ScoredSave {
  const mk = (hints: number, wrong: number, bonus: boolean) =>
    entries.map((_, i) => ({ hints: (i % 3 === 0 ? 0 : hints) as 0 | 1 | 2 | 3, wrong: (i % 4 === 1 ? wrong : 0) as 0 | 1 | 2 | 3, bonus: bonus && i % 5 === 0 }));
  if (rank === 'S') return { progress: entries.length, entries: mk(0, 0, true) };
  if (rank === 'A') return { progress: entries.length, entries: mk(2, 1, true) };
  return { progress: entries.length, entries: mk(3, 2, false) };
}
