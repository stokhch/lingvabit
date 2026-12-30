// Песочница тропы «Как учиться»: «Дворец памяти» (запомни предметы по местам и вспомни их) и таймер «Помидор».
import { esc, $, $$, toast } from '../ui.js';
import { bit } from '../mascot.js';
import { sfx } from '../sfx.js';
import { store } from '../store.js';
import * as G from '../game.js';
import * as fx from '../fx.js';
import * as M from '../learn/memory.js';

export function renderLearnLab(view) {
  let tab = 'mem', n = 6, st = null, phase = 'setup', palace = true;
  let timer = null, left = M.POMODORO.work, mode = 'work', running = false;

  const stop = () => { if (timer) clearInterval(timer); timer = null; running = false; };

  function memHtml() {
    if (phase === 'setup') return `<p>Покажу ${n} предметов. Запомни их и потом найди среди других. Попробуй <b>дворец памяти</b>: мысленно положи каждый предмет в своё место квартиры.</p>
      <div class="row gap wrap"><span>Сколько предметов:</span>${[4, 6, 8, 10].map(k => `<button class="btn small ${k === n ? '' : 'ghost'}" data-n="${k}">${k}</button>`).join('')}</div>
      <label class="ll-check"><input type="checkbox" id="ll-palace" ${palace ? 'checked' : ''}> Подсказать места во дворце</label>
      <button class="btn big" id="ll-go">Начать</button>`;
    if (phase === 'show') return `<p class="lead">Запоминай! ${palace ? 'Представь каждый предмет в его месте — чем смешнее картинка, тем лучше.' : ''}</p>
      <div class="ll-show">${st.targets.map((t, k) => `<div class="card ll-thing"><span class="ll-emo">${M.THINGS[t][0]}</span><b>${esc(M.THINGS[t][1])}</b>${palace ? `<small>${esc(M.placeOf(st, k))}</small>` : ''}</div>`).join('')}</div>
      <button class="btn big" id="ll-hide">Готово — спрятать</button>`;
    const sc = M.score(st);
    return `<p class="lead">${st.done ? `Найдено ${sc} из ${st.n}.` : `Найди ${st.n} предметов, которые были. ${palace ? 'Пройди мысленно по маршруту: дверь, коврик, вешалка…' : ''}`}</p>
      <div class="ll-grid">${st.grid.map(t => { const p = st.picked.includes(t), hit = st.targets.includes(t); return `<button class="ll-cell ${p ? (hit ? 'hit' : 'miss') : st.done && hit ? 'missed' : ''}" data-t="${t}" ${p || st.done ? 'disabled' : ''}><span>${M.THINGS[t][0]}</span><small>${esc(M.THINGS[t][1])}</small></button>`; }).join('')}</div>
      ${st.done ? `<div class="card cl-fin">${bit(sc === st.n ? 'happy' : 'think', 72)}<p>${sc === st.n ? 'Все предметы на месте! Попробуй больше.' : 'Хорошая тренировка. С дворцом памяти обычно получается лучше — попробуй ещё раз.'}</p><button class="btn" id="ll-again">Ещё раз</button></div>` : ''}`;
  }

  function timerHtml() {
    const total = mode === 'work' ? M.POMODORO.work : M.POMODORO.rest, share = 1 - left / total;
    return `<p>25 минут — работа без отвлечений, 5 минут — отдых. Перед началом реши, что именно сделаешь. Телефон — подальше!</p>
      <div class="ll-tomato ${mode}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="64" r="44" fill="${mode === 'work' ? '#ff6b6b' : '#69db7c'}"/><path d="M60 20l-10-8 10 4 6-10 2 12 12-2-10 8" fill="#51cf66"/><circle id="ll-ring" cx="60" cy="64" r="44" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="${(276 * share).toFixed(1)} 276" transform="rotate(-90 60 64)" opacity=".7"/></svg>
        <div class="ll-time" id="ll-time">${M.fmt(left)}</div><div class="ll-mode">${mode === 'work' ? 'Работаем' : 'Отдыхаем'}</div></div>
      <div class="row gap center"><button class="btn big" id="ll-start">${running ? 'Пауза' : 'Старт'}</button><button class="btn ghost" id="ll-reset">Сначала</button></div>`;
  }

  function draw() {
    view.innerHTML = `<section class="band learnlab">
      <div class="row gap">${bit('happy', 72)}<div><h1>Мастерская учёбы</h1>
        <p class="lead">Потренируй память приёмом чемпионов и попробуй работать «помидорами».</p></div></div>
      <div class="aid-tabs"><button class="btn ${tab === 'mem' ? '' : 'ghost'}" data-tab="mem">Дворец памяти</button><button class="btn ${tab === 'timer' ? '' : 'ghost'}" data-tab="timer">Помидор</button></div>
      ${tab === 'mem' ? memHtml() : timerHtml()}
    </section>`;
    $$('[data-tab]', view).forEach(b => b.onclick = () => { tab = b.dataset.tab; sfx('tap'); draw(); });
    $$('[data-n]', view).forEach(b => b.onclick = () => { n = +b.dataset.n; draw(); });
    const pc = $('#ll-palace', view); if (pc) pc.onchange = () => { palace = pc.checked; };
    const go = $('#ll-go', view); if (go) go.onclick = () => { st = M.newMemory(n); phase = 'show'; sfx('ok'); draw(); };
    const hide = $('#ll-hide', view); if (hide) hide.onclick = () => { phase = 'recall'; sfx('tap'); draw(); };
    $$('[data-t]', view).forEach(b => b.onclick = () => {
      const r = M.pick(st, +b.dataset.t); if (!r) return;
      sfx(r.hit ? 'ok' : 'bad');
      if (st.done && M.score(st) === st.n) {
        const S = store.state; S.stats.memWins = (S.stats.memWins || 0) + 1;
        if (S.stats.memWins === 1) { G.addCoins(S, 10); toast('Первый идеальный дворец памяти: +10 монет!'); }
        store.save(); sfx('done');
      }
      draw();
      if (st.done && M.score(st) === st.n) fx.burst($('.cl-fin', view), { n: 24, spread: 100 });
    });
    const ag = $('#ll-again', view); if (ag) ag.onclick = () => { phase = 'setup'; draw(); };
    const start = $('#ll-start', view); if (start) start.onclick = () => {
      if (running) { stop(); draw(); return; }
      running = true; sfx('tap');
      timer = setInterval(() => {
        left--;
        if (left <= 0) {
          sfx('done'); toast(mode === 'work' ? 'Помидор готов! Отдохни 5 минут.' : 'Перерыв окончен. Следующий помидор?');
          mode = mode === 'work' ? 'rest' : 'work'; left = M.POMODORO[mode]; stop(); draw(); return;
        }
        const t = $('#ll-time', view); if (t) t.textContent = M.fmt(left); else stop();
        const ring = $('#ll-ring', view); if (ring) ring.setAttribute('stroke-dasharray', `${(276 * (1 - left / M.POMODORO[mode])).toFixed(1)} 276`);
      }, 1000);
      draw();
    };
    const rs = $('#ll-reset', view); if (rs) rs.onclick = () => { stop(); mode = 'work'; left = M.POMODORO.work; draw(); };
  }
  draw();
  return () => stop();
}
