/**
 * 8-bit sound effects for the pixel page, made with the browser's own audio (square and triangle waves):
 * no library, no sound files. Off by default; the visitor turns them on with the switch in the header,
 * and the choice is remembered in this browser.
 */
const KEY = 'ca-sound';
let ctx: AudioContext | null = null;
let on = false;
try { on = localStorage.getItem(KEY) === 'on'; } catch { /* private mode: stays off */ }

const listeners = new Set<(v: boolean) => void>();

export const soundOn = () => on;
export function onSoundChange(fn: (v: boolean) => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }

export function setSound(v: boolean) {
  on = v;
  try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch { /* ignore */ }
  if (v) { ctx ??= new AudioContext(); void ctx.resume(); }
  listeners.forEach((fn) => fn(v));
}

/** One note: frequency in Hz, start offset and length in seconds. */
function note(freq: number, at: number, len: number, type: OscillatorType = 'square', vol = 0.05) {
  if (!on || !ctx) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}

export const sfx = {
  /** pointer lands on a button or link */
  hover: () => note(1320, 0, 0.03, 'square', 0.025),
  /** a button or link is pressed */
  click: () => { note(660, 0, 0.05); note(990, 0.05, 0.08); },
  /** a new section (level) comes into view */
  level: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.07, 0.09, 'square', 0.04)),
  /** a block lands, pitch by how hard it hit */
  bump: (force: number) => note(110 + Math.min(force, 12) * 18, 0, 0.06, 'triangle', Math.min(0.02 + force * 0.006, 0.07)),
  /** one footstep of the mascot */
  step: () => note(180, 0, 0.035, 'triangle', 0.03),
  /** the mascot says hello */
  hello: () => [784, 1047, 1319].forEach((f, i) => note(f, i * 0.06, 0.07, 'square', 0.035)),
  /** sound just switched on */
  coin: () => { note(988, 0, 0.07); note(1319, 0.07, 0.22); },
};
