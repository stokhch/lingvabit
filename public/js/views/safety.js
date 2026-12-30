// Песочница тропы «Безопасность в интернете»: игра «Найди обман в письме» и проверка пароля.
// Пароль проверяется только в этом браузере: его не сохраняем и никуда не отправляем.
import { esc, $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import { sfx } from '../sfx.js';
import * as fx from '../fx.js';
import { LETTERS, clueCount, passwordScore } from '../safe/letters.js';

const piece = (x, i, where) => typeof x === 'string' ? esc(x) : `<span class="sf-clue" role="button" tabindex="0" data-k="${where}${i}">${esc(x.t)}</span>`;

export function renderSafety(view) {
  let n = 0, found = new Set(), verdict = null, score = 0, misses = 0;
  view.innerHTML = `<section class="band safety">
    <div class="row gap">${bit('think', 72)}<div><h1>Найди обман в письме</h1>
      <p class="lead">Читай письмо. Если оно обманное — нажимай на подозрительные места: Бит объяснит, что с ними не так. Потом реши: честное письмо или обман?</p></div></div>
    <div id="sf-game"></div>
    <div class="card sf-pass">
      <h2>Проверка пароля</h2>
      <p class="small muted">Пароль остаётся только на этом экране: мы его не сохраняем и никуда не отправляем. Всё равно не вводи свой настоящий — придумай похожий.</p>
      <input id="sf-pw" type="text" autocomplete="off" spellcheck="false" placeholder="Например: ЖукЕстСемьАрбузов!">
      <div class="sf-meter"><i id="sf-bar"></i></div>
      <div id="sf-out" aria-live="polite"></div>
    </div>
  </section>`;
  const game = $('#sf-game', view);

  function draw() {
    if (n >= LETTERS.length) {
      game.innerHTML = `<div class="card sf-end">${bit('happy', 80)}<h2>Все письма проверены!</h2>
        <p>Верных решений: <b>${score} из ${LETTERS.length}</b>. Лишних нажатий мимо улик: ${misses}.</p>
        <p class="small">Главное правило: торопят, обещают приз или просят пароль — остановись и покажи взрослому.</p>
        <button class="btn" id="sf-again">Сыграть ещё раз</button></div>`;
      $('#sf-again', game).onclick = () => { n = 0; score = 0; misses = 0; found = new Set(); verdict = null; draw(); };
      return;
    }
    const l = LETTERS[n], total = clueCount(l);
    const fromHtml = l.head?.length ? piece(l.head[0], 0, 'h') : esc(l.from);
    game.innerHTML = `<div class="sf-progress">Письмо ${n + 1} из ${LETTERS.length}</div>
      <article class="card sf-letter${verdict ? ' done' : ''}">
        <div class="sf-head"><span class="muted">От:</span> ${fromHtml}</div>
        <div class="sf-head"><span class="muted">Тема:</span> <b>${esc(l.subject)}</b></div>
        <div class="sf-body">${l.body.map((x, i) => piece(x, i, 'b')).join('')}</div>
      </article>
      <div id="sf-why" class="sf-why" aria-live="polite"></div>
      ${verdict ? `<div class="sf-verdict ${verdict}">${verdict === 'ok' ? 'Верно!' : 'Не совсем.'} ${l.fake ? `Это обман: улик было ${total}.` : 'Это честное письмо: в нём ничего не просят и не торопят.'}</div>
        <button class="btn" id="sf-next">Дальше</button>`
      : `<div class="sf-btns"><button class="btn ghost" data-v="real">Честное письмо</button><button class="btn danger" data-v="fake">Это обман</button></div>`}`;
    $$('.sf-clue', game).forEach(b => {
      const [where, i] = [b.dataset.k[0], +b.dataset.k.slice(1)];
      const clue = where === 'h' ? l.head[i] : l.body[i];
      if (found.has(b.dataset.k) || verdict) b.classList.add('found');
      b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } };
      b.onclick = () => {
        if (!found.has(b.dataset.k)) { found.add(b.dataset.k); sfx('ok'); fx.pop(b, 'улика!'); }
        b.classList.add('found');
        $('#sf-why', game).innerHTML = `<div class="sf-tip">${bit('wow', 40)}<span>${esc(clue.why)}</span></div>`;
      };
    });
    // Нажатие на обычный текст честного письма — тоже ответ: там нечего искать.
    $('.sf-body', game).onclick = e => {
      if (e.target.closest('.sf-clue') || verdict) return;
      misses++; sfx('tap');
      $('#sf-why', game).innerHTML = `<div class="sf-tip">${bit('think', 40)}<span>Тут ничего подозрительного. Ищи, где торопят, обещают приз, просят пароль или код, или странный адрес.</span></div>`;
    };
    $$('[data-v]', game).forEach(b => b.onclick = () => {
      const ok = (b.dataset.v === 'fake') === l.fake;
      verdict = ok ? 'ok' : 'bad';
      if (ok) { score++; sfx('done'); fx.burst(b, { n: 18 }); } else { sfx('bad'); fx.shake(game, 6); }
      draw();
    });
    $('#sf-next', game)?.addEventListener('click', () => { n++; found = new Set(); verdict = null; draw(); });
  }
  draw();

  const pw = $('#sf-pw', view);
  pw.oninput = () => {
    const r = passwordScore(pw.value);
    const bar = $('#sf-bar', view);
    bar.style.width = `${r.score * 25}%`;
    bar.className = `s${r.score}`;
    $('#sf-out', view).innerHTML = pw.value ? `<p><b>${esc(r.label)}</b>. Быстрый компьютер взломщика подберёт его за: <b>${esc(r.time)}</b></p>${r.tips.length ? `<ul>${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p>Отличный пароль! Только не используй его на нескольких сайтах.</p>'}` : '';
  };
  return () => { pw.value = ''; };
}
