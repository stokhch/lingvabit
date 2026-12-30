// Песочница тропы «Критическое мышление»: «Детектор фейков» и «Кривой график».
import { esc, $, $$, toast } from '../ui.js';
import { bit } from '../mascot.js';
import { sfx } from '../sfx.js';
import { store } from '../store.js';
import * as G from '../game.js';
import * as fx from '../fx.js';
import * as D from '../crit/detector.js';

const VALUES = [98, 96];

function chartSvg(min) {
  const [ha, hb] = D.barHeights(VALUES, min, 120);
  return `<svg class="cl-chart" viewBox="0 0 220 170" role="img" aria-label="Столбики ${VALUES.join(' и ')}, ось с ${min}">
    <path d="M30 10v140h180" fill="none" stroke="#2b2350" stroke-width="2"/>
    <text x="24" y="150" font-size="11" text-anchor="end">${min}</text><text x="24" y="${150 - 120 + 4}" font-size="11" text-anchor="end">${VALUES[0]}</text>
    <rect x="60" y="${150 - ha}" width="50" height="${ha}" fill="#9775fa" rx="3"/><rect x="130" y="${150 - hb}" width="50" height="${hb}" fill="#ffa94d" rx="3"/>
    <text x="85" y="165" font-size="12" text-anchor="middle" font-weight="700">А: ${VALUES[0]}</text><text x="155" y="165" font-size="12" text-anchor="middle" font-weight="700">Б: ${VALUES[1]}</text></svg>`;
}

export function renderCritLab(view) {
  let tab = 'news', st = D.newRound(), min = 95;

  function newsHtml() {
    if (D.roundOver(st)) return `<div class="card cl-fin">${bit(st.right >= 5 ? 'happy' : 'think', 80)}<h2>${st.right} из ${st.cards.length}</h2><p>${st.right === st.cards.length ? 'Фейки не пройдут!' : st.right >= 4 ? 'Хороший результат. Помни: источник, дата, эмоции.' : 'Уловки бывают хитрыми. Смотри на источник, дату и громкие слова — и попробуй ещё раз.'}</p><button class="btn" id="cl-again">Ещё раунд</button></div>`;
    const c = D.current(st), l = st.last;
    return `${l ? `<div class="cl-last ${l.ok ? 'ok' : 'bad'}"><b>${l.ok ? 'Верно!' : `Это ${D.VERDICTS[l.card.verdict].toLowerCase()}.`}</b> ${esc(l.card.why)}</div>` : ''}
      <div class="card cl-news"><div class="unit-n">Новость ${st.i + 1} из ${st.cards.length}</div><h2>${esc(c.t)}</h2><p class="muted">Источник: ${esc(c.src)}</p></div>
      <div class="cl-verdicts">${Object.entries(D.VERDICTS).map(([k, v]) => `<button class="btn ghost" data-v="${k}">${v}</button>`).join('')}</div>`;
  }

  function chartDyn() {
    const times = D.looksTimes(VALUES[0], VALUES[1], min);
    return `${chartSvg(min)}<p class="cl-times">${min === 0 ? 'Честный график: разница маленькая, всего 2%.' : `Кажется, что А больше Б в ${Number.isFinite(times) ? times.toFixed(1).replace('.', ',') : 'много'} раза. На самом деле разница всего 2%.`}</p>`;
  }
  function chartHtml() {
    return `<p class="muted">Одни и те же числа: ${VALUES[0]} и ${VALUES[1]}. Двигай, с какого числа начинается ось, и смотри, как меняется картинка.</p>
      <div id="cl-dyn">${chartDyn()}</div>
      <label class="cl-range">Ось начинается с <b id="cl-minv">${min}</b><input type="range" min="0" max="95" step="5" value="${min}" id="cl-min"></label>`;
  }

  function draw() {
    view.innerHTML = `<section class="band critlab">
      <div class="row gap">${bit('think', 72)}<div><h1>Лаборатория сомнений</h1>
        <p class="lead">Потренируйся отличать факты от мнений и фейков, а ещё посмотри, как график может обмануть, хотя числа в нём честные. Все новости здесь выдуманы для тренировки.</p></div></div>
      <div class="aid-tabs"><button class="btn ${tab === 'news' ? '' : 'ghost'}" data-tab="news">Детектор фейков</button><button class="btn ${tab === 'chart' ? '' : 'ghost'}" data-tab="chart">Кривой график</button></div>
      ${tab === 'news' ? newsHtml() : chartHtml()}
    </section>`;
    $$('[data-tab]', view).forEach(b => b.onclick = () => { tab = b.dataset.tab; sfx('tap'); draw(); });
    $$('[data-v]', view).forEach(b => b.onclick = () => {
      const r = D.answer(st, b.dataset.v);
      sfx(r.ok ? 'ok' : 'bad');
      if (D.roundOver(st)) {
        const S = store.state; S.stats.critRounds = (S.stats.critRounds || 0) + 1;
        if (S.stats.critRounds === 1) { G.addCoins(S, 10); toast('Первый раунд детектора: +10 монет!'); }
        store.save(); sfx('done');
      }
      draw();
      if (D.roundOver(st) && st.right === st.cards.length) fx.burst($('.cl-fin', view), { n: 24, spread: 100 });
    });
    const again = $('#cl-again', view); if (again) again.onclick = () => { st = D.newRound(); draw(); };
    const r = $('#cl-min', view); if (r) r.oninput = () => { min = +r.value; $('#cl-minv', view).textContent = min; $('#cl-dyn', view).innerHTML = chartDyn(); };
  }
  draw();
}
