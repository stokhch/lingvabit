// Песочница HTML и CSS: слева код, справа живая страница. Код показывается в изолированном iframe:
// sandbox без скриптов, а политика безопасности (CSP) не даёт грузить ничего из интернета —
// только встроенные картинки Лингвабита из папки web-img (cat.svg, dog.svg, bit.svg, star.svg, planet.svg).
import { esc, icon, $, $$, toast } from '../ui.js';
import { setProp, insertLine, lineOf, targets, withPics, nextPicName } from '../web/edit.js';
import { bit } from '../mascot.js';
import { saveBar } from './projects.js';

export const WEB_PICS = ['cat.svg', 'dog.svg', 'bit.svg', 'star.svg', 'planet.svg'];
const PIC_ALT = { 'cat.svg': 'Кот', 'dog.svg': 'Пёс', 'bit.svg': 'Жук Бит', 'star.svg': 'Звезда', 'planet.svg': 'Планета' };
const COLORS = [['black', 'чёрный'], ['white', 'белый'], ['tomato', 'томатный'], ['orange', 'оранжевый'], ['gold', 'золотой'], ['limegreen', 'салатовый'], ['seagreen', 'зелёный'], ['deepskyblue', 'голубой'], ['royalblue', 'синий'], ['navy', 'тёмно-синий'], ['mediumpurple', 'фиолетовый'], ['hotpink', 'розовый']];
const BGS = [['white', 'белый'], ['lightyellow', 'светло-жёлтый'], ['mistyrose', 'розоватый'], ['lavender', 'лавандовый'], ['honeydew', 'мятный'], ['lightblue', 'голубой'], ['gold', 'золотой'], ['tomato', 'томатный'], ['seagreen', 'зелёный'], ['#1b1f3b', 'ночной'], ['black', 'чёрный']];
const NICE = { body: 'Вся страница', h1: 'Заголовки h1', h2: 'Заголовки h2', p: 'Абзацы' };
const PICS_KEY = 'lingvabit.webpics', MAX_PICS = 6, PIC_SIDE = 480;
const loadPics = () => { try { const v = JSON.parse(localStorage.getItem(PICS_KEY)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };

// Своя картинка: уменьшаем до 480 точек по большей стороне и сжимаем в JPEG, чтобы она весила десятки килобайт
function shrink(file) {
  return new Promise((ok, fail) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, PIC_SIDE / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('bad image')); };
    img.src = url;
  });
}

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
export function pageDoc(code, base, pics = {}) {
  code = withPics(code, pics);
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
        <div class="web-edit"><pre class="web-hl" id="web-hl" aria-hidden="true"></pre>
        <label class="sr" for="web-code">Код HTML и CSS</label>
        <textarea id="web-code" class="code-in web-code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
        <div class="web-keys">${['<', '>', '/', '=', '"', '{', '}', ':', ';', '#'].map(k => `<button class="chip" data-key="${esc(k)}">${esc(k)}</button>`).join('')}</div></div>
      <div class="web-col"><div class="web-lab">${icon('play')} Страница</div>
        <iframe id="web-view" class="web-view" sandbox="" title="Страница из твоего кода" referrerpolicy="no-referrer"></iframe>
        <div class="card web-tools" id="web-tools"></div></div>
    </div>
    <p class="small muted">Страница работает только внутри песочницы: скрипты и загрузка из интернета отключены, так безопаснее.</p>
    <div id="web-save"></div>
  </section>`;
  const ta = $('#web-code', view), frame = $('#web-view', view), hl = $('#web-hl', view), tools = $('#web-tools', view);
  ta.value = start;
  let t = null, mark = -1, markT = null, caret = null, target = 'body';
  const pics = loadPics();
  const show = () => { frame.srcdoc = pageDoc(ta.value, base, pics); if (!opts.project) sessionStorage.setItem('lingvabit.web', ta.value); };
  // подложка под textarea повторяет код построчно, чтобы подсветить изменённую строку
  const mirror = () => {
    hl.innerHTML = ta.value.split('\n').map((l, i) => `<div class="${i === mark ? 'on' : ''}">${esc(l) || ' '}</div>`).join('');
    hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft;
  };
  ta.addEventListener('scroll', () => { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; });
  const remember = () => { caret = ta.selectionStart; };
  ['keyup', 'click', 'blur'].forEach(ev => ta.addEventListener(ev, remember));
  const savePics = () => { try { localStorage.setItem(PICS_KEY, JSON.stringify(pics)); return true; } catch { return false; } };
  const dropPic = n => { const rest = { ...pics }; Reflect.deleteProperty(pics, n); return rest; };
  // изменение кнопкой: новый код, подсветка строки и прокрутка к ней
  function apply(r, what) {
    ta.value = r.code; caret = null;
    mark = lineOf(r.code, r.at);
    clearTimeout(markT); markT = setTimeout(() => { mark = -1; mirror(); }, 2600);
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 21;
    ta.scrollTop = Math.max(0, mark * lh - ta.clientHeight / 2);
    show(); mirror(); drawTools(what);
  }
  function drawTools(changed = '') {
    const list = targets(ta.value);
    if (!list.includes(target)) target = 'body';
    const sw = (arr, prop) => arr.map(([c, n]) => `<button class="web-sw" data-prop="${prop}" data-val="${esc(c)}" style="background:${esc(c)}" aria-label="${esc(n)}" title="${esc(n)}: ${esc(c)}"></button>`).join('');
    const own = Object.keys(pics);
    tools.innerHTML = `<b>${icon('star')} Оформить кнопками</b>
      <div class="web-row"><span>Что красим</span><div class="gm-seg">${list.map(s => `<button class="${s === target ? 'on' : ''}" data-target="${esc(s)}">${esc(NICE[s] || s)}</button>`).join('')}</div></div>
      <div class="web-row"><span>Цвет текста</span><div class="web-sws">${sw(COLORS, 'color')}</div></div>
      <div class="web-row"><span>Фон</span><div class="web-sws">${sw(BGS, 'background')}</div></div>
      <div class="web-row"><span>Картинки</span><div class="web-pics">
        ${WEB_PICS.map(n => `<button class="web-pic" data-pic="${n}" title="${n}"><img src="${base}${n}" alt="${PIC_ALT[n]}"></button>`).join('')}
        ${own.map(n => `<span class="web-own"><button class="web-pic" data-pic="${n}" title="${n}"><img src="${pics[n]}" alt="Моя картинка"></button><button class="web-del" data-drop="${n}" aria-label="Убрать ${n}">×</button></span>`).join('')}
        <label class="web-pic web-add" title="Своя картинка"><b>+</b><span>Своя</span><input type="file" accept="image/*" id="web-file" hidden></label></div></div>
      <p class="small muted">${changed ? `Смотри подсвеченную строку в коде: <code>${esc(changed)}</code>. Это и есть твоё изменение.` : 'Нажми на цвет или картинку — в коде подсветится строка, которая поменялась.'}${own.length ? ' Свои картинки видишь только ты: в ссылку для друга они не попадают.' : ''}</p>`;
    $$('[data-target]', tools).forEach(b => b.onclick = () => { target = b.dataset.target; drawTools(); });
    $$('[data-prop]', tools).forEach(b => b.onclick = () => {
      const prop = b.dataset.prop, val = b.dataset.val;
      apply(setProp(ta.value, target, prop, val), `${target} { ${prop}: ${val}; }`);
    });
    $$('[data-pic]', tools).forEach(b => b.onclick = () => {
      const n = b.dataset.pic, line = `<img src="${n}" alt="${PIC_ALT[n] || 'Моя картинка'}" width="${n.endsWith('.jpg') ? 160 : 100}">`;
      apply(insertLine(ta.value, line, caret), line);
    });
    $$('[data-drop]', tools).forEach(b => b.onclick = () => { dropPic(b.dataset.drop); savePics(); show(); drawTools(); });
    $('#web-file', tools).onchange = async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      const name = nextPicName(pics);
      if (Object.keys(pics).length >= MAX_PICS || !name) { toast(`Можно хранить до ${MAX_PICS} своих картинок. Убери лишнюю крестиком.`); return; }
      try {
        pics[name] = await shrink(f);
        if (!savePics()) { dropPic(name); toast('Картинка слишком большая, попробуй другую.'); return; }
        const line = `<img src="${name}" alt="Моя картинка" width="160">`;
        apply(insertLine(ta.value, line, caret), line);
        toast('Картинка добавлена. Не загружай фото с лицами, адресом и номером школы.');
      } catch { toast('Не получилось открыть картинку. Попробуй JPG или PNG.'); }
    };
  }
  ta.addEventListener('input', () => { mark = -1; mirror(); clearTimeout(t); t = setTimeout(() => { show(); drawTools(); }, 250); });
  ta.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end');
    ta.dispatchEvent(new Event('input'));
  });
  $$('[data-ex]', view).forEach(b => b.onclick = () => { ta.value = EXAMPLES[b.dataset.ex][1]; mark = -1; show(); mirror(); drawTools(); });
  // на телефоне угловые скобки и фигурные скобки прячутся глубоко в клавиатуре — даём кнопки
  $$('[data-key]', view).forEach(b => b.addEventListener('pointerdown', e => {
    e.preventDefault();
    ta.focus();
    ta.setRangeText(b.dataset.key, ta.selectionStart, ta.selectionEnd, 'end');
    ta.dispatchEvent(new Event('input'));
  }));
  show(); mirror(); drawTools();
  saveBar($('#web-save', view), 'web', () => ({ code: ta.value }), opts.project || null);
  return () => { clearTimeout(t); clearTimeout(markT); };
}
