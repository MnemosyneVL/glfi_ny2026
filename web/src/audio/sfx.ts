import type { Sfx, SfxName } from '../games/types';

// Synthesised chiptune blips with WebAudio. The AudioContext is created on the
// first user gesture (iOS needs that); mute is owned by the caller.

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(m: boolean) {
  muted = m;
}

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return;
  }
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  try {
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'square', vol = 0.08, slideTo?: number) {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(start: number, dur: number, vol = 0.06) {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  g.gain.value = vol;
  src.buffer = buf;
  src.connect(g).connect(ctx.destination);
  src.start(t0);
}

const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, A4 = 440;

const effects: Record<SfxName, () => void> = {
  tap: () => tone(880, 0, 0.05, 'square', 0.05),
  good: () => { tone(C5, 0, 0.08); tone(G5, 0.08, 0.14); },
  bad: () => { tone(220, 0, 0.12, 'square', 0.07); tone(165, 0.11, 0.2, 'square', 0.07); },
  hint: () => { tone(E5, 0, 0.07, 'triangle', 0.12); tone(A4 * 2, 0.07, 0.12, 'triangle', 0.12); },
  snap: () => { tone(1320, 0, 0.04, 'square', 0.05); tone(660, 0.03, 0.06, 'triangle', 0.1); },
  solve: () => {
    [C5, E5, G5, C6].forEach((f, i) => tone(f, i * 0.1, 0.12));
    tone(C6, 0.42, 0.4, 'square', 0.07);
    tone(G5, 0.42, 0.4, 'triangle', 0.1);
  },
  tick: () => tone(1200, 0, 0.03, 'square', 0.03),
  drumroll: () => { for (let i = 0; i < 24; i++) noise(i * 0.06, 0.05, 0.03 + i * 0.002); },
  slam: () => {
    noise(0, 0.25, 0.12);
    tone(110, 0, 0.35, 'square', 0.1, 55);
    [C5, E5, G5].forEach((f) => tone(f, 0.1, 0.8, 'triangle', 0.09));
  },
};

export const sfx: Sfx = {
  note(freq: number, ms: number) {
    if (muted || !ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    tone(freq, 0, ms / 1000, 'triangle', 0.14);
  },
  muted() {
    return muted;
  },
  play(name: SfxName) {
    if (muted || !ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    try {
      effects[name]();
    } catch {
      /* ignore audio errors */
    }
  },
};
