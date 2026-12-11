import { h } from '../../ui/dom';
import type { Sfx } from '../types';

// Small pieces shared by the adventure games.

export const PARCHMENT = '#F3E3B5';
export const INK = '#5B3A1E';

/** A digit wheel (0–9) with big up and down buttons. Wraps around. */
export function digitWheel(sfx: Sfx, label: string, onChange?: (v: number) => void) {
  let value = 0;
  const shown = h('div.wheel-digit', { 'aria-live': 'polite' }, '0');
  const mark = h('div.wheel-mark');
  const set = (v: number) => {
    value = (v + 10) % 10;
    shown.textContent = String(value);
    onChange?.(value);
  };
  let locked = false;
  const up = h('button.wheel-btn', { type: 'button', 'aria-label': `${label} up`, onclick: () => { if (!locked) { sfx.play('tick'); set(value + 1); } } }, '▲');
  const down = h('button.wheel-btn', { type: 'button', 'aria-label': `${label} down`, onclick: () => { if (!locked) { sfx.play('tick'); set(value - 1); } } }, '▼');
  const el = h('div.wheel', { role: 'group', 'aria-label': label }, up, shown, down, mark);
  return {
    el,
    get value() { return value; },
    set,
    setLocked(v: boolean) { locked = v; },
    /** Show a tick or a cross under the wheel for a while. */
    flash(ok: boolean, ms = 2000) {
      mark.textContent = ok ? '✓' : '✗';
      mark.className = 'wheel-mark ' + (ok ? 'ok' : 'no');
      window.setTimeout(() => { mark.textContent = ''; mark.className = 'wheel-mark'; }, ms);
    },
  };
}

export function shake(el: HTMLElement) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

/** Timers that are all cleared on destroy. */
export function timerBag() {
  const ids = new Set<number>();
  return {
    later(fn: () => void, ms: number) {
      const id = window.setTimeout(() => { ids.delete(id); fn(); }, ms);
      ids.add(id);
    },
    clear() { for (const id of ids) window.clearTimeout(id); ids.clear(); },
  };
}
