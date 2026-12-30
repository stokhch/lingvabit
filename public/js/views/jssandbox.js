// Песочница JavaScript: HTML + скрипт в изолированном iframe, ниже — консоль.
// iframe: sandbox="allow-scripts" без allow-same-origin — у кода нет доступа к Лингвабиту, его хранилищу и куки;
// CSP запрещает загрузку из интернета; циклы защищены от зависания (см. jsrun/guard.js).
// Чужой проект по ссылке запускается только после нажатия «Запустить».
import { esc, icon, $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import { saveBar } from './projects.js';
import { jsDoc, explainError } from '../jsrun/guard.js';

const CLICKER = `<h1 id="out">Очки: 0</h1>
<button id="btn">Жми!</button>

<script>
  let score = 0;
  const btn = document.querySelector('#btn');
  const out = document.querySelector('#out');

  btn.addEventListener('click', () => {
    score++;
    out.textContent = 'Очки: ' + score;
    console.log('Нажали! Очков: ' + score);
  });
</script>
`;

const EXAMPLES = [
  ['Кликер', CLICKER],
  ['Угадай число', `<h2>Я загадал число от 1 до 20</h2>
<input id="guess" type="number" placeholder="Твоё число">
<button id="go">Проверить</button>
<p id="say"></p>

<script>
  const secret = Math.floor(Math.random() * 20) + 1;
  let tries = 0;
  document.querySelector('#go').addEventListener('click', () => {
    const g = Number(document.querySelector('#guess').value);
    tries++;
    let text;
    if (g === secret) {
      text = 'Угадал за ' + tries + ' попыток!';
    } else if (g < secret) {
      text = 'Моё число больше';
    } else {
      text = 'Моё число меньше';
    }
    document.querySelector('#say').textContent = text;
  });
</script>
`],
  ['Кубик', `<h1 id="die" style="font-size:80px">🎲</h1>
<button id="roll">Бросить</button>

<script>
  const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  document.querySelector('#roll').addEventListener('click', () => {
    const n = Math.floor(Math.random() * 6);
    document.querySelector('#die').textContent = faces[n];
    console.log('Выпало: ' + (n + 1));
  });
</script>
`],
  ['Светофор', `<div id="lamp" style="width:120px;height:120px;border-radius:50%;background:red;margin:20px auto"></div>

<script>
  const colors = ['red', 'gold', 'limegreen'];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % colors.length;
    document.querySelector('#lamp').style.background = colors[i];
  }, 1000);
</script>
`],
  ['Таблица умножения', `<h2>Таблица на 7</h2>
<ul id="list"></ul>

<script>
  const list = document.querySelector('#list');
  for (let i = 1; i <= 10; i++) {
    const li = document.createElement('li');
    li.textContent = '7 × ' + i + ' = ' + 7 * i;
    list.append(li);
  }
  console.log('Готово! Строк: ' + list.children.length);
</script>
`]
];
export const JS_TEMPLATE = CLICKER;

export function renderJsSandbox(view, opts = {}) {
  const origin = new URL(document.baseURI).origin;
  const friend = !!opts.project && !opts.project.id; // чужая ссылка: ждём нажатия «Запустить»
  const start = opts.project?.d.code ?? (typeof opts.initial === 'string' ? opts.initial : sessionStorage.getItem('lingvabit.js') || CLICKER);
  view.innerHTML = `<section class="band web-sb js-sb">
    <div class="row gap">${bit('think', 72)}<div><h1>Песочница JavaScript</h1>
      <p class="lead">Пиши HTML и скрипт в теге <code>&lt;script&gt;</code>, потом жми «Запустить». Что выводит <code>console.log</code>, видно в консоли под страницей.</p></div></div>
    <div class="tm-ex">${EXAMPLES.map(([t], i) => `<button class="chip" data-ex="${i}">${esc(t)}</button>`).join('')}</div>
    <div class="web-split">
      <div class="web-col"><div class="web-lab">${icon('code')} Код</div>
        <label class="sr" for="js-code">Код HTML и JavaScript</label>
        <textarea id="js-code" class="code-in web-code js-code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
        <div class="web-keys">${['(', ')', '{', '}', "'", ';', '=', '<', '>', '+'].map(k => `<button class="chip" data-key="${esc(k)}">${esc(k)}</button>`).join('')}</div>
        <button class="btn" id="js-run">${icon('play')} Запустить</button></div>
      <div class="web-col"><div class="web-lab">${icon('play')} Страница</div>
        <div class="js-stage"><iframe id="js-view" class="web-view" sandbox="allow-scripts" title="Страница из твоего кода" referrerpolicy="no-referrer"></iframe>
          ${friend ? `<div class="js-wait" id="js-wait"><p>Это программа друга. Посмотри код и нажми, когда будешь готов.</p><button class="btn" id="js-run2">${icon('play')} Запустить</button></div>` : ''}</div>
        <div class="web-lab">${icon('term')} Консоль <button class="chip js-clear" id="js-clear">очистить</button></div>
        <div class="js-console" id="js-console" aria-live="polite"></div></div>
    </div>
    <p class="small muted">Программа работает только внутри песочницы: у неё нет доступа к интернету и к твоему прогрессу. Зависший цикл остановится сам.</p>
    <div id="js-save"></div>
  </section>`;
  const ta = $('#js-code', view), frame = $('#js-view', view), con = $('#js-console', view);
  ta.value = start;
  let lines = 0;
  const print = (t, m) => {
    m = m.replace(/^Uncaught /, '');
    if (lines++ > 200) return;
    const tip = t === 'error' ? explainError(m) : '';
    con.insertAdjacentHTML('beforeend', `<div class="js-line ${t}">${t === 'alert' ? '🔔 ' : t === 'error' ? '⛔ ' : '› '}${esc(m)}${tip ? `<div class="js-tip">${bit('think', 26)}${esc(tip)}</div>` : ''}</div>`);
    con.scrollTop = con.scrollHeight;
  };
  const onMsg = e => { if (e.source === frame.contentWindow && e.data?.lvjs) print(String(e.data.t), String(e.data.m)); };
  addEventListener('message', onMsg);
  const run = () => {
    $('#js-wait', view)?.remove();
    con.innerHTML = ''; lines = 0;
    frame.srcdoc = jsDoc(ta.value, origin);
    if (!opts.project) sessionStorage.setItem('lingvabit.js', ta.value);
  };
  $('#js-run', view).onclick = run;
  $('#js-run2', view)?.addEventListener('click', run);
  $('#js-clear', view).onclick = () => { con.innerHTML = ''; lines = 0; };
  ta.addEventListener('input', () => { if (!opts.project) sessionStorage.setItem('lingvabit.js', ta.value); });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); return; }
    if (e.key !== 'Tab') return;
    e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end');
  });
  $$('[data-ex]', view).forEach(b => b.onclick = () => { ta.value = EXAMPLES[b.dataset.ex][1]; run(); });
  $$('[data-key]', view).forEach(b => b.addEventListener('pointerdown', e => {
    e.preventDefault(); ta.focus();
    ta.setRangeText(b.dataset.key, ta.selectionStart, ta.selectionEnd, 'end');
  }));
  if (!friend) run();
  saveBar($('#js-save', view), 'js', () => ({ code: ta.value }), opts.project || null);
  return () => { removeEventListener('message', onMsg); frame.srcdoc = ''; };
}
