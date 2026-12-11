import { entries, entryRoute } from '../content/entries';
import { config } from '../content/config';
import { motifSvg } from '../art/motifs';
import { sfx } from '../audio/sfx';
import { registry } from '../games/registry';
import type { GameInstance } from '../games/types';
import { available, baseFor, entryScore, hintCostFor, rawScore } from '../state/scoring';
import { applyCode, classifyCode, type CodeOutcome } from '../state/codes';
import { isBefore, shortDate, today } from '../state/clock';
import { gmSession } from '../state/session';
import type { Session } from '../state/store';
import { fillVars, h, line, lines, reducedMotion } from './dom';
import { go, muteButton, totalOf } from './app';
import { closeAllSheets, confetti, confirmSheet, openSheet, pipSays, saveCodeBox } from './widgets';
import { chapters, treasureMapEl } from './treasuremap';

// The entry screen: intro -> play -> reveal -> code -> result (engine spec 5.3).

let celebrate: string | null = null; // entry id whose result should play the fanfare once
let rescued: string | null = null; // entry id just skipped with the rescue code (engine spec 12.3)

const HINT_NAMES = ['Nudge', 'Strong hint', 'Just tell me'];

export function renderEntry(
  root: HTMLElement,
  index: number,
  session: Session,
  opts: { sandbox: boolean; back: string; replay?: boolean },
): () => void {
  const e = entries[index];
  const st = () => session.state;
  const es = () => st().entries[e.id];
  const base = baseFor(e);
  const isPlainChapter = e.kind === 'chapter' && !e.code; // A1–A4
  let game: GameInstance | null = null;
  let stage: 'intro' | 'play' | 'reveal' | 'result' = 'intro';
  let alive = true;
  let pendingSolve = false; // hint 3 with solve: true, taken before the game was mounted

  const solved = () => index < st().progress;
  // Which entry the code sheet checks against: normally the true current entry;
  // with GM "unlock all", an unsolved entry opened out of order counts as current.
  const codeCur = () => (!opts.sandbox && gmSession.unlockAll && index >= st().progress ? index : st().progress);

  // ---------- top bar ----------
  const worth = h('div.worth-chip');
  const paintWorth = () => {
    if (opts.replay) worth.textContent = 'Just for fun';
    else if (solved()) worth.textContent = `Earned ${entryScore(base, es(), true)}`;
    else worth.innerHTML = `Worth <b>${available(base, es())}</b> right now`;
  };
  const label = e.kind === 'day' ? `Day ${e.number}` : `Chapter ${e.number}`;
  const bar = h('header.topbar.entry-bar', {},
    h('div.bar-row', {},
      h('button.icon-btn', { 'aria-label': 'Back to the calendar', title: 'Home', onclick: () => go(opts.back) }, '⌂'),
      h('div.bar-title', {}, h('span.bar-kicker', {}, label), h('span.bar-name', {}, e.title)),
      muteButton(),
    ),
    h('div.bar-row', {},
      worth,
      h('button.btn.small.hint-btn', { onclick: () => openHints() }, '💡 Hint'),
      opts.replay ? null : h('button.btn.small.code-btn', { onclick: () => openCodeSheet() }, '🔑 I have a code'),
    ),
  );
  paintWorth();

  const stageEl = h('main.stage');
  root.classList.add('entry-screen');
  root.append(bar);
  if (opts.sandbox) {
    root.append(h('div.banner.sandbox', {},
      h('span', {}, line('sandbox')),
      h('button.btn.tiny', { onclick: () => finishNow() }, 'Finish puzzle now'),
    ));
  }
  if (opts.replay) root.append(h('div.banner.replay', {}, "Just for fun: this doesn't change your score."));
  root.append(stageEl);

  // ---------- stages ----------
  function clearStage() {
    stageEl.innerHTML = '';
    stageEl.className = 'stage';
    stageEl.scrollTop = 0;
  }

  function showIntro() {
    stage = 'intro';
    clearStage();
    stageEl.classList.add('scroll');
    const letsGo = h('button.btn.primary.big', { onclick: () => { sfx.play('good'); showPlay(); } }, "Let's go");
    letsGo.style.visibility = 'hidden';
    const tapHint = h('p.tap-hint.muted', {}, e.hostIntro.length > 1 ? 'Tap Pip to keep listening.' : '');
    stageEl.append(
      h('div.intro', {},
        h('p.eyebrow', {}, label),
        h('h2.entry-title', {}, e.title),
        pipSays(e.hostIntro.map((t) => fillVars(t)), {
          size: 104,
          onLast: () => { letsGo.style.visibility = 'visible'; tapHint.textContent = ''; },
        }),
        tapHint,
        letsGo,
      ),
    );
  }

  function showPlay() {
    stage = 'play';
    clearStage();
    stageEl.classList.add('playing');
    const host = h('div.game-host');
    stageEl.append(host);
    const factory = registry[e.gameType] ?? registry.placeholder;
    const easy = es().hints >= 2 && !!e.hints[1].easyMode;
    game = factory({
      root: host,
      config: e.gameConfig,
      easyMode: easy,
      sfx,
      reducedMotion: reducedMotion(),
      complete: (result) => onComplete(result),
    });
    if (pendingSolve) {
      pendingSolve = false;
      game.solve?.();
    }
  }


  function onComplete(result?: { bonus?: boolean }) {
    if (!alive || stage !== 'play') return;
    if (opts.replay) return showReplayEnd(!!result?.bonus && !!e.bonus);
    if (result?.bonus && e.bonus) {
      es().bonus = true;
      session.commit();
    }
    if (isPlainChapter) {
      // A1–A4: finishing the game solves the entry.
      if (!solved()) {
        st().progress = Math.max(st().progress, index + 1);
        session.commit();
      }
      celebrate = e.id;
      showResult();
      return;
    }
    showReveal();
  }

  function showReveal() {
    const wasRescued = rescued === e.id;
    rescued = null;
    if (wasRescued) {
      // skipped with the rescue code: the (possibly broken) game goes away
      game?.destroy();
      game = null;
      closeAllSheets();
      clearStage();
    }
    stage = 'reveal';
    stageEl.classList.remove('playing');
    stageEl.classList.add('scroll', 'revealed');
    const panel = h('section.reveal', {},
      wasRescued ? pipSays(lines('rescue'), { pose: 'thinking', compact: true, stacked: true }) : null,
      h('div.motif-big', { html: motifSvg(e.motif?.id ?? '', 112) }),
      ...e.revealText.map((t) => h('p.reveal-text', {}, fillVars(t))),
      pipSays([line('revealAsk')], { pose: 'cheering', compact: true }),
      whatToDo(),
      codeForm(),
    );
    stageEl.append(panel);
    // Scroll the stage (not the page) so the reveal shows with the picture still peeking above it.
    requestAnimationFrame(() =>
      stageEl.scrollTo({ top: Math.max(0, panel.offsetTop - stageEl.clientHeight * 0.4), behavior: reducedMotion() ? 'auto' : 'smooth' }),
    );
  }

  function whatToDo(): HTMLElement {
    const steps = e.boxSize === 'XL'
      ? [
          'Find the big chest with the key on it.',
          'Turn both keys sideways until they pop, and pull them out.',
          'Lift the lid by the little tab at the front.',
          'Type the code word from the slip here.',
        ]
      : [
          `Find the box with the ${(e.motif?.name ?? '').toLowerCase()} on it.`,
          'Turn all four keys sideways until they pop, and pull them out.',
          'Lift the lid by its two short ends.',
          'Type the code word from the slip here.',
        ];
    return h('div.card.todo', {}, h('h3', {}, 'What to do now'), h('ol.todo-list', {}, ...steps.map((t) => h('li', {}, t))));
  }

  /** "What's next" line after a solved entry (engine spec 10.5). */
  function whatsNext(): HTMLElement | null {
    const next = entries[index + 1];
    if (!next) return null;
    if (next.kind === 'chapter') return null; // the chapter result has its own "Onward!"
    const when = isBefore(today(), next.date)
      ? `Day ${next.number} opens on ${shortDate(next.date)}.`
      : `Day ${next.number} is ready whenever you are.`;
    return h('p.next-line', {}, `${e.kind === 'day' || e.code ? 'Enjoy your treat! ' : ''}${when}`);
  }

  function backupRow(): HTMLElement {
    const body = h('div.backup-body.hidden', {},
      h('p.muted', {}, 'Only needed to move to another phone. It changes after every game, so always use the newest.'),
      saveCodeBox(st()),
    );
    const toggle = h('button.backup-toggle', {
      type: 'button',
      'aria-expanded': 'false',
      onclick: () => {
        const open = body.classList.toggle('hidden') === false;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = `${opts.sandbox ? 'Backup (sandbox)' : 'Backup'}: your save code ${open ? '▾' : '▸'}`;
      },
    }, `${opts.sandbox ? 'Backup (sandbox)' : 'Backup'}: your save code ▸`);
    return h('div.backup', {}, toggle, body);
  }

  function showResult() {
    stage = 'result';
    game?.destroy();
    game = null;
    closeAllSheets();
    clearStage();
    stageEl.classList.add('scroll');
    paintWorth();
    const fresh = celebrate === e.id;
    celebrate = null;
    const wasRescued = rescued === e.id;
    rescued = null;
    const s = es();
    const raw = rawScore(base, s);
    const rows: [string, string, string?][] = [['Base', `${base}`]];
    if (s.hints) rows.push([`Hints (${s.hints})`, `−${hintCostFor(s.hints)}`, 'pen']);
    if (s.wrong) rows.push([`Wrong boxes (${s.wrong})`, `−${s.wrong * config.wrongBoxCost}`, 'pen']);
    if (raw < config.solvedFloor) rows.push(['Solved minimum', `${config.solvedFloor}`]);
    if (s.bonus) rows.push(['Bonus star', `+${config.bonusPoints}`, 'good']);
    const pts = entryScore(base, s, true);
    const table = h('table.breakdown', {},
      ...rows.map(([k, v, cls]) => h('tr', {}, h('td', {}, k), h('td' + (cls ? '.' + cls : ''), {}, v))),
      h('tr.sum', {}, h('td', {}, 'Points'), h('td', {}, `${pts}`)),
    );
    const done = st().progress >= entries.length;
    const back = h('button.btn', { onclick: () => go(opts.back) }, opts.sandbox ? 'Back to GM' : 'Back to the calendar');
    let top: (HTMLElement | null)[];
    let buttons: (HTMLElement | null)[];

    if (isPlainChapter) {
      // A1–A4: Pip reads the chapter's revealText above the trail map, which inks itself to the next stop.
      const solvedCount = chapters().filter((_, i) => i < st().progress).length;
      const next = chapters()[e.number];
      top = [
        wasRescued
          ? pipSays(lines('rescue'), { pose: 'thinking', compact: true, stacked: true })
          : pipSays([...e.revealText.map((t) => fillVars(t)), ...(fresh ? [line('chapterDone')] : [])], { pose: 'cheering', compact: true }),
        h('div.map-card', {}, treasureMapEl(Math.min(solvedCount, e.number), fresh && !reducedMotion())),
        h('h2.entry-title', {}, `Trail marked! Next stop: ${next?.stop?.name ?? ''}.`),
      ];
      const onward = next
        ? h('button.btn.primary.big', { onclick: () => go(opts.sandbox ? `#/gm/play/${next.id}` : entryRoute(next)) }, 'Onward!')
        : null;
      back.textContent = opts.sandbox ? 'Back to GM' : 'Back to the map';
      buttons = [onward, back];
    } else if (e.id === 'A5') {
      top = [
        fresh ? pipSays([line('treasureFound')], { pose: 'cheering', compact: true }) : null,
        h('div.map-card', {}, treasureMapEl(5)),
        h('h2.entry-title', {}, 'TREASURE FOUND! Days 1 to 10, recovered.'),
      ];
      buttons = [back];
      back.classList.add('primary');
    } else {
      top = [
        fresh ? pipSays([line('codeRight')], { pose: 'cheering', compact: true }) : null,
        h('div.motif-big', { html: motifSvg(e.motif?.id ?? '', 96) }),
        h('h2.entry-title', {}, fresh ? 'Solved!' : `${label}: solved`),
      ];
      if (done && !opts.sandbox && index === entries.length - 1) {
        buttons = [h('p.next-line', {}, 'That was the last box. One thing left…'),
          h('button.btn.primary.big', { onclick: () => go('#/results') }, 'See your results'), back];
      } else {
        back.classList.add('primary');
        buttons = [back];
      }
    }

    // engine spec 13: a solved entry can be replayed for fun from its read-only result
    const again = !fresh && !opts.sandbox && !opts.replay
      ? h('div.stack', {},
          pipSays([line('replay')], { pose: 'cheering', compact: true }),
          h('button.btn.primary.big', { type: 'button', onclick: () => go(`#/replay/${e.id}`) }, 'Play it again'))
      : null;
    const body = h('section.result', {},
      ...top,
      again,
      table,
      h('p.total-line', {}, 'Total score: ', h('b', {}, `${totalOf(st())}`)),
      isPlainChapter || done ? null : whatsNext(),
      h('div.stack', {}, ...buttons),
      backupRow(),
    );
    stageEl.append(body);
    if (fresh) {
      sfx.play('solve');
      confetti();
    }
  }

  /** Replay (engine spec 13): the reveal picture and text, "Again" and "Back to the calendar". Nothing is stored. */
  function showReplayEnd(bonus: boolean) {
    stage = 'reveal';
    stageEl.classList.remove('playing');
    stageEl.classList.add('scroll', 'revealed');
    const picture = e.kind === 'chapter' && !e.code
      ? h('div.map-card', {}, treasureMapEl(e.number))
      : h('div.motif-big', { html: motifSvg(e.motif?.id ?? '', 112) });
    const panel = h('section.reveal', {},
      picture,
      ...e.revealText.map((t) => h('p.reveal-text', {}, fillVars(t))),
      bonus ? h('p.next-line', {}, 'Bonus star!') : null,
      h('div.two-choices', {},
        h('button.btn', { type: 'button', onclick: () => go(opts.back) }, 'Back to the calendar'),
        h('button.btn.primary', { type: 'button', onclick: () => { sfx.play('tap'); showPlay(); } }, 'Again'),
      ),
    );
    stageEl.append(panel);
    sfx.play('good');
    requestAnimationFrame(() =>
      stageEl.scrollTo({ top: Math.max(0, panel.offsetTop - stageEl.clientHeight * 0.4), behavior: reducedMotion() ? 'auto' : 'smooth' }),
    );
  }

  function finishNow() {
    if (stage === 'intro') showPlay();
    if (stage !== 'play' || !game) return;
    if (game.finishNow) game.finishNow();
    else onComplete();
  }

  // ---------- hints ----------
  function openHints() {
    sfx.play('tap');
    const sheet = openSheet('Hints');
    const paint = () => {
      sheet.body.innerHTML = '';
      const taken = es().hints as number;
      const list = h('ol.hint-list');
      e.hints.forEach((hint, i) => {
        if (i < taken) list.append(h('li.hint.taken', {}, h('span.hint-name', {}, HINT_NAMES[i]), h('p', {}, fillVars(hint.text))));
      });
      if (taken) sheet.body.append(list);
      if (solved() && !opts.replay) {
        sheet.body.append(h('p.muted', {}, taken ? 'Already solved: no more hints needed.' : 'Solved without a single hint. Show-off.'));
        return;
      }
      if (taken < 3) {
        const step = taken as 0 | 1 | 2;
        const price = opts.replay ? 0 : config.hintCost[step];
        sheet.body.append(
          h('div.hint-next', {},
            h('p', {}, h('b', {}, HINT_NAMES[step]), opts.replay ? ': free in a replay.' : ` costs ${price} points.`),
            h('button.btn.primary', {
              onclick: () => {
                es().hints = (step + 1) as 1 | 2 | 3;
                session.commit();
                sfx.play('hint');
                if (e.hints[step].easyMode) game?.setEasyMode?.(true);
                if (e.hints[step].solve) {
                  if (game && stage === 'play') game.solve?.();
                  else if (stage === 'intro') pendingSolve = true;
                  sheet.close();
                }
                paintWorth();
                paint();
              },
            }, opts.replay ? 'Show me' : `Show me (−${price})`),
          ),
        );
      } else {
        sheet.body.append(h('p.muted', {}, "That's every hint I have!"));
      }
      if (!opts.replay) sheet.body.append(pipSays([line('hintUpsell')], { pose: 'thinking', compact: true }));
    };
    paint();
  }

  // ---------- codes ----------
  function codeForm(onSolved?: () => void): HTMLElement {
    const input = h('input.text-input.code-input', {
      type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false',
      maxlength: 20, placeholder: 'CODE', 'aria-label': 'Box code', enterkeyhint: 'go',
    });
    const reply = h('div.code-reply');
    const form = h('form.code-form', {
      onsubmit: (ev: Event) => {
        ev.preventDefault();
        const value = input.value;
        if (!value.trim()) return;
        const cur = codeCur();
        const s = st();
        const curId = entries[cur]?.id;
        const outcome = classifyCode(entries, value, cur, s.progress, curId ? s.local.wrongSeen[curId] : [], config.rescueCode);
        if (outcome.kind === 'rescue' && curId) {
          onSolved?.();
          rescue(cur);
          return;
        }
        const wrongBefore = curId ? s.entries[curId].wrong : 0;
        if (curId) {
          s.progress = applyCode(
            { progress: s.progress, entry: s.entries[curId], wrongSeen: s.local.wrongSeen[curId] },
            outcome, cur, value,
          );
        }
        session.commit();
        paintWorth();
        if (outcome.kind === 'solved') {
          onSolved?.();
          celebrate = curId!;
          if (cur === index) showResult();
          else go(entryRoute(entries[cur]));
          return;
        }
        input.value = '';
        reply.innerHTML = '';
        reply.append(codeReply(outcome, wrongBefore, cur));
      },
    },
      h('div.code-row', {}, input, h('button.btn.primary', { type: 'submit' }, 'Check')),
      reply,
    );
    return form;
  }

  function codeReply(o: CodeOutcome, wrongBefore: number, cur: number): HTMLElement {
    const motifOf = (i: number) => (entries[i].motif?.name ?? 'other').toLowerCase();
    switch (o.kind) {
      case 'wrongBox': {
        sfx.play('bad');
        const capped = wrongBefore >= config.wrongBoxCap;
        const ce = entries[cur];
        return h('div', {},
          pipSays(lines('codeWrongBox', { motif: motifOf(o.entryIndex) }), { pose: 'shocked', compact: true, stacked: true }),
          h('p.penalty', {}, capped ? 'No extra penalty: the wrong-box limit is reached.' : `−${config.wrongBoxCost} points. Worth ${available(baseFor(ce), st().entries[ce.id])} now.`),
        );
      }
      case 'wrongAgain':
        sfx.play('tap');
        return pipSays([line('codeWrongAgain', { motif: motifOf(o.entryIndex) })], { pose: 'thinking', compact: true });
      case 'already':
        sfx.play('tap');
        return pipSays([line('codeAlready')], { pose: 'happy', compact: true });
      case 'vaultEarly':
        sfx.play('bad');
        return pipSays([line('codeVaultEarly')], { pose: 'shocked', compact: true });
      default:
        sfx.play('bad');
        return pipSays([line('codeTypo')], { pose: 'thinking', compact: true });
    }
  }

  function openCodeSheet() {
    sfx.play('tap');
    const sheet = openSheet('I have a code');
    sheet.body.append(
      h('p.muted', {}, 'Type the code from the slip inside the box.'),
      codeForm(() => sheet.close()),
    );
    (sheet.body.querySelector('input') as HTMLInputElement | null)?.focus();
  }

  // ---------- start ----------
  /**
   * Rescue code (engine spec 12.3): the puzzle counts as finished, hints reset to 0,
   * the bonus is set where the entry has one. Box entries go to the reveal; A1–A4 are solved.
   */
  function rescue(cur: number) {
    const ce = entries[cur];
    const s = st();
    s.entries[ce.id].hints = 0;
    if (ce.bonus) s.entries[ce.id].bonus = true;
    rescued = ce.id;
    if (!ce.code) {
      s.progress = Math.max(s.progress, cur + 1);
      celebrate = ce.id;
    }
    session.commit();
    paintWorth();
    sfx.play('hint');
    if (cur !== index) {
      go(opts.sandbox ? `#/gm/play/${ce.id}` : entryRoute(ce));
      return;
    }
    if (ce.code) showReveal();
    else showResult();
  }

  async function start() {
    if (opts.replay) {
      showPlay(); // no intro, no date gate: the game starts straight away
      return;
    }
    if (solved()) {
      showResult();
      return;
    }
    if (rescued === e.id && e.code) {
      showReveal();
      return;
    }
    const t = today();
    if (isBefore(t, e.date) && !st().local.earlyOk.includes(e.id)) {
      if (config.strictDates) {
        clearStage();
        stageEl.classList.add('scroll');
        stageEl.append(h('div.intro', {},
          pipSays([`This one opens on ${shortDate(e.date)}. Patience, detective!`], { pose: 'thinking' }),
          h('button.btn.primary', { onclick: () => go(opts.back) }, 'Back to the calendar'),
        ));
        return;
      }
      showIntro();
      const ok = await confirmSheet({
        title: shortDate(e.date),
        lines: [line('earlyDate', { date: shortDate(e.date) })],
        yes: 'Play early',
        no: "I'll wait",
      });
      if (!alive) return;
      if (!ok) {
        go(opts.back);
        return;
      }
      st().local.earlyOk.push(e.id);
      session.commit();
      return;
    }
    showIntro();
  }
  void start();

  return () => {
    alive = false;
    game?.destroy();
    game = null;
    closeAllSheets();
    root.classList.remove('entry-screen');
  };
}

