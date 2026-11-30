// Звуки: короткие сигналы, синтезированные в Web Audio (без файлов). Выключаются в профиле.
import { store } from './store.js';

let ctx = null;
function audio() {
  if (ctx) return ctx;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  try { ctx = AC ? new AC() : null; } catch { ctx = null; }
  return ctx;
}
function tone(a, freq, t, d, type = 'triangle', vol = 0.18) {
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  const t0 = a.currentTime + t;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g).connect(a.destination);
  o.start(t0); o.stop(t0 + d + 0.05);
}
const SONGS = {
  ok: [[660, 0, 0.12], [990, 0.09, 0.22]],
  bad: [[220, 0, 0.18, 'square', 0.06], [185, 0.12, 0.25, 'square', 0.05]],
  tap: [[880, 0, 0.05, 'sine', 0.06]],
  done: [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.4]],
  chest: [[392, 0, 0.12], [523, 0.1, 0.12], [659, 0.2, 0.12], [784, 0.3, 0.12], [1047, 0.4, 0.5, 'sine', 0.2]]
};
export function sfx(name) {
  if (store.state?.mute) return;
  const a = audio();
  if (!a) return;
  if (a.state === 'suspended') a.resume().catch(() => {});
  for (const [f, t, d, type, vol] of SONGS[name] || []) tone(a, f, t, d, type, vol);
}
