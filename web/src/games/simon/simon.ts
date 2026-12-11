import type { GameFactory } from '../types';
import { h } from '../../ui/dom';
import { guardedButton, pipSays, twoChoices } from '../../ui/widgets';
import { spriteSvg, type Sprite } from '../../art/sprite';
import { pipSprites } from '../../art/pip';
import { motifSprites } from '../../art/motifs';
import { timerBag } from '../adventure/shared';
import { afterWrong, earnsBonus, makeSequence, press } from './logic';

// Day 19: Pip's Choir, a Simon-says round (design/puzzles/days16-19.md).

interface Cfg { seed: number; target: number; bonusAt: number; easyTarget: number }

const VOICES = [
  { name: 'Red', scarf: '#E5484D', freq: 262 },
  { name: 'Blue', scarf: '#4E7FD6', freq: 330 },
  { name: 'Green', scarf: '#3FA65A', freq: 392 },
  { name: 'Yellow', scarf: '#F2C14E', freq: 523 },
];

// The choir: Pip's family, with a scarf (S) instead of a bow tie.
const scarfRows = ['..KKSSSSSSSSKK..', '.KKKWWWWWSSWKKK.', '.KKWWWWWWSSWWKK.'];
const choirRows = (base: string[], open: boolean) => {
  const r = [...base];
  r.splice(8, 3, ...scarfRows);
  if (open) {
    r[6] = '..KKBWOPPOWBKK..';
    r[7] = '..KKKWWOOWWKKK..';
  }
  return r;
};
const choirSprite = (scarf: string, pose: 'idle' | 'sing' | 'shock'): Sprite => ({
  palette: { ...pipSprites.happy.palette, S: scarf },
  rows: pose === 'shock'
    ? (() => { const r = [...pipSprites.shocked.rows]; r.splice(8, 3, ...scarfRows); return r; })()
    : choirRows(pipSprites.happy.rows, pose === 'sing'),
});

export const createSimon: GameFactory = (ctx) => {
  const cfg = ctx.config as Cfg;
  const t = timerBag();
  const root = ctx.root;
  root.classList.add('sm');
  const seq = makeSequence(cfg.seed, cfg.bonusAt, VOICES.length);
  let easy = ctx.easyMode;
  let round = 1;
  let pos = 0;
  let phase: 'idle' | 'listen' | 'input' | 'bow' | 'done' = 'idle';
  let encore = false;
  let completed = 0;
  let waveTimer = 0;
  const target = () => (easy ? cfg.easyTarget : cfg.target);
  const timing = () => (easy ? { note: 480, gap: 200 } : { note: 320, gap: 130 });

  // ---- staff ----
  const staffNotes = h('div.sm-notes');
  const staff = h('div.sm-staff', {}, ...Array.from({ length: 5 }, () => h('span.sm-line')), staffNotes);
  // the day's own motif is only put in the page once the game is finished (no hidden leak)
  const bigNote = h('div.sm-bignote');

  // ---- choir ----
  const singers = VOICES.map((v, i) => {
    const art = h('span.sm-art', { html: spriteSvg(choirSprite(v.scarf, 'idle'), 64) });
    const b = h('button.sm-penguin', { type: 'button', 'aria-label': `${v.name} scarf penguin` }, art, h('span.sm-floater', {}, '♪'));
    b.style.setProperty('--scarf', v.scarf);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(i); });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(i); } });
    return { b, art };
  });
  const status = h('p.sm-status');
  const mutedLine = h('p.sm-muted', {}, 'Sound is off: watch who sings!');
  const talk = h('div.sm-talk');
  // two choices side by side, guarded against a shifted tap (engine spec 12.2); made when the choir bows
  const choices = h('div.sm-choices.hidden');
  const makeChoices = () => {
    choices.innerHTML = '';
    choices.append(twoChoices(
      guardedButton('btn', "That's enough singing", () => finish(false)),
      guardedButton('btn.primary', `Keep going for the bonus star (${cfg.bonusAt} notes)`, () => keepGoing()),
    ));
  };
  root.append(staff, bigNote, h('div.sm-choir', {}, ...singers.map((s) => s.b)), status, mutedLine, talk, choices);

  const paintMuted = () => mutedLine.classList.toggle('hidden', !ctx.sfx.muted());
  const pose = (i: number, p: 'idle' | 'sing' | 'shock') => { singers[i].art.innerHTML = spriteSvg(choirSprite(VOICES[i].scarf, p), 64); };

  function sing(i: number) {
    const { note } = timing();
    ctx.sfx.note(VOICES[i].freq, note);
    const b = singers[i].b;
    pose(i, 'sing');
    b.classList.remove('singing');
    void b.offsetWidth;
    b.classList.add('singing');
    t.later(() => { pose(i, 'idle'); b.classList.remove('singing'); }, note);
  }

  function playRound() {
    phase = 'listen';
    pos = 0;
    paintMuted();
    status.textContent = 'Listen…';
    const { note, gap } = timing();
    for (let k = 0; k < round; k++) t.later(() => sing(seq[k]), 500 + k * (note + gap));
    t.later(() => {
      if (phase !== 'listen') return;
      phase = 'input';
      status.textContent = 'Your turn!';
      armWave();
    }, 500 + round * (note + gap));
  }

  function armWave() {
    window.clearTimeout(waveTimer);
    singers.forEach((s) => s.b.classList.remove('wave'));
    if (!easy || phase !== 'input') return;
    waveTimer = window.setTimeout(() => {
      if (phase === 'input') singers[seq[pos]].b.classList.add('wave');
    }, 2000);
  }

  function onTap(i: number) {
    if (phase !== 'input') return;
    sing(i);
    const r = press(seq, round, pos, i);
    talk.innerHTML = '';
    if (r === 'wrong') {
      ctx.sfx.play('bad');
      window.clearTimeout(waveTimer);
      singers.forEach((_, k) => pose(k, 'shock'));
      t.later(() => singers.forEach((_, k) => pose(k, 'idle')), 700);
      // up to the target the round replays; in the encore a mistake ends it kindly
      const next = encore ? afterWrong(round, target()) : { replayRound: round };
      if ('endEncore' in next) {
        phase = 'done';
        talk.append(pipSays(['Lovely try! You still won.'], { pose: 'happy', compact: true }));
        t.later(() => finish(false), 1600);
      } else {
        phase = 'listen';
        talk.append(pipSays(['Oops! Once more from the top.'], { pose: 'shocked', compact: true }));
        t.later(playRound, 1200);
      }
      return;
    }
    pos++;
    armWave();
    if (r === 'roundDone') {
      phase = 'listen';
      completed = round;
      ctx.sfx.play('snap');
      addStaffNote();
      if (round >= cfg.bonusAt) { t.later(() => finish(true), 700); return; }
      if (!encore && round >= target()) { t.later(bow, 700); return; }
      round++;
      t.later(playRound, 900);
    }
  }

  function addStaffNote() {
    // one identical gold note per completed round, same line, evenly spaced:
    // the staff must not record the song (days16-19 revision 2)
    const k = staffNotes.children.length;
    const n = h('span.sm-note', {}, '♪');
    n.style.left = `${((k + 0.5) / cfg.bonusAt) * 100}%`;
    staffNotes.append(n);
  }

  function bow() {
    phase = 'bow';
    status.textContent = 'The choir takes a bow!';
    root.classList.add('bowing');
    makeChoices();
    choices.classList.remove('hidden');
  }

  function keepGoing() {
    if (phase !== 'bow') return;
    encore = true;
    root.classList.remove('bowing');
    choices.classList.add('hidden');
    round++;
    playRound();
  }

  function finish(bonus: boolean) {
    if (root.classList.contains('finished')) return;
    root.classList.add('finished');
    phase = 'done';
    window.clearTimeout(waveTimer);
    choices.classList.add('hidden');
    status.textContent = '';
    talk.innerHTML = '';
    staff.classList.add('merge');
    t.later(() => {
      bigNote.innerHTML = spriteSvg(motifSprites.note, 96);
      bigNote.classList.add('on');
      ctx.sfx.play('good');
      t.later(() => ctx.complete({ bonus: bonus && earnsBonus(completed, cfg.bonusAt) }), ctx.reducedMotion ? 400 : 1300);
    }, ctx.reducedMotion ? 100 : 700);
  }

  paintMuted();
  status.textContent = 'Get ready…';
  t.later(playRound, 600);

  return {
    setEasyMode(on: boolean) { easy = on; armWave(); },
    finishNow: () => finish(false),
    destroy() {
      t.clear();
      window.clearTimeout(waveTimer);
      root.innerHTML = '';
      root.classList.remove('sm', 'bowing', 'finished');
    },
  };
};
