// Песочница тропы «Английский для ИТ»: «Переведи сообщение» (нажми на слово — увидишь перевод) и «Словарик» с озвучкой.
// Озвучка — встроенный синтез речи браузера (speechSynthesis): работает без интернета, если в системе есть английский голос.
import { esc, $, $$, toast } from '../ui.js';
import { bit } from '../mascot.js';
import { sfx } from '../sfx.js';
import { store } from '../store.js';
import * as G from '../game.js';
import * as fx from '../fx.js';
import * as E from '../en/glossary.js';

const canSpeak = () => typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
function speak(text) {
  if (!canSpeak() || store.state.mute) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9;
  speechSynthesis.speak(u);
}

export function renderEnLab(view) {
  let tab = 'msg', order = E.shuffle(E.MESSAGES.map((_, i) => i)), i = 0, right = 0, answered = null, opts = [];
  const prep = () => { const m = E.MESSAGES[order[i]]; opts = E.shuffle([m.meaning, ...m.no]); answered = null; };
  prep();

  function msgHtml() {
    if (i >= order.length) return `<div class="card cl-fin">${bit('happy', 80)}<h2>${right} из ${order.length}</h2><p>Теперь английские ошибки не страшны!</p><button class="btn" id="en-again">Ещё раз</button></div>`;
    const m = E.MESSAGES[order[i]];
    return `<div class="unit-n">Сообщение ${i + 1} из ${order.length}</div>
      <div class="en-term">${E.tokens(m.text).map(t => t.ru !== undefined ? `<button class="en-w" data-ru="${esc(t.ru || '?')}" data-say="${esc(t.w)}">${esc(t.w)}</button>` : esc(t.w)).join('')}
        ${canSpeak() ? `<button class="icon-btn en-say" data-say="${esc(m.text)}" aria-label="Послушать">🔊</button>` : ''}</div>
      <p class="en-tip" id="en-tip">Нажми на слово, чтобы увидеть перевод.</p>
      <h3>Что это значит?</h3>
      <div class="cl-verdicts">${opts.map(o => `<button class="btn ${answered && o === m.meaning ? '' : 'ghost'}" data-o="${esc(o)}" ${answered ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
      ${answered ? `<div class="cl-last ${answered === m.meaning ? 'ok' : 'bad'}"><b>${answered === m.meaning ? 'Верно!' : 'Не совсем.'}</b> ${esc(m.text)} — ${esc(m.meaning)}.</div><button class="btn" id="en-next">Дальше</button>` : ''}`;
  }

  function dictHtml() {
    const words = Object.entries(E.GLOSSARY).filter(([w]) => w.length > 2).sort((a, b) => a[0].localeCompare(b[0]));
    return `<p class="muted">${canSpeak() ? 'Нажми на слово, чтобы услышать, как оно звучит.' : 'В этом браузере нет озвучки, но перевод виден всегда.'}</p>
      <div class="en-dict">${words.map(([w, ru]) => `<button class="en-card" data-say="${esc(w)}"><b>${esc(w)}</b><span>${esc(ru)}</span></button>`).join('')}</div>`;
  }

  function draw() {
    view.innerHTML = `<section class="band enlab">
      <div class="row gap">${bit('happy', 72)}<div><h1>Английский для компьютера</h1>
        <p class="lead">Программы говорят по-английски. Разбери настоящие сообщения: нажимай на слова, чтобы увидеть перевод${canSpeak() ? ', и слушай, как они звучат' : ''}.</p></div></div>
      <div class="aid-tabs"><button class="btn ${tab === 'msg' ? '' : 'ghost'}" data-tab="msg">Переведи сообщение</button><button class="btn ${tab === 'dict' ? '' : 'ghost'}" data-tab="dict">Словарик</button></div>
      ${tab === 'msg' ? msgHtml() : dictHtml()}
    </section>`;
    $$('[data-tab]', view).forEach(b => b.onclick = () => { tab = b.dataset.tab; sfx('tap'); draw(); });
    $$('.en-w', view).forEach(b => b.onclick = () => { $('#en-tip', view).innerHTML = `<b>${esc(b.dataset.say)}</b> — ${esc(b.dataset.ru)}`; $$('.en-w', view).forEach(x => x.classList.toggle('on', x === b)); speak(b.dataset.say); });
    $$('.en-say, .en-card', view).forEach(b => b.onclick = () => { speak(b.dataset.say); fx.hop(b); });
    $$('[data-o]', view).forEach(b => b.onclick = () => {
      answered = b.dataset.o; const ok = answered === E.MESSAGES[order[i]].meaning;
      if (ok) right++; sfx(ok ? 'ok' : 'bad'); draw();
    });
    const nx = $('#en-next', view); if (nx) nx.onclick = () => {
      i++;
      if (i < order.length) prep();
      else {
        const S = store.state; S.stats.enRounds = (S.stats.enRounds || 0) + 1;
        if (S.stats.enRounds === 1) { G.addCoins(S, 10); toast('Все сообщения разобраны: +10 монет!'); }
        store.save(); sfx('done');
      }
      draw();
    };
    const ag = $('#en-again', view); if (ag) ag.onclick = () => { order = E.shuffle(E.MESSAGES.map((_, k) => k)); i = 0; right = 0; prep(); draw(); };
  }
  draw();
}
