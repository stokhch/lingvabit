// Звуки: короткие сигналы, синтезированные в Web Audio (без файлов). Выключаются кнопкой-динамиком (в шапке, в уроках и играх) или в профиле.
import { store } from './store.js';
import { icon } from './ui.js';

// Кнопка-динамик: одна и та же настройка (store.state.mute) — в шапке, в уроках, играх и профиле
export function muteBtn(cls = '') {
  const m = !!store.state?.mute;
  return `<button class="icon-btn mute-btn ${cls}" data-mute aria-pressed="${m}" aria-label="${m ? 'Включить звук' : 'Выключить звук'}" title="${m ? 'Звук выключен' : 'Звук включён'}">${icon(m ? 'mute' : 'sound')}</button>`;
}
export function toggleMute() {
  store.state.mute = !store.state.mute; store.save();
  document.querySelectorAll('[data-mute]').forEach(b => { b.outerHTML = muteBtn(b.className.replace(/\b(icon-btn|mute-btn)\b/g, '').trim()); });
  document.dispatchEvent(new CustomEvent('mutechange'));
  if (!store.state.mute) sfx('tap');
}
if (typeof document !== 'undefined') document.addEventListener('click', e => { if (e.target.closest('[data-mute]')) { e.preventDefault(); toggleMute(); } });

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
  eat: [[880, 0, 0.06, 'square', 0.05], [1320, 0.05, 0.09, 'square', 0.04]],
  hurt: [[300, 0, 0.12, 'sawtooth', 0.06], [200, 0.08, 0.16, 'sawtooth', 0.05]],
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
