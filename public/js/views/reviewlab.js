// Песочницы троп agents и sec: «найди строку с проблемой» по карточкам, а для агентов ещё и проверка постановки задачи.
import { esc, $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import * as fx from '../fx.js';
import { AGENT_CARDS, SEC_CARDS, checkBrief } from '../review/cards.js';
import { shuffle } from '../lesson.js';
import { sfx } from '../sfx.js';

const SAMPLE = 'В src/orders.py добавь экспорт заказов в CSV. Сейчас менеджеры копируют таблицу руками. Без новых библиотек, схему базы не менять. Готово, когда проходит тест test_export_csv и файл открывается в Excel.';

function cardGame(box, cards, { lead, doneText }) {
  let deck = shuffle(cards.slice()), n = 0, score = 0, answered = null;
  function draw() {
    if (n >= deck.length) {
      box.innerHTML = `<div class="card sf-end">${bit(score >= deck.length - 1 ? 'happy' : 'think', 80)}<h2>Все карточки разобраны</h2>
        <p>Найдено с первого раза: <b>${score} из ${deck.length}</b>.</p><p class="small">${doneText}</p><button class="btn" id="rl-again">Ещё раз</button></div>`;
      $('#rl-again', box).onclick = () => { deck = shuffle(cards.slice()); n = 0; score = 0; answered = null; draw(); };
      return;
    }
    const c = deck[n];
    box.innerHTML = `<div class="sf-progress">Карточка ${n + 1} из ${deck.length}</div>
      <p class="small muted">${lead}</p>
      <article class="card rl-card"><h3>${esc(c.title)}</h3>
        <ol class="rl-lines">${c.lines.map((l, i) => `<li><button class="rl-line ${answered !== null ? (i === c.bad ? 'bad' : i === answered ? 'miss' : '') : ''}" data-i="${i}" ${answered !== null ? 'disabled' : ''}><code>${esc(l)}</code></button></li>`).join('')}</ol>
        ${answered !== null ? `<div class="sf-tip">${bit(answered === c.bad ? 'happy' : 'oops', 40)}<div><b>${answered === c.bad ? 'Верно!' : `Проблема в строке ${c.bad + 1}.`}</b> ${esc(c.why)}<div class="rl-fix"><b>Как исправить:</b> <code>${esc(c.fix)}</code></div></div></div>
          <button class="btn" id="rl-next">Дальше</button>` : ''}
      </article>`;
    $$('.rl-line', box).forEach(b => b.onclick = () => {
      answered = +b.dataset.i;
      if (answered === c.bad) { score++; sfx('ok'); fx.burst(b, { n: 14 }); } else { sfx('bad'); fx.shake(b, 5); }
      draw();
    });
    $('#rl-next', box)?.addEventListener('click', () => { n++; answered = null; draw(); });
  }
  draw();
}

function briefLab(box) {
  box.innerHTML = `<div class="card rl-brief">
    <p>Напиши задачу для агента, как для настоящей работы. Бит проверит, всё ли в ней есть. Текст никуда не отправляется.</p>
    <textarea id="rl-text" rows="5" placeholder="Например: в src/... добавь ..., без ..., готово, когда ..."></textarea>
    <div class="row gap"><button class="btn small ghost" id="rl-sample">Показать пример</button></div>
    <div id="rl-res" aria-live="polite"></div></div>`;
  const ta = $('#rl-text', box), res = $('#rl-res', box);
  const update = () => {
    const r = checkBrief(ta.value);
    if (!ta.value.trim()) { res.innerHTML = ''; return; }
    res.innerHTML = `<div class="rl-meter"><i style="width:${(r.score / r.max) * 100}%"></i></div>
      <ul class="rl-checks">${r.res.map(x => `<li class="${x.ok ? 'ok' : ''}">${x.ok ? '✅' : '⬜'} <b>${x.title}</b>${x.ok ? '' : ` — <span class="muted">${x.tip}</span>`}</li>`).join('')}</ul>
      ${r.secret ? '<p class="aid-msg bad">Похоже, в задаче есть пароль или ключ. Секреты агенту не пишут: он получает доступ через переменные окружения.</p>' : ''}
      ${r.score === r.max && !r.secret ? '<p class="aid-msg good">Отличная постановка: у агента есть всё, чтобы сделать задачу и проверить себя.</p>' : ''}`;
  };
  ta.oninput = update;
  $('#rl-sample', box).onclick = () => { ta.value = SAMPLE; update(); sfx('tap'); };
}

export function renderAgentLab(view) {
  let tab = 'review';
  const draw = () => {
    view.innerHTML = `<section class="band">
      <div class="row gap">${bit('think', 72)}<div><h1>Мастерская агента</h1><p class="lead">Потренируйся проверять работу ИИ-агента и ставить ему задачи. Все примеры придуманы.</p></div></div>
      <div class="aid-tabs"><button class="btn ${tab === 'review' ? '' : 'ghost'}" data-t="review">Проверь агента</button><button class="btn ${tab === 'brief' ? '' : 'ghost'}" data-t="brief">Поставь задачу</button></div>
      <div id="rl-box"></div></section>`;
    $$('[data-t]', view).forEach(b => b.onclick = () => { tab = b.dataset.t; sfx('tap'); draw(); });
    const box = $('#rl-box', view);
    if (tab === 'review') cardGame(box, AGENT_CARDS, { lead: 'Нажми на строку, где агент ошибся или где кроется опасность.', doneText: 'Отчёт агента — не доказательство: читайте дифф, запускайте тесты, держите опасные действия под контролем.' });
    else briefLab(box);
  };
  draw();
}

export function renderSecLab(view) {
  view.innerHTML = `<section class="band">
    <div class="row gap">${bit('think', 72)}<div><h1>Найди уязвимость</h1><p class="lead">Фрагменты кода и настроек с одной опасной строкой. Найди её, а Бит покажет, как исправить. Примеры придуманы.</p></div></div>
    <div id="rl-box"></div></section>`;
  cardGame($('#rl-box', view), SEC_CARDS, { lead: 'Нажми на строку с уязвимостью.', doneText: 'Большинство взломов используют именно такие простые ошибки. Хорошая новость: их легко исправить.' });
}
