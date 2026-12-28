// Песочницы для троп «ИИ» и «Робототехника».
// ИИ: «Научи машину» — ставишь примеры двух видов, модель «ближайшие соседи» раскрашивает поле.
// Роботы: робот-пылесос в комнате — собираешь правило «если датчик видит стену ближе N см…» и смотришь, как он ездит.
import { esc, $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import { predict, accuracy, DATASETS } from '../sim/knn.js';
import * as robo from '../sim/robosim.js';
import { saveBar } from './projects.js';

const COLORS = ['#ff7a59', '#16a36a'];
const N = 14; // клеток в фоне по каждой оси

export function renderAiSandbox(view, opts = {}) {
  const pj = opts.project;
  let ds = pj?.d.ds || 'fruit', cls = 0, k = 3;
  let points = pj ? pj.d.pts.map(([x, y, c]) => ({ x, y, c })) : opts.initial ? [] : DATASETS[ds].points.map(([x, y, c]) => ({ x, y, c }));
  view.innerHTML = `<section class="band lab">
    <div class="sb-head">${bit('think', 72)}<div><h1>Научи машину</h1>
      <p class="lead">Ты — учитель, а компьютер — ученик. Ставь на поле примеры двух видов, и модель раскрасит всё поле: где, по её мнению, какой ответ. Попробуй поставить неправильный пример и посмотри, как модель ошибается.</p></div></div>
    <div class="sb-ex">${Object.entries(DATASETS).map(([id, d]) => `<button class="chip" data-ds="${id}">${esc(d.title)}</button>`).join('')}<button class="chip" data-clear>Очистить поле</button></div>
    <div class="lab-grid">
      <div class="lab-field-wrap"><div class="lab-y small muted"></div><svg class="lab-field" viewBox="0 0 100 100" role="img" aria-label="Поле с примерами"></svg><div class="lab-x small muted"></div></div>
      <div class="lab-side">
        <p><b>Кого ставим при нажатии:</b></p>
        <div class="row gap lab-cls"></div>
        <p class="small">Соседей спросить (k): <select id="lab-k"><option>1</option><option selected>3</option><option>5</option></select></p>
        <p class="lab-acc"></p>
        <p class="small muted">Модель «k ближайших соседей» смотрит на k самых близких примеров и выбирает тот ответ, которого среди них больше. Так учатся многие настоящие модели: по примерам, а не по правилам.</p>
      </div>
    </div><div id="pj-host"></div></section>`;
  const svg = $('.lab-field', view);
  const draw = () => {
    const d = DATASETS[ds];
    $('.lab-x', view).textContent = d.x; $('.lab-y', view).textContent = d.y;
    $('.lab-cls', view).innerHTML = d.names.map((n, i) => `<button class="btn small ${cls === i ? '' : 'ghost'}" data-cls="${i}" style="${cls === i ? `background:${COLORS[i]}` : ''}">${esc(n)}</button>`).join('');
    $$('[data-cls]', view).forEach(b => b.onclick = () => { cls = +b.dataset.cls; draw(); });
    let bg = '';
    if (points.length) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const c = predict(points, (i + .5) / N, (j + .5) / N, k);
      bg += `<rect x="${i * 100 / N}" y="${100 - (j + 1) * 100 / N}" width="${100 / N + .1}" height="${100 / N + .1}" fill="${COLORS[c]}" opacity=".22"/>`;
    }
    svg.innerHTML = bg + points.map(p => `<circle cx="${p.x * 100}" cy="${100 - p.y * 100}" r="2.6" fill="${COLORS[p.c]}" stroke="#fff" stroke-width=".8"/>`).join('');
    // «Экзамен»: проверяем каждую точку, спрятав её от модели
    const loo = points.length > 1 ? points.filter((p, i) => predict(points.filter((_, j) => j !== i), p.x, p.y, k) === p.c).length / points.length : null;
    $('.lab-acc', view).innerHTML = points.length < 2 ? 'Поставь хотя бы два примера.' : `Проверка на спрятанных примерах: <b>${Math.round(loo * 100)}%</b> правильных ответов. ${loo === 1 ? 'Модель отлично поняла!' : loo > .7 ? 'Неплохо, но есть ошибки.' : 'Модель путается — примеры противоречат друг другу.'}`;
  };
  svg.onclick = e => {
    const r = svg.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    const hit = points.findIndex(p => Math.hypot(p.x - x, p.y - y) < .035);
    if (hit >= 0) points.splice(hit, 1); else points.push({ x, y, c: cls });
    draw();
  };
  $$('[data-ds]', view).forEach(b => b.onclick = () => { ds = b.dataset.ds; points = DATASETS[ds].points.map(([x, y, c]) => ({ x, y, c })); draw(); });
  $('[data-clear]', view).onclick = () => { points = []; draw(); };
  $('#lab-k', view).onchange = e => { k = +e.target.value; draw(); };
  draw();
  saveBar($('#pj-host', view), 'ai', () => ({ ds, pts: points.map(p => [p.x, p.y, p.c]) }), pj);
}

const ACTS = { left: 'Повернуть налево', right: 'Повернуть направо', random: 'Повернуть куда попало', forward: 'Ехать вперёд', stop: 'Остановиться' };
const ARROW = ['↑', '→', '↓', '←'];

export function renderRoboSandbox(view, opts = {}) {
  const pj = opts.project;
  let seed = pj?.d.seed || 1 + Math.floor(Math.random() * 1000), room = robo.newRoom(seed), timer = null;
  const rule = pj ? { ...pj.d.rule } : { near: 20, close: 'random', far: 'forward' };
  const opt = (keys, v) => keys.map(k => `<option value="${k}" ${k === v ? 'selected' : ''}>${ACTS[k]}</option>`).join('');
  view.innerHTML = `<section class="band lab">
    <div class="sb-head">${bit('happy', 72)}<div><h1>Робот-пылесос</h1>
      <p class="lead">Собери «мозг» робота: что делать, если датчик расстояния видит стену близко, и что делать, если далеко. Нажми «Запустить» и посмотри, сколько пола он уберёт и сколько раз врежется.</p></div></div>
    <div class="lab-grid">
      <div><div class="robo-room" aria-label="Комната"></div><p class="robo-stat"></p></div>
      <div class="lab-side">
        <p><b>Если до стены меньше</b> <select id="rb-near">${[0, 10, 20, 30, 50].map(n => `<option ${n === rule.near ? 'selected' : ''}>${n}</option>`).join('')}</select> см</p>
        <p><select id="rb-close">${opt(['left', 'right', 'random', 'stop'], rule.close)}</select></p>
        <p><b>Иначе</b></p>
        <p><select id="rb-far">${opt(['forward', 'stop'], rule.far)}</select></p>
        <div class="row gap"><button class="btn" id="rb-run">Запустить</button><button class="btn ghost" id="rb-new">Другая комната</button></div>
        <p class="small muted">Так это выглядит на Arduino:</p>
        <pre class="code robo-code"></pre>
      </div>
    </div><div id="pj-host"></div></section>`;
  const box = $('.robo-room', view), stat = $('.robo-stat', view);
  const paint = (st, seen) => {
    box.style.gridTemplateColumns = `repeat(${room.grid[0].length},1fr)`;
    box.innerHTML = room.grid.map((row, y) => [...row].map((c, x) => {
      const me = st && st.x === x && st.y === y;
      return `<span class="rc ${c === '#' ? 'wall' : seen?.has(x + ',' + y) ? 'clean' : ''} ${me ? 'me' : ''}">${me ? ARROW[st.d] : ''}</span>`;
    }).join('')).join('');
  };
  const code = () => { $('.robo-code', view).textContent = robo.toArduino(rule); };
  const stop = () => { clearInterval(timer); timer = null; };
  const go = () => {
    stop();
    const res = robo.run(room, rule, 90, seed), seen = new Set();
    let i = 0;
    timer = setInterval(() => {
      if (!box.isConnected) return stop();
      const st = res.trace[i]; seen.add(st.x + ',' + st.y);
      paint(st, seen);
      stat.textContent = `Шаг ${i}: датчик ${st.dist} см → ${st.act === 'bump' ? 'БУМ! Врезался' : ACTS[st.act] || 'старт'}`;
      if (++i >= res.trace.length) {
        stop();
        const pct = Math.round(res.cleaned / res.floor * 100);
        stat.innerHTML = `Убрано <b>${pct}%</b> пола, ударов о стену: <b>${res.bumps}</b>. ${res.bumps ? 'Робот врезается: попробуй увеличить расстояние.' : pct < 40 ? 'Робот не бьётся, но убирает мало. Может, поворачивать по-разному?' : pct < 60 ? 'Хороший робот! Запусти ещё раз или попробуй другое расстояние.' : 'Отличный робот!'}`;
      }
    }, 110);
  };
  $('#rb-near', view).onchange = e => { rule.near = +e.target.value; code(); };
  $('#rb-close', view).onchange = e => { rule.close = e.target.value; code(); };
  $('#rb-far', view).onchange = e => { rule.far = e.target.value; code(); };
  $('#rb-run', view).onclick = go;
  $('#rb-new', view).onclick = () => { stop(); seed++; room = robo.newRoom(seed); paint(room.start, new Set()); stat.textContent = ''; };
  code(); paint(room.start, new Set());
  saveBar($('#pj-host', view), 'robot', () => ({ seed, rule: { ...rule } }), pj);
  return stop;
}
