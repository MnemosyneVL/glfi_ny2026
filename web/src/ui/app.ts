import { entries } from '../content/entries';
import { setMuted, sfx } from '../audio/sfx';
import { realSession, type GameState, type Session } from '../state/store';
import { totalScore } from '../state/scoring';
import { gmSession } from '../state/session';
import { shortDate } from '../state/clock';
import { h, line } from './dom';

// Shared app-level helpers: the real session, mute, score, banners.

export const real: Session = realSession();
setMuted(real.state.local.muted);

export function totalOf(state: GameState): number {
  return totalScore(entries, { progress: state.progress, entries: entries.map((e) => state.entries[e.id]) });
}

export function go(hash: string) {
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}

/** Mute toggle. Mute always lives in the real save, also during sandbox play. */
export function muteButton(): HTMLButtonElement {
  const b = h('button.icon-btn', { 'aria-label': 'Sound on or off' });
  const paint = () => {
    const m = real.state.local.muted;
    b.textContent = m ? '🔇' : '🔊';
    b.setAttribute('aria-pressed', String(m));
    b.title = m ? 'Sound off' : 'Sound on';
  };
  b.onclick = () => {
    real.state.local.muted = !real.state.local.muted;
    real.commit();
    setMuted(real.state.local.muted);
    paint();
    sfx.play('tap');
  };
  paint();
  return b;
}

export function scoreChip(state: GameState): HTMLElement {
  return h('div.score-chip', { title: 'Score' }, h('span.star', {}, '★'), ` ${totalOf(state)}`);
}

/** The thin banners at the top of every screen (GM date override). */
export function renderBanners(host: HTMLElement) {
  host.innerHTML = '';
  const d = gmSession.dateOverride;
  if (d) host.append(h('div.banner.gm', {}, `GM: pretending today is ${shortDate(d)}`));
  if (gmSession.unlockAll) host.append(h('div.banner.gm', {}, 'GM: unlock all is on'));
}

export function lockedLine(): string {
  return line('locked');
}
