// Песочница HTML и CSS: слева код, справа живая страница. Код показывается в изолированном iframe:
// sandbox без скриптов, а политика безопасности (CSP) не даёт грузить ничего из интернета —
// только встроенные картинки Лингвабита из папки web-img (cat.svg, dog.svg, bit.svg, star.svg, planet.svg).
import { esc, icon, $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import { saveBar } from './projects.js';

export const WEB_PICS = ['cat.svg', 'dog.svg', 'bit.svg', 'star.svg', 'planet.svg'];

const CARD = `<style>
  body { font-family: sans-serif; background: #fff8e7; color: #1d2b2a; text-align: center; }
  h1 { color: #1fa37a; }
  .card { background: white; border: 3px solid #1fa37a; border-radius: 16px; padding: 16px; margin: 16px auto; width: 240px; }
</style>

<h1>Привет! Я Бит</h1>
<div class="card">
  <img src="bit.svg" alt="Жук Бит" width="100">
  <p>Я жук-программист. Люблю <b>HTML</b> и <i>CSS</i>.</p>
</div>
<!-- Поменяй текст, цвета и картинку на свои! -->
`;

const EXAMPLES = [
  ['Визитка', CARD],
  ['Мой питомец', `<style>
  body { font-family: sans-serif; background: lightyellow; }
  h1 { color: tomato; text-align: center; }
  img { display: block; margin: 0 auto; }
</style>

<h1>Мой кот Пиксель</h1>
<img src="cat.svg" alt="Рыжий кот" width="140">
<h2>Что он любит</h2>
<ul>
  <li>Спать на клавиатуре</li>
  <li>Ловить курсор мыши</li>
  <li>Рыбу</li>
</ul>
`],
  ['Карточки в ряд', `<style>
  body { font-family: sans-serif; background: #1b1f3b; color: white; }
  h1 { text-align: center; }
  .row { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
  .card { background: #2b3166; border-radius: 14px; padding: 12px; width: 90px; text-align: center; }
  .card:hover { background: #8b5cf6; }
</style>

<h1>Космос</h1>
<div class="row">
  <div class="card"><img src="planet.svg" alt="Планета" width="60"><p>Планета</p></div>
  <div class="card"><img src="star.svg" alt="Звезда" width="60"><p>Звезда</p></div>
  <div class="card"><img src="bit.svg" alt="Бит-космонавт" width="60"><p>Бит</p></div>
</div>
`],
  ['Чистый лист', '<h1>Заголовок</h1>\n<p>Текст</p>\n']
];
export const WEB_TEMPLATE = CARD;

// Собрать документ для iframe: своя база для картинок и запрет загрузок из интернета
export function pageDoc(code, base) {
  const csp = `default-src 'none'; img-src ${new URL(base).origin} data:; style-src 'unsafe-inline'; font-src 'none'`;
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><base href="${base}"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${code}</body></html>`;
}

// opts.project — открытый проект; opts.initial — стартовый код нового проекта
export function renderWebSandbox(view, opts = {}) {
  const base = new URL('web-img/', document.baseURI).href;
  const start = opts.project?.d.code ?? (typeof opts.initial === 'string' ? opts.initial : sessionStorage.getItem('lingvabit.web') || CARD);
  view.innerHTML = `<section class="band web-sb">
    <div class="row gap">${bit('think', 72)}<div><h1>Песочница HTML и CSS</h1>
      <p class="lead">Пиши код — страница рядом меняется сразу. Картинки для тренировки: ${WEB_PICS.map(p => `<code>${p}</code>`).join(', ')}.</p></div></div>
    <div class="tm-ex">${EXAMPLES.map(([t], i) => `<button class="chip" data-ex="${i}">${esc(t)}</button>`).join('')}</div>
    <div class="web-split">
      <div class="web-col"><div class="web-lab">${icon('code')} Код</div>
        <label class="sr" for="web-code">Код HTML и CSS</label>
        <textarea id="web-code" class="code-in web-code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
        <div class="web-keys">${['<', '>', '/', '=', '"', '{', '}', ':', ';', '#'].map(k => `<button class="chip" data-key="${esc(k)}">${esc(k)}</button>`).join('')}</div></div>
      <div class="web-col"><div class="web-lab">${icon('play')} Страница</div>
        <iframe id="web-view" class="web-view" sandbox="" title="Страница из твоего кода" referrerpolicy="no-referrer"></iframe></div>
    </div>
    <p class="small muted">Страница работает только внутри песочницы: скрипты и загрузка из интернета отключены, так безопаснее.</p>
    <div id="web-save"></div>
  </section>`;
  const ta = $('#web-code', view), frame = $('#web-view', view);
  ta.value = start;
  let t = null;
  const show = () => { frame.srcdoc = pageDoc(ta.value, base); if (!opts.project) sessionStorage.setItem('lingvabit.web', ta.value); };
  ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(show, 250); });
  ta.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end');
    ta.dispatchEvent(new Event('input'));
  });
  $$('[data-ex]', view).forEach(b => b.onclick = () => { ta.value = EXAMPLES[b.dataset.ex][1]; show(); });
  // на телефоне угловые скобки и фигурные скобки прячутся глубоко в клавиатуре — даём кнопки
  $$('[data-key]', view).forEach(b => b.addEventListener('pointerdown', e => {
    e.preventDefault();
    ta.focus();
    ta.setRangeText(b.dataset.key, ta.selectionStart, ta.selectionEnd, 'end');
    ta.dispatchEvent(new Event('input'));
  }));
  show();
  saveBar($('#web-save', view), 'web', () => ({ code: ta.value }), opts.project || null);
  return () => clearTimeout(t);
}
