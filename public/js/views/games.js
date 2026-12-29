// «Сделай свою игру»: мастерская, где ученик собирает змейку или звездопад из правил «когда → сделай».
// Сначала правила открываются по одному, и каждое учит идее программирования (цикл, события, случайность,
// переменные, условия). Потом открывается мастерская: любые правила и настройки, сохранение и ссылка другу.
import { esc, icon, $, $$, confetti, toast } from '../ui.js';
import { bit } from '../mascot.js';
import { store } from '../store.js';
import * as G from '../game.js';
import { sfx, muteBtn } from '../sfx.js';
import * as fx from '../fx.js';
import { audienceTags, audienceNeed } from '../data/audience.js';
import * as E from '../games/engine.js';
import { GAMES, GAME_IDS, goalMet } from '../games/steps.js';
import { saveBar } from './projects.js';

const stepsDone = (S, tpl) => Math.min(S.gameSteps?.[tpl] || 0, GAMES[tpl].steps.length);
const finished = (S, tpl) => stepsDone(S, tpl) >= GAMES[tpl].steps.length;

export function renderGamesHub(view) {
  const S = store.state, mine = (S.projects || []).filter(p => p.k === 'game');
  view.innerHTML = `<section class="band games-hub">
    <div class="kids-hero">${bit('wow', 120)}<div>
      <div class="unit-n">Мастерская игр</div>${audienceTags('games')}<h1>Сделай свою игру</h1>
      <p class="lead">Любая игра — это набор правил: «каждый такт двигай героя», «когда съел яблоко — очки + 1», «если врезался — проигрыш». Собери игру из правил, поменяй их как хочешь и отправь другу ссылку.</p>
      ${audienceNeed('games')}</div></div>
    <div class="gm-cards">${GAME_IDS.map(id => {
      const g = GAMES[id], n = stepsDone(S, id), total = g.steps.length, done = n >= total;
      return `<a class="card gm-card ${done ? 'done' : ''}" href="#game-${id}"><div class="gm-emoji">${g.icon}</div><div>
        <h2>${esc(g.title)}</h2><p class="small">${esc(g.about)}</p>
        <div class="gm-bar"><i style="width:${Math.round(n / total * 100)}%"></i></div>
        <div class="small muted">${done ? `${icon('check')} Все правила собраны, мастерская открыта` : `Правил: ${n} из ${total}`}</div>
        <span class="btn small">${icon('play')} ${done ? 'В мастерскую' : n ? 'Продолжить' : 'Начать'}</span></div></a>`;
    }).join('')}</div>
    <h2>Мои игры</h2>
    ${mine.length ? `<div class="proj-list">${mine.map(p => `<div class="card proj-item"><div><b>${GAMES[p.d.tpl]?.icon || ''} ${esc(p.t)}</b><div class="small muted">${esc(GAMES[p.d.tpl]?.title || '')}</div></div><a class="btn small" href="#project-${p.id}">Открыть</a></div>`).join('')}</div>`
      : '<p class="muted">Пока нет. Собери все правила одной игры, и в мастерской появится кнопка «Сохранить проект».</p>'}
    <div class="card gm-soon"><b>Скоро</b><span class="small muted">Платформер с прыжками и гонки. Пиши, какую игру хочется собрать следующей.</span></div>
  </section>`;
}

// tpl — шаблон; project — открытый проект (свой или друга): тогда сразу мастерская
export function renderGameBuilder(view, tpl, { project = null, onExit } = {}) {
  const S = store.state, game = GAMES[tpl];
  if (!game) { onExit?.(); return () => {}; }
  const learn = !project && !finished(S, tpl);
  const draft = (S.gameDraft ||= {})[tpl] || {};
  let step = learn ? stepsDone(S, tpl) : game.steps.length;
  const rules = { ...(project ? project.d.rules : draft.rules || {}) };
  const set = { ...E.DEFAULT_SET[tpl], ...(project ? project.d.set : draft.set || {}) };
  // в режиме обучения действуют только уже открытые правила
  const visible = () => E.RULES[tpl].filter(r => learn ? game.steps.slice(0, step + 1).some(s => s.rule === r.id) : true);
  const cur = () => learn ? game.steps[step] : null;
  if (learn) for (const r of E.RULES[tpl]) if (!visible().includes(r)) delete rules[r.id];
  if (learn && cur()?.set) Object.assign(set, cur().set);

  let g = null, timer = null, playing = false, stepOk = false, note = '', inner = null, gotCoins = 0, stuckShown = false;
  const saveDraft = () => { if (!project) { S.gameDraft[tpl] = { rules: { ...rules }, set: { ...set } }; store.save(); } };

  view.innerHTML = `<div class="gm-wrap" style="--hero:${E.COLORS[set.color]}">
    <div class="pl-top"><button class="icon-btn" id="gm-exit" aria-label="Выйти">${icon('x')}</button>
      <div class="k-title"><div class="unit-n" id="gm-sub"></div><b>${game.icon} ${esc(project ? project.t : game.title)}</b></div>${muteBtn()}</div>
    <div class="gm-body ${learn ? 'learn' : ''}">
      <div class="gm-play">
        <div class="gm-nextbar" id="gm-nextbar" hidden></div>
        <div class="gm-hud" id="gm-hud"></div>
        <div class="gm-stage" id="gm-stage"><canvas id="gm-cv"></canvas><div class="gm-over" id="gm-over"></div></div>
        <div class="gm-pad gm-pad-${tpl}" id="gm-pad">${tpl === 'snake'
          ? `<button data-d="0,-1" aria-label="Вверх">▲</button><button data-d="-1,0" aria-label="Влево">◀</button><button data-d="0,1" aria-label="Вниз">▼</button><button data-d="1,0" aria-label="Вправо">▶</button>`
          : `<button data-d="-1,0" aria-label="Влево">◀</button><button data-d="1,0" aria-label="Вправо">▶</button>`}</div>
      </div>
      <div class="gm-side">
        <div id="gm-step"></div>
        <div class="card gm-prog"><div class="row gap between"><b>${icon('term')} Программа игры</b><span class="small muted" id="gm-count"></span></div><div id="gm-rules"></div></div>
        <div id="gm-set"></div>
        <div id="gm-save"></div>
      </div>
    </div>
  </div>`;
  const cv = $('#gm-cv', view), ctx = cv.getContext('2d'), stage = $('#gm-stage', view), over = $('#gm-over', view);

  // ---------- программа (правила) ----------
  function drawRules() {
    const c = cur();
    $('#gm-sub', view).textContent = learn ? `Правило ${step + 1} из ${game.steps.length} · ${c.concept}` : project && !project.id ? 'Игра друга' : 'Мастерская';
    $('#gm-count', view).textContent = `${Object.keys(rules).length} ${Object.keys(rules).length === 1 ? 'правило' : Object.keys(rules).length < 5 ? 'правила' : 'правил'}`;
    $('#gm-rules', view).innerHTML = visible().map(r => {
      const isCur = c && c.rule === r.id, v = rules[r.id];
      const when = r.id === 'goal' ? `очки = ${set.goal}` : r.when;
      return `<div class="gm-rule ${isCur ? 'cur' : ''}"><div class="gm-when"><span class="kw">когда</span> ${esc(when)}</div>
        ${isCur && !v ? `<div class="gm-opts">${Object.entries(r.opts).map(([k, t]) => `<button class="btn small ghost" data-pick="${r.id}:${k}">${esc(t)}</button>`).join('')}</div>`
          : `<label class="gm-do"><span class="kw">→</span><select data-rule="${r.id}" aria-label="${esc(r.when)}">${Object.entries(r.opts).map(([k, t]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`}</div>`;
    }).join('');
    $$('[data-pick]', view).forEach(b => b.onclick = () => { const [id, k] = b.dataset.pick.split(':'); setRule(id, k); });
    $$('[data-rule]', view).forEach(sel => sel.onchange = () => setRule(sel.dataset.rule, sel.value));
  }
  function setRule(id, k) {
    rules[id] = k; sfx('tap'); saveDraft();
    const isCur = learn && cur()?.rule === id;
    if (isCur) { note = cur().why[k] || ''; checkStep(); }
    drawRules(); drawStep();
    if (!playing) preview();
    if (isCur && window.innerWidth < 860) setTimeout(() => $('#gm-hud', view)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 250);
  }

  // ---------- шаг обучения ----------
  function drawStep() {
    const host = $('#gm-step', view), c = cur();
    if (!c) { $('#gm-nextbar', view).hidden = true; host.innerHTML = learn ? '' : `<div class="card gm-free"><div class="row gap">${bit('happy', 56)}<div><b>${project && !project.id ? 'Это игра друга' : 'Мастерская открыта!'}</b><div class="small">Меняй любые правила и настройки, а потом играй. ${project && !project.id ? 'Можно сохранить свою версию.' : 'Получилось интересно — сохрани и отправь другу ссылку.'}</div></div></div></div>`; return; }
    const ok = c.need.includes(rules[c.rule]);
    const bar = $('#gm-nextbar', view);
    bar.hidden = !stepOk;
    bar.innerHTML = stepOk ? `<span>${icon('check')} Правило работает!${gotCoins ? ` +${gotCoins} ${icon('coin')}` : ''}</span><button class="btn small" id="gm-next2">${step + 1 < game.steps.length ? 'Дальше' : 'В мастерскую'} ${icon('play')}</button>` : '';
    $('#gm-next2', view)?.addEventListener('click', () => { nextStep(); if (window.innerWidth < 860) $('.gm-lesson', view)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    host.innerHTML = `<div class="card gm-lesson ${stepOk ? 'ok' : ''}">
      <span class="gm-concept">${esc(c.concept)}</span>
      <p>${esc(c.theory)}</p>
      <div class="gm-goal ${stepOk ? 'on' : ''}">${icon(stepOk ? 'check' : 'star')} ${rules[c.rule] ? esc(c.goalText) : 'Выбери действие для нового правила в программе ниже.'}</div>
      ${note ? `<div class="pl-head">${bit(ok ? 'happy' : 'think', 52)}<div class="bubble small">${esc(note)}</div></div>` : ''}
      ${stepOk ? `<button class="btn" id="gm-next">${step + 1 < game.steps.length ? 'Следующее правило' : 'Открыть мастерскую'} ${icon('play')}</button>` : ''}
    </div>`;
    $('#gm-next', view)?.addEventListener('click', nextStep);
  }
  function checkStep() {
    const c = cur();
    if (!c || stepOk || !g || !c.need.includes(rules[c.rule]) || !goalMet(c.goal, g)) return;
    stepOk = true;
    const r = G.finishGameStep(S, tpl, step, game.steps.length);
    store.save(); sfx('done'); fx.burst($('#gm-step', view), { n: 18, star: true });
    gotCoins = r.coins;
    r.badges.forEach(b => toast(`${icon('trophy')} Достижение: ${esc(b.title)}`));
    drawStep();
  }
  function nextStep() {
    stop();
    if (step + 1 >= game.steps.length) { confetti(90); sfx('chest'); cleanup(); inner = renderGameBuilder(view, tpl, { onExit }); return; }
    step++; stepOk = false; note = ''; gotCoins = 0;
    if (cur().set) Object.assign(set, cur().set);
    drawRules(); drawStep(); drawSettings(); preview();
    $('.gm-lesson', view)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  // ---------- настройки (мастерская) ----------
  function drawSettings() {
    const host = $('#gm-set', view);
    if (learn) { host.innerHTML = ''; return; }
    const seg = (k, list, fmt = v => v) => `<div class="gm-seg">${list.map(v => `<button class="${set[k] === v ? 'on' : ''}" data-set="${k}:${v}">${esc(String(fmt(v)))}</button>`).join('')}</div>`;
    host.innerHTML = `<div class="card gm-settings"><b>${icon('grid')} Настройки</b>
      <div class="gm-row"><span>Скорость</span>${seg('speed', E.SPEEDS)}</div>
      <div class="gm-row"><span>${tpl === 'snake' ? 'Поле' : 'Ширина'}</span>${seg('size', E.SIZES[tpl], v => tpl === 'snake' ? `${v}×${v}` : v)}</div>
      <div class="gm-row"><span>Цель</span><div class="gm-seg"><button data-step="goal:-1" aria-label="Меньше">−</button><b class="gm-num">${set.goal}</b><button data-step="goal:1" aria-label="Больше">+</button></div></div>
      ${tpl === 'catch' ? `<div class="gm-row"><span>Жизни</span>${seg('lives', [1, 2, 3, 4, 5])}</div>` : ''}
      <div class="gm-row"><span>Мир</span><div class="gm-seg">${Object.entries(E.THEMES).map(([k, t]) => `<button class="${set.theme === k ? 'on' : ''}" data-set="theme:${k}"><i class="sw" style="background:${t.bg}"></i>${esc(t.title)}</button>`).join('')}</div></div>
      <div class="gm-row"><span>Цвет</span><div class="gm-seg">${E.COLORS.map((c, i) => `<button class="sw-btn ${set.color === i ? 'on' : ''}" data-set="color:${i}" aria-label="Цвет ${i + 1}"><i class="sw" style="background:${c}"></i></button>`).join('')}</div></div>
    </div>`;
    $$('[data-set]', host).forEach(b => b.onclick = () => {
      const [k, v] = b.dataset.set.split(':');
      set[k] = k === 'theme' ? v : Number(v);
      after();
    });
    $$('[data-step]', host).forEach(b => b.onclick = () => {
      const [k, d] = b.dataset.step.split(':');
      set[k] = Math.min(99, Math.max(3, set[k] + Number(d) * (set[k] >= 20 ? 5 : 1)));
      after();
    });
    function after() { sfx('tap'); saveDraft(); stop(); view.querySelector('.gm-wrap').style.setProperty('--hero', E.COLORS[set.color]); drawSettings(); drawRules(); preview(); }
  }

  // ---------- рисование ----------
  let cell = 20;
  function size() {
    const tw = Math.min(stage.clientWidth || 340, 420), rows = tpl === 'snake' ? set.size : E.CATCH_ROWS, cols = tpl === 'snake' ? set.size : set.size;
    const maxH = Math.min(window.innerHeight * 0.52, 440);
    cell = Math.max(10, Math.floor(Math.min(tw / cols, maxH / rows)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cols * cell * dpr; cv.height = rows * cell * dpr;
    cv.style.width = cols * cell + 'px'; cv.style.height = rows * cell + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const hero = () => E.COLORS[set.color];
  function star(x, y, r, color = '#ffd43b') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }
  function food(type, cx, cy, r) {
    if (type === 'star') return star(cx, cy, r * 1.05);
    if (type === 'gem') { ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.8, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.8, cy); ctx.closePath(); ctx.fillStyle = '#5ee7df'; ctx.fill(); return; }
    if (type === 'candy') { ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, 0, 7); ctx.fillStyle = '#ff5fa2'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, r * 0.18); ctx.beginPath(); ctx.arc(cx, cy, r * 0.42, 0, 4.5); ctx.stroke(); return; }
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.08, r * 0.82, 0, 7); ctx.fillStyle = '#e03131'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + r * 0.3, cy - r * 0.8, r * 0.35, r * 0.18, -0.6, 0, 7); ctx.fillStyle = '#2f9e44'; ctx.fill();
  }
  function eyes(cx, cy, r, dx, dy) {
    const ox = dy ? r * 0.38 : 0, oy = dx ? r * 0.38 : 0;
    for (const s of [-1, 1]) {
      const ex = cx + dx * r * 0.3 + s * ox, ey = cy + dy * r * 0.3 + s * oy;
      ctx.beginPath(); ctx.arc(ex, ey, r * 0.24, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex + dx * r * 0.08, ey + dy * r * 0.08, r * 0.12, 0, 7); ctx.fillStyle = '#1d2b2a'; ctx.fill();
    }
  }
  function bitAt(cx, cy, r, color) { // Бит-жук: тело, усики, глаза
    ctx.strokeStyle = '#1d2b2a'; ctx.lineWidth = Math.max(1.5, r * 0.12);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * r * 0.3, cy - r * 0.7); ctx.lineTo(cx + s * r * 0.55, cy - r * 1.15); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + s * r * 0.55, cy - r * 1.15, r * 0.14, 0, 7); ctx.fillStyle = '#1d2b2a'; ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.85, 0, 0, 7); ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.2); ctx.lineTo(cx, cy + r * 0.85); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.stroke();
    eyes(cx, cy - r * 0.25, r * 0.9, 0, -0.2);
  }
  function glitch(cx, cy, r) {
    ctx.beginPath(); ctx.roundRect(cx - r, cy - r, r * 2, r * 2, r * 0.4); ctx.fillStyle = '#7c3aed'; ctx.fill();
    ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = Math.max(1.5, r * 0.15); ctx.beginPath(); ctx.moveTo(cx - r * 0.6, cy + r * 0.45); ctx.lineTo(cx - r * 0.2, cy + r * 0.2); ctx.lineTo(cx + r * 0.2, cy + r * 0.5); ctx.lineTo(cx + r * 0.6, cy + r * 0.2); ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * r * 0.4, cy - r * 0.25, r * 0.2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(cx + s * r * 0.4, cy - r * 0.2, r * 0.1, 0, 7); ctx.fillStyle = '#e03131'; ctx.fill(); }
  }
  function draw() {
    const th = E.THEMES[set.theme], W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const cols = g.w, rows = g.h;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { ctx.fillStyle = (x + y) % 2 ? th.grid : th.bg; ctx.fillRect(x * cell, y * cell, cell, cell); }
    const c = v => v * cell + cell / 2;
    if (g.tpl === 'snake') {
      if (g.food) food(th.food, c(g.food[0]), c(g.food[1]), cell * 0.42);
      for (let i = g.snake.length - 1; i >= 1; i--) {
        const [x, y] = g.snake[i];
        ctx.beginPath(); ctx.roundRect(x * cell + 1.5, y * cell + 1.5, cell - 3, cell - 3, cell * 0.3);
        ctx.fillStyle = hero(); ctx.globalAlpha = i % 2 ? 0.85 : 1; ctx.fill(); ctx.globalAlpha = 1;
      }
      const [hx, hy] = g.snake[0];
      ctx.beginPath(); ctx.arc(c(hx), c(hy), cell * 0.52, 0, 7); ctx.fillStyle = hero(); ctx.fill();
      eyes(c(hx), c(hy), cell * 0.5, g.dir[0], g.dir[1]);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, (rows - 1) * cell + cell * 0.85, cols * cell, cell * 0.15);
      for (const it of g.items) it.t === 'star' ? star(c(it.x), c(it.y), cell * 0.4) : glitch(c(it.x), c(it.y), cell * 0.36);
      bitAt(c(g.x), c(rows - 1) + cell * 0.08, cell * 0.4, hero());
    }
    drawHud();
  }
  function drawHud() {
    const hearts = g.tpl === 'catch' ? `<span class="gm-lives" aria-label="Жизни: ${g.lives}">${'♥'.repeat(g.lives)}<s>${'♥'.repeat(Math.max(0, set.lives - g.lives))}</s></span>` : '';
    const goal = rules.goal === 'win' ? ` <span class="muted">/ ${set.goal}</span>` : '';
    $('#gm-hud', view).innerHTML = `<span><b>${g.score}</b>${goal} ${g.score === 1 ? 'очко' : 'очков'}</span>${hearts}${g.faster ? `<span class="gm-fast">${icon('bolt')} ×${g.faster + 1}</span>` : ''}`;
  }

  // ---------- игровой цикл ----------
  function preview() {
    size();
    g = E.newGame(tpl, set, rules, 7);
    draw();
    overlay(`<button class="btn big" id="gm-start">${icon('play')} Играть</button>${note && learn ? '' : `<span class="small">${tpl === 'snake' ? 'Стрелки, свайп или кнопки' : 'Стрелки, свайп или кнопки ◀ ▶'}</span>`}`);
  }
  function overlay(html) {
    over.innerHTML = html; over.hidden = !html;
    $('#gm-start', over)?.addEventListener('click', start);
  }
  function start() {
    stop(); size();
    g = E.newGame(tpl, set, rules, (Date.now() % 2147483646) + 1);
    playing = true; overlay(''); draw(); sfx('tap');
    loop();
  }
  function stop() { clearTimeout(timer); timer = null; playing = false; }
  function loop() {
    timer = setTimeout(() => {
      const ev = E.tick(g, rules, set);
      draw(); react(ev); checkStep();
      if (g.over) return end();
      loop();
    }, E.interval(tpl, set.speed, g.faster || 0));
  }
  function react(ev) {
    for (const e of ev) {
      if (e === 'eat' || e === 'catch') { sfx('eat'); fx.pop(stage, '+1', 'ok'); }
      if (e === 'miss' || e === 'glitch') { sfx('hurt'); fx.shake(stage, 4, 220); }
      if (e === 'faster') { fx.pop(stage, 'Быстрее!', 'ok'); }
      if (e === 'stuck' && learn && !stuckShown) { stuckShown = true; toast('Змейка упёрлась в стену: правила для стены пока нет, и она не знает, что делать.'); }
    }
  }
  function end() {
    playing = false;
    const win = g.over === 'win';
    if (win) { sfx('chest'); confetti(60); } else { sfx('bad'); fx.shake(stage, 7, 380); }
    overlay(`<div class="gm-end">${bit(win ? 'wow' : 'oops', 64)}<b>${win ? 'Победа!' : 'Игра окончена'}</b><span>Очки: ${g.score}</span></div><button class="btn" id="gm-start">${icon('repeat')} Ещё раз</button>`);
  }
  function move(dir) {
    if (!playing || !g) return;
    if (E.input(g, rules, dir)) { if (g.tpl === 'catch') draw(); checkStep(); }
  }

  // ---------- управление ----------
  const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], ц: [0, -1], ы: [0, 1], ф: [-1, 0], в: [1, 0] };
  const onKey = e => {
    if (e.target.closest?.('input,select,textarea')) return;
    const d = KEYS[e.key] || KEYS[e.key?.toLowerCase?.()];
    if (d) { if (playing) e.preventDefault(); move(d); }
    if ((e.key === ' ' || e.key === 'Enter') && !playing && e.target === document.body) { e.preventDefault(); start(); }
  };
  document.addEventListener('keydown', onKey);
  $$('#gm-pad [data-d]', view).forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); move(b.dataset.d.split(',').map(Number)); }));
  let t0 = null;
  stage.addEventListener('touchstart', e => { t0 = e.touches[0]; }, { passive: true });
  stage.addEventListener('touchmove', e => { if (playing) e.preventDefault(); }, { passive: false });
  stage.addEventListener('touchend', e => {
    if (!t0) return;
    const t = e.changedTouches[0], dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY; t0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    move(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
  });
  const onVis = () => { if (document.hidden && playing) { stop(); overlay(`<b>Пауза</b><button class="btn" id="gm-start">${icon('play')} Заново</button>`); } };
  document.addEventListener('visibilitychange', onVis);
  const onResize = () => { if (g) { size(); draw(); } };
  window.addEventListener('resize', onResize);

  $('#gm-exit', view).onclick = () => { cleanup(); onExit?.(); };
  if (!learn) saveBar($('#gm-save', view), 'game', () => ({ tpl, rules: { ...rules }, set: { ...set } }), project);
  if (learn && rules[cur().rule]) note = cur().why[rules[cur().rule]] || '';
  drawRules(); drawStep(); drawSettings(); preview();

  function cleanup() {
    stop();
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('resize', onResize);
  }
  return () => (inner || cleanup)();
}
