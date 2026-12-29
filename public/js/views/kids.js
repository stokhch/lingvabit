// Детская тропа «Бит в лабиринте» (10–12 лет): карта уровней и уровень с редактором блоков.
// Блоки ставятся касанием (удобно на телефоне): нажми на место в программе, потом на блок внизу.
import { esc, icon, $, $$, plural, confetti } from '../ui.js';
import { bit } from '../mascot.js';
import { KIDS_CHAPTERS, KIDS_LEVELS, kidsLevel } from '../kids/levels.js';
import { parseLevel, run, stars, countBlocks, toPython } from '../kids/maze.js';
import { store } from '../store.js';
import * as G from '../game.js';
import { sfx, muteBtn } from '../sfx.js';
import { audienceTags } from '../data/audience.js';
import { saveBar } from './projects.js';
import * as fx from '../fx.js';

const TOOLS = {
  fwd: { label: 'Вперёд', make: () => ({ t: 'fwd' }) },
  left: { label: 'Налево', make: () => ({ t: 'left' }) },
  right: { label: 'Направо', make: () => ({ t: 'right' }) },
  repeat: { label: 'Повтори', make: () => ({ t: 'repeat', n: 3, body: [] }) },
  until: { label: 'Пока не дошёл', make: () => ({ t: 'until', body: [] }) },
  if: { label: 'Если', make: () => ({ t: 'if', c: 'ahead', body: [], else: [] }) }
};
const COND = { ahead: 'впереди', left: 'слева', right: 'справа' };
const ARROW = { fwd: '↑', left: '↺', right: '↻' };
const FAIL = {
  wall: 'Ой, стена! Бит врезался. Посмотри, где он остановился, и поправь программу.',
  short: 'Команды кончились, а до зарядки ещё не дошли. Добавь шагов.',
  loop: 'Бит ходит и ходит по кругу. Похоже, цикл никогда не кончится.'
};
const unlocked = (S, i) => i === 0 || !!S.kids?.[KIDS_LEVELS[i - 1].id];
const starsHtml = n => `<span class="k-stars" aria-label="${n} из 3 звёзд">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${icon('star')}</i>`).join('')}</span>`;

// ---------- карта уровней ----------
export function renderKidsMap(view) {
  const S = store.state, got = S.kids || {};
  const total = Object.values(got).reduce((a, b) => a + b, 0);
  let idx = 0;
  view.innerHTML = `<section class="band kids-map">
    <div class="kids-hero">${bit(total ? 'happy' : 'sleepy', 120)}<div>
      <div class="unit-n">Детская тропа</div>${audienceTags('kids')}<h1>Бит в лабиринте</h1>
      <p class="lead">У Бита села батарейка! Собери ему программу из блоков, чтобы он дошёл до зарядки. Так учатся программировать: шаги, циклы, условия — и как это выглядит на настоящем Python.</p>
      <div class="small muted">Звёзд: ${total} из ${KIDS_LEVELS.length * 3}</div></div></div>
    ${KIDS_CHAPTERS.map((ch, ci) => `<div class="k-chapter" style="--uc:${['#0f8f7a', '#4f86f7', '#e0742b', '#8b5cf6'][ci]}">
      <div class="unit-head"><div><div class="unit-n">Глава ${ci + 1} · ${esc(ch.concept)}</div><h2>${esc(ch.title)}</h2><p>${esc(ch.about)}</p></div></div>
      <div class="k-levels">${ch.levels.map(l => {
        const i = idx++, open = unlocked(S, i), n = got[l.id] || 0;
        return `<a class="k-level ${open ? '' : 'locked'} ${n ? 'done' : ''}" ${open ? `href="#kids-${l.id}"` : 'aria-disabled="true"'}>
          <b>${i + 1}</b><span>${esc(l.title)}</span>${open ? starsHtml(n) : icon('lock')}</a>`;
      }).join('')}</div></div>`).join('')}
    <a class="card k-nextpath" href="#courses"><b>${icon('map')} Что дальше?</b><span class="small muted">Когда пройдёшь лабиринт, переходи к настоящим командам: тропа «Python для начинающих». Там те же шаги, циклы и условия, но уже словами. Все тропы — от простой к сложной.</span></a></section>`;
}

// ---------- уровень ----------
export function renderKidsLevel(view, id, { onExit, onNext }) {
  const S = store.state, level = typeof id === 'object' ? id : kidsLevel(id);
  const li = KIDS_LEVELS.indexOf(level);
  if (!level || (!level.sandbox && !unlocked(S, li))) { onExit(); return () => {}; }
  id = level.id;
  const m = parseLevel(level);
  let uid = 1;
  const withIds = list => list.map(b => ({ ...b, id: uid++, ...(b.body ? { body: withIds(b.body) } : {}), ...(b.else ? { else: withIds(b.else) } : {}) }));
  let prog = withIds(level.project?.d.prog || S.kidsCode?.[id] || []); // в песочнице может прийти проект
  let target = { id: 0, branch: 'body' }; // куда ставить новые блоки: 0 — сама программа
  let playing = null;
  const showPy = level.sandbox || level.chapter > 0;

  view.innerHTML = `<div class="kids-level">
    <div class="pl-top"><button class="icon-btn" id="k-exit" aria-label="К уровням">${icon('x')}</button>
      <div class="k-title"><div class="unit-n">${level.sandbox ? 'Песочница' : `Уровень ${li + 1} · ${esc(KIDS_CHAPTERS[level.chapter].concept)}`}</div><b>${esc(level.title)}</b></div>
      ${level.sandbox ? `<button class="btn ghost small" id="k-new">${icon('repeat')} Новая карта</button>` : starsHtml(S.kids?.[id] || 0)}${muteBtn()}</div>
    <div class="k-grid">
      <div class="k-left">
        <div class="k-board" id="k-board" style="--w:${m.w};--h:${m.h}">
          ${m.rows.map((row, r) => [...row.padEnd(m.w, '#')].map((ch, c) => `<div class="k-cell ${ch === '#' ? 'wall' : 'floor'}" data-k="${r},${c}">${ch === 'G' ? `<span class="k-goal">${icon('bolt')}</span>` : ch === '*' ? '<span class="k-bit">1</span>' : ''}</div>`).join('')).join('')}
          <div class="k-bot" id="k-bot">${bit('calm', 60)}<i class="k-dir">${icon('play')}</i></div>
        </div>
        <div class="k-say" id="k-say">${bit('think', 48)}<p>${esc(level.hint)}</p></div>
      </div>
      <div class="k-right">
        <div class="k-prog-head"><b>Программа</b><span class="small muted" id="k-count"></span><button class="btn ghost small" id="k-clear">Очистить</button></div>
        <div class="k-prog" id="k-prog"></div>
        <details class="k-py" ${showPy ? 'open' : ''}><summary>Как это выглядит на Python</summary><pre id="k-py"></pre></details>
        ${level.sandbox && level.seed ? '<div id="pj-host"></div>' : ''}
      </div>
    </div>
    <div class="pl-foot k-foot"><div class="k-palette" id="k-palette">${level.tools.map(t => `<button class="kb-tool kb-${t}" data-tool="${t}">${ARROW[t] ? `<span class="kb-ar">${ARROW[t]}</span>` : ''}${TOOLS[t].label}</button>`).join('')}</div><div class="pl-foot-in"><button class="btn ghost" id="k-reset">${icon('repeat')} Сначала</button><button class="btn big" id="k-run">${icon('run')} Запуск</button></div></div>
  </div>`;
  const board = $('#k-board', view), bot = $('#k-bot', view), say = $('#k-say', view);
  $('#k-exit', view).onclick = () => { stop(); onExit(); };

  // ---------- Бит на поле ----------
  function place(r, c, d, mood = 'calm') {
    bot.style.left = `${(c / m.w) * 100}%`; bot.style.top = `${(r / m.h) * 100}%`;
    bot.style.setProperty('--d', `${d * 90 - 90}deg`);
    if (bot.dataset.mood !== mood) { bot.dataset.mood = mood; bot.firstElementChild.outerHTML = bit(mood, 60); }
  }
  function resetBoard() {
    $$('.k-cell.got', board).forEach(c => c.classList.remove('got'));
    $$('.kb.run', view).forEach(b => b.classList.remove('run'));
    bot.classList.add('no-anim'); place(m.start.r, m.start.c, m.dir); void bot.offsetWidth; bot.classList.remove('no-anim');
  }
  function talk(text, mood = 'think') { say.innerHTML = `${bit(mood, 48)}<p>${text}</p>`; }

  // ---------- программа ----------
  const find = (list, nid) => { for (const b of list) { if (b.id === nid) return b; for (const k of ['body', 'else']) { const f = b[k] && find(b[k], nid); if (f) return f; } } return null; };
  const listOf = t => t.id === 0 ? prog : find(prog, t.id)?.[t.branch] || prog;
  function remove(list, nid) { const i = list.findIndex(b => b.id === nid); if (i >= 0) { list.splice(i, 1); return true; } return list.some(b => (b.body && remove(b.body, nid)) || (b.else && remove(b.else, nid))); }
  const isTarget = (nid, br) => target.id === nid && target.branch === br;
  const slot = (nid, br, list) => `<div class="kb-slot ${isTarget(nid, br) ? 'sel' : ''}" data-slot="${nid}:${br}">${list.length ? '' : '<span>пусто</span>'}${isTarget(nid, br) ? '<em>новые блоки сюда</em>' : '<em>нажми, чтобы ставить сюда</em>'}</div>`;
  const blockHtml = b => {
    const x = `<button class="kb-x" data-del="${b.id}" aria-label="Убрать блок">${icon('x')}</button>`;
    if (b.t === 'fwd' || b.t === 'left' || b.t === 'right') return `<div class="kb kb-${b.t}" data-id="${b.id}"><span class="kb-ar">${ARROW[b.t]}</span>${TOOLS[b.t].label}${x}</div>`;
    let head = '';
    if (b.t === 'repeat') head = `Повтори <button class="kb-n" data-dec="${b.id}" aria-label="Меньше">−</button><b class="kb-num">${b.n}</b><button class="kb-n" data-inc="${b.id}" aria-label="Больше">+</button> ${plural(b.n, 'раз', 'раза', 'раз')}`;
    if (b.t === 'until') head = `Пока не дошёл до зарядки`;
    if (b.t === 'if') head = `Если путь <button class="kb-cond" data-cond="${b.id}">${COND[b.c]} ▾</button>`;
    return `<div class="kb kb-${b.t} kb-box" data-id="${b.id}"><div class="kb-head">${head}${x}</div>
      <div class="kb-body">${b.body.map(blockHtml).join('')}${slot(b.id, 'body', b.body)}</div>
      ${b.t === 'if' ? `<div class="kb-head kb-else">иначе</div><div class="kb-body">${b.else.map(blockHtml).join('')}${slot(b.id, 'else', b.else)}</div>` : ''}</div>`;
  };
  function draw() {
    const n = countBlocks(prog);
    $('#k-prog', view).innerHTML = prog.map(blockHtml).join('') + slot(0, 'body', prog);
    $('#k-count', view).innerHTML = `блоков ${n} из ${level.max} · норма для звезды ${level.par}`;
    $('#k-count', view).classList.toggle('over', n >= level.max);
    $('#k-py', view).textContent = '# Python\n' + toPython(prog);
    $$('[data-tool]', view).forEach(b => b.disabled = n >= level.max || !!playing);
    S.kidsCode = S.kidsCode || {};
    S.kidsCode[id] = JSON.parse(JSON.stringify(prog, (k, v) => k === 'id' ? undefined : v));
    store.save();
  }
  $('#k-palette', view).onclick = e => {
    const t = e.target.closest('[data-tool]');
    if (!t || playing || countBlocks(prog) >= level.max) return;
    const b = { ...TOOLS[t.dataset.tool].make(), id: uid++ };
    listOf(target).push(b);
    if (b.body) target = { id: b.id, branch: 'body' }; // в новый «ящик» сразу ставим следующие блоки
    sfx('tap'); resetBoard(); draw();
  };
  $('#k-prog', view).onclick = e => {
    if (playing) return;
    const el = e.target.closest('[data-del],[data-inc],[data-dec],[data-cond],[data-slot],.kb-box .kb-body');
    if (!el) return;
    if (el.dataset.del) { const nid = Number(el.dataset.del); remove(prog, nid); if (!find(prog, target.id)) target = { id: 0, branch: 'body' }; }
    else if (el.dataset.inc) { const b = find(prog, Number(el.dataset.inc)); b.n = Math.min(12, b.n + 1); }
    else if (el.dataset.dec) { const b = find(prog, Number(el.dataset.dec)); b.n = Math.max(2, b.n - 1); }
    else if (el.dataset.cond) { const b = find(prog, Number(el.dataset.cond)); b.c = { ahead: 'left', left: 'right', right: 'ahead' }[b.c]; }
    else if (el.dataset.slot) { const [nid, br] = el.dataset.slot.split(':'); target = { id: Number(nid), branch: br }; }
    else return;
    sfx('tap'); resetBoard(); draw();
  };
  $('#k-clear', view).onclick = () => { if (playing) return; prog = []; target = { id: 0, branch: 'body' }; resetBoard(); draw(); talk(esc(level.hint)); };
  $('#k-reset', view).onclick = () => { stop(); resetBoard(); talk(esc(level.hint)); };

  // ---------- запуск ----------
  function stop() { if (playing) clearTimeout(playing); playing = null; $('#k-run', view).disabled = false; draw(); }
  $('#k-run', view).onclick = () => {
    if (playing) return;
    if (!prog.length) { talk('Программа пустая. Нажми на блоки внизу, чтобы их добавить.', 'oops'); return; }
    resetBoard();
    const out = run(level, prog);
    $('#k-run', view).disabled = true;
    talk('Выполняю программу…', 'think');
    let i = 0;
    const step = () => {
      $$('.kb.run', view).forEach(b => b.classList.remove('run'));
      if (i >= out.trace.length) return done(out);
      const t = out.trace[i++];
      $(`.kb[data-id="${t.id}"]`, view)?.classList.add('run');
      if (t.ev === 'bit') { $(`.k-cell[data-k="${t.r},${t.c}"]`, board)?.classList.add('got'); sfx('tap'); }
      place(t.r, t.c, t.d, t.ev === 'wall' ? 'oops' : 'calm');
      if (t.ev === 'wall') { bot.classList.remove('bump'); void bot.offsetWidth; bot.classList.add('bump'); }
      playing = setTimeout(step, t.ev === 'check' ? 140 : 300);
    };
    playing = setTimeout(step, 150);
    draw();
  };

  function done(out) {
    playing = null; $('#k-run', view).disabled = false; draw();
    if (out.result !== 'win') { sfx('bad'); place(...[out.trace.at(-1)?.r ?? m.start.r, out.trace.at(-1)?.c ?? m.start.c, out.trace.at(-1)?.d ?? m.dir], 'oops'); talk(FAIL[out.result], 'oops'); return; }
    if (level.sandbox) {
      sfx('done'); place(m.goal.r, m.goal.c, out.trace.at(-1).d, 'wow'); fx.burst(bot, { n: 20, colors: ['#ffc94a', '#3cc7a8', '#ffffff'], spread: 90 }); fx.ring(bot, '#ffc94a', 140);
      say.innerHTML = `<div class="k-win">${bit('wow', 64)}<div><b>Бит дошёл!</b> Блоков: ${out.blocks}, битов собрано ${out.bits} из ${out.totalBits}.
        <p>Попробуй собрать программу, которая пройдёт <b>любой</b> лабиринт, — и нажми «Новая карта».</p></div></div>`;
      S.stats.sandbox = (S.stats.sandbox || 0) + 1; store.save();
      return;
    }
    const n = stars(level, out);
    const res = G.finishKids(S, id, n);
    store.save(); sfx('done'); place(m.goal.r, m.goal.c, out.trace.at(-1).d, 'wow'); fx.burst(bot, { n: 20, colors: ['#ffc94a', '#3cc7a8', '#ffffff'], spread: 90 }); fx.ring(bot, '#ffc94a', 140);
    if (n === 3) confetti();
    const tips = [];
    if (out.blocks > level.par) tips.push(`Можно короче: норма ${level.par} ${plural(level.par, 'блок', 'блока', 'блоков')}, а у тебя ${out.blocks}.`);
    if (out.bits < out.totalBits) tips.push(`Собрано битов ${out.bits} из ${out.totalBits}.`);
    const next = KIDS_LEVELS[li + 1];
    say.innerHTML = `<div class="k-win">${bit('wow', 64)}<div><b>Бит заряжен!</b> ${starsHtml(n)}
      <p>${res.xp ? `+${res.xp} XP, +${res.coins} ${plural(res.coins, 'монета', 'монеты', 'монет')}. ` : ''}${tips.length ? esc(tips.join(' ')) + ' Попробуй ещё раз за три звезды.' : 'Три звезды — идеальная программа!'}</p>
      ${res.badges?.map(b => `<p class="notice">${icon('trophy')} Достижение: <b>${esc(b.title)}</b></p>`).join('') || ''}
      <div class="row gap">${next ? `<button class="btn" id="k-next">Следующий уровень</button>` : `<a class="btn" href="#kids">Все уровни пройдены!</a>`}<button class="btn ghost" id="k-again">Ещё раз</button></div></div></div>`;
    $('.pl-top .k-stars', view).outerHTML = starsHtml(S.kids[id] || 0);
    $('#k-next', view)?.addEventListener('click', () => onNext(next.id));
    $('#k-again', view).onclick = () => { resetBoard(); talk(esc(level.hint)); };
  }

  $('#k-new', view)?.addEventListener('click', () => { stop(); onNext?.('new'); });
  const pjHost = $('#pj-host', view);
  if (pjHost) saveBar(pjHost, 'maze', () => ({ seed: level.seed, prog: JSON.parse(JSON.stringify(prog, (k, v) => k === 'id' ? undefined : v)) }), level.project);
  resetBoard(); draw();
  return stop;
}
