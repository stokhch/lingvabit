// Песочница тропы «Первая помощь»: тренажёр «Что делать?» и «Звонок 112».
import { esc, $, $$, toast } from '../ui.js';
import { bit } from '../mascot.js';
import { sfx } from '../sfx.js';
import { store } from '../store.js';
import * as G from '../game.js';
import * as fx from '../fx.js';
import { artFor } from '../art/index.js';
import * as A from '../aid/scenes.js';

export function renderAidTrainer(view) {
  let tab = 'scene';
  let st = null, msg = '';
  let call = { i: 0, wrong: 0, log: [], opts: A.callOptions(0) };

  const award = key => {
    const S = store.state; S.stats[key] = (S.stats[key] || 0) + 1;
    if (S.stats[key] === 1) { G.addCoins(S, 10); toast('Первый пройденный тренажёр: +10 монет!'); }
    store.save();
  };

  function scenesList() {
    return `<p class="muted">Выбери случай. Нажимай на шаги по порядку, но осторожно: среди них есть вредные советы.</p>
      <div class="aid-cases">${A.SCENES.map(s => `<button class="card aid-case" data-sc="${s.id}">${artFor(s.pic, 'aid-mini')}<b>${esc(s.title)}</b></button>`).join('')}</div>`;
  }

  function sceneHtml() {
    const sc = A.sceneOf(st), fin = A.sceneDone(st), stars = A.sceneStars(st);
    return `<div class="aid-scene">
      <div class="row gap">${artFor(sc.pic, 'aid-pic')}<div><h2>${esc(sc.title)}</h2><p>${esc(sc.story)}</p></div></div>
      <ol class="aid-done">${sc.steps.map((s, i) => `<li class="${i < st.done.length ? 'ok' : ''}">${i < st.done.length ? esc(s) : '…'}</li>`).join('')}</ol>
      <p class="aid-msg ${/^(Верно|Всё правильно)/.test(msg) ? 'good' : ''}" aria-live="polite">${esc(msg)}</p>
      ${fin ? `<div class="card aid-fin"><p class="dd-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p><p>${st.mistakes ? `Ошибок: ${st.mistakes}. Попробуй ещё раз без ошибок!` : 'Без единой ошибки!'}</p><button class="btn" id="aid-back">Другой случай</button></div>`
      : `<div class="aid-pool">${st.pool.filter(t => !st.done.includes(t)).map(t => `<button class="btn ghost" data-step="${esc(t)}">${esc(t)}</button>`).join('')}</div>
         <button class="btn ghost small" id="aid-back">← Все случаи</button>`}
    </div>`;
  }

  function callHtml() {
    const fin = call.i >= A.CALL.steps.length;
    return `<div class="aid-call">
      <p class="lead">${esc(A.CALL.intro)}</p>
      <div class="aid-chat">${call.log.map(([who, t]) => `<div class="aid-bubble ${who}">${esc(t)}</div>`).join('')}
        ${fin ? '' : `<div class="aid-bubble disp">${esc(A.CALL.steps[call.i].q)}</div>`}</div>
      <p class="aid-msg ${/^(Верно|Всё правильно)/.test(msg) ? 'good' : ''}" aria-live="polite">${esc(msg)}</p>
      ${fin ? `<div class="card aid-fin"><h3>Помощь в пути!</h3><p>${call.wrong ? `Неудачных ответов: ${call.wrong}.` : 'Все ответы чёткие и спокойные — так и нужно.'}</p><button class="btn" id="call-again">Ещё раз</button></div>`
      : `<div class="aid-pool">${call.opts.map(t => `<button class="btn ghost" data-ans="${esc(t)}">${esc(t)}</button>`).join('')}</div>`}
    </div>`;
  }

  function draw() {
    view.innerHTML = `<section class="band aidtrainer">
      <div class="row gap">${bit('happy', 72)}<div><h1>Тренажёр первой помощи</h1>
        <p class="lead">Потренируйся, пока всё спокойно: тогда в настоящей ситуации будет легче не растеряться. Помни: сначала безопасность, потом позови взрослого и звони 112.</p></div></div>
      <div class="tabs aid-tabs"><button class="btn ${tab === 'scene' ? '' : 'ghost'}" data-tab="scene">Что делать?</button><button class="btn ${tab === 'call' ? '' : 'ghost'}" data-tab="call">Звонок 112</button></div>
      ${tab === 'call' ? callHtml() : st ? sceneHtml() : scenesList()}
      <p class="muted small aid-note">Это учебный тренажёр. Настоящим навыкам, особенно реанимации, учат на курсах с инструктором.</p>
    </section>`;

    $$('[data-tab]', view).forEach(b => b.onclick = () => { tab = b.dataset.tab; msg = ''; sfx('tap'); draw(); });
    $$('[data-sc]', view).forEach(b => b.onclick = () => { st = A.newScene(b.dataset.sc); msg = ''; sfx('tap'); draw(); });
    const back = $('#aid-back', view); if (back) back.onclick = () => { st = null; msg = ''; draw(); };
    $$('[data-step]', view).forEach(b => b.onclick = () => {
      const r = A.tapStep(st, b.dataset.step);
      if (!r) return;
      if (r.harm) { msg = `Так нельзя: ${r.why}`; sfx('bad'); }
      else if (r.early) { msg = r.hint; sfx('bad'); }
      else { msg = r.done ? 'Всё правильно. Отличная помощь!' : 'Верно!'; sfx(r.done ? 'done' : 'ok'); }
      draw();
      if (r.done) { award('aidWins'); fx.burst($('.aid-fin', view), { n: 24, spread: 100 }); }
    });
    $$('[data-ans]', view).forEach(b => b.onclick = () => {
      const t = b.dataset.ans;
      if (A.callRight(call.i, t)) {
        call.log.push(['disp', A.CALL.steps[call.i].q], ['me', t]);
        call.i++; msg = ''; sfx('ok');
        if (call.i < A.CALL.steps.length) call.opts = A.callOptions(call.i);
        else { sfx('done'); award('callWins'); }
      } else { call.wrong++; msg = A.CALL.steps[call.i].h; sfx('bad'); }
      draw();
      if (call.i >= A.CALL.steps.length && !call.wrong) fx.burst($('.aid-fin', view), { n: 24, spread: 100 });
    });
    const again = $('#call-again', view);
    if (again) again.onclick = () => { call = { i: 0, wrong: 0, log: [], opts: A.callOptions(0) }; msg = ''; draw(); };
  }
  draw();
}
