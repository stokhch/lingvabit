// Тропа «Думай и решай»: карта головоломок и экран головоломки.
// Подсказки открываются по одной. После решения Бит называет метод — способ думать, который пригодится и дальше.
import { esc, icon, $, $$, plural, confetti } from '../ui.js';
import { bit } from '../mascot.js';
import { store } from '../store.js';
import * as G from '../game.js';
import { sfx, muteBtn } from '../sfx.js';
import { audienceTags } from '../data/audience.js';
import * as fx from '../fx.js';
import { THINK_CHAPTERS, THINK_PUZZLES, thinkPuzzle, METHODS } from '../think/puzzles.js';
import * as E from '../think/engine.js';

const unlocked = (S, i) => i === 0 || !!S.think?.[THINK_PUZZLES[i - 1].id];
const starsHtml = n => `<span class="k-stars" aria-label="${n} из 3 звёзд">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${icon('star')}</i>`).join('')}</span>`;
const TYPE_IC = { number: '123', choice: '?', pour: '💧', scales: '⚖️', river: '⛵', nim: '🎲' };

export function renderThinkMap(view) {
  const S = store.state, got = S.think || {};
  const total = Object.values(got).reduce((a, b) => a + b, 0);
  let idx = 0;
  view.innerHTML = `<section class="band kids-map think-map">
    <div class="kids-hero">${bit(total ? 'think' : 'wow', 120)}<div>
      <div class="unit-n">Тропа на сообразительность</div>${audienceTags('think')}<h1>Думай и решай</h1>
      <p class="lead">Головоломки, где важен не ответ, а способ его найти: ищем закономерности, рассуждаем как сыщик, переливаем воду, взвешиваем монеты и обыгрываем компьютер. Застрял — бери подсказку.</p>
      <div class="small muted">Звёзд: ${total} из ${THINK_PUZZLES.length * 3}</div></div></div>
    ${THINK_CHAPTERS.map((ch, ci) => `<div class="k-chapter" style="--uc:${ch.color}">
      <div class="unit-head"><div><div class="unit-n">Глава ${ci + 1} · ${esc(ch.concept)}</div><h2>${esc(ch.title)}</h2><p>${esc(ch.about)}</p></div></div>
      <div class="k-levels">${ch.puzzles.map(p => {
        const i = idx++, open = unlocked(S, i), n = got[p.id] || 0;
        return `<a class="k-level ${open ? '' : 'locked'} ${n ? 'done' : ''}" ${open ? `href="#think-${p.id}"` : 'aria-disabled="true"'}>
          <b>${TYPE_IC[p.type] || i + 1}</b><span>${esc(p.title)}</span>${open ? starsHtml(n) : icon('lock')}</a>`;
      }).join('')}</div></div>`).join('')}
    <div class="card"><b>${icon('bulb')} Способы думать</b><div class="methods">${Object.values(METHODS).map(m => `<div><b>${esc(m.title)}</b><span class="small muted">${esc(m.about)}</span></div>`).join('')}</div></div>
  </section>`;
}

export function renderThinkPuzzle(view, id, { onExit, onNext }) {
  const S = store.state, p = thinkPuzzle(id), i = THINK_PUZZLES.indexOf(p);
  if (!p || !unlocked(S, i)) { onExit(); return () => {}; }
  const ch = THINK_CHAPTERS[p.chapter];
  let hints = 0, wrong = 0, solved = false;
  const timers = [];
  view.innerHTML = `<div class="think-level" style="--uc:${ch.color}">
    <div class="pl-top"><button class="icon-btn" id="t-exit" aria-label="К головоломкам">${icon('x')}</button>
      <div class="k-title"><div class="unit-n">${esc(ch.title)} · ${i + 1} из ${THINK_PUZZLES.length}</div><b>${esc(p.title)}</b></div>${starsHtml(S.think?.[id] || 0)}${muteBtn()}</div>
    <div class="t-body">
      <div class="pl-head">${bit('think', 76)}<div class="bubble"><div class="pl-q t-text">${esc(p.text).replace(/\n/g, '<br>')}</div></div></div>
      ${p.seq ? `<div class="t-seq">${p.seq.map(n => `<span>${n}</span>`).join('')}<span class="q">?</span></div>` : ''}
      <div id="t-area"></div>
      <div id="t-hints"></div>
      <div id="t-msg" aria-live="polite"></div>
    </div>
    <div class="pl-foot"><div class="pl-foot-in"><button class="btn ghost" id="t-hint">${icon('bulb')} Подсказка</button><span class="small muted" id="t-cost">без подсказок — 3 звезды</span></div></div>
  </div>`;
  const area = $('#t-area', view), msg = $('#t-msg', view), headBit = () => $('.pl-head .bit', view);
  $('#t-exit', view).onclick = () => { stop(); onExit(); };
  const stop = () => timers.forEach(clearTimeout);
  const say = (html, cls = '') => { msg.innerHTML = `<div class="t-say ${cls}">${html}</div>`; };
  const starsNow = () => Math.max(1, 3 - hints - (wrong ? 1 : 0));

  $('#t-hint', view).onclick = () => {
    if (solved || hints >= p.hints.length) return;
    hints++; sfx('tap');
    $('#t-hints', view).innerHTML = p.hints.slice(0, hints).map((h, k) => `<div class="t-hint">${bit('think', 36)}<span><b>Подсказка ${k + 1}.</b> ${esc(h)}</span></div>`).join('');
    $('#t-cost', view).textContent = hints >= p.hints.length ? 'подсказки кончились' : `сейчас можно получить ${starsNow()} ${plural(starsNow(), 'звезду', 'звезды', 'звёзд')}`;
    if (hints >= p.hints.length) $('#t-hint', view).disabled = true;
  };

  const miss = (text = 'Не то. Подумай ещё или возьми подсказку.') => {
    wrong++; sfx('bad'); fx.shake(area, 7); fx.nope(headBit()); say(text, 'bad');
    $('#t-cost', view).textContent = `сейчас можно получить ${starsNow()} ${plural(starsNow(), 'звезду', 'звезды', 'звёзд')}`;
  };
  const win = () => {
    if (solved) return; solved = true;
    const n = starsNow(), res = G.finishThink(S, id, n), m = METHODS[p.method];
    store.save(); sfx('done'); fx.hop(headBit()); fx.burst(area, { n: 24, spread: 110 });
    if (n === 3) confetti(80);
    const next = THINK_PUZZLES[i + 1];
    msg.innerHTML = `<div class="t-win">${bit('wow', 72)}<div>
      <div class="t-stars">${starsHtml(n)}</div><h2>Решено!</h2>
      <p>${esc(p.explain)}</p>
      <div class="t-method">${icon('bulb')} <b>Метод: ${esc(m.title)}.</b> ${esc(m.about)}</div>
      ${res.xp || res.coins ? `<p class="small">+${res.xp} XP, +${res.coins} ${plural(res.coins, 'монета', 'монеты', 'монет')}</p>` : ''}
      ${res.badges.map(b => `<p class="notice">${icon('trophy')} Достижение: <b>${esc(b.title)}</b></p>`).join('')}</div></div>`;
    $('.pl-foot-in', view).innerHTML = `<button class="btn ghost" id="t-again">Ещё раз</button>${next ? '<button class="btn big" id="t-next">Дальше</button>' : '<button class="btn big" id="t-next">К головоломкам</button>'}`;
    $('#t-again', view).onclick = () => renderThinkPuzzle(view, id, { onExit, onNext });
    $('#t-next', view).onclick = () => next ? onNext(next.id) : onExit();
    setTimeout(() => msg.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50);
  };

  // ---------- виды головоломок ----------
  if (p.type === 'choice') {
    area.innerHTML = `<div class="opts">${p.options.map((o, k) => `<button class="opt" data-v="${esc(o)}"><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>`;
    $$('.opt', area).forEach(b => b.onclick = () => {
      if (solved) return;
      if (b.dataset.v === p.a) { b.classList.add('right'); win(); } else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 600); miss(); }
    });
  }
  if (p.type === 'number') {
    area.innerHTML = `<form class="t-num"><input id="t-in" inputmode="numeric" autocomplete="off" placeholder="Ответ" aria-label="Ответ"><button class="btn">Проверить</button></form>`;
    $('form', area).onsubmit = e => {
      e.preventDefault(); if (solved) return;
      const v = $('#t-in', area).value.trim().replace(/\s/g, '');
      if (!v) return;
      if (v === p.a || (p.alt || []).includes(v)) win(); else miss();
    };
  }
  if (p.type === 'pour') pourUI();
  if (p.type === 'scales') scalesUI();
  if (p.type === 'river') riverUI();
  if (p.type === 'nim') nimUI();

  function pourUI() {
    let st = p.start ? [...p.start] : p.caps.map(() => 0), sel = null, moves = 0;
    const tap = p.tap !== false;
    const draw = () => {
      const maxC = Math.max(...p.caps);
      area.innerHTML = `<div class="jugs">${p.caps.map((c, k) => `<button class="jug ${sel === k ? 'sel' : ''}" data-k="${k}" style="--h:${40 + (c / maxC) * 110}px" aria-label="Сосуд на ${c} л, в нём ${st[k]} л">
          <span class="jug-glass"><i style="height:${(st[k] / c) * 100}%"></i></span><b>${st[k]} / ${c} л</b></button>`).join('')}</div>
        <div class="row gap wrap center-row">${tap ? `<button class="btn small" id="j-fill" ${sel === null ? 'disabled' : ''}>💧 Налить из крана</button><button class="btn small ghost" id="j-empty" ${sel === null ? 'disabled' : ''}>Вылить</button>` : ''}<button class="btn small ghost" id="j-reset">Сначала</button></div>
        <p class="small muted center">${sel === null ? 'Нажми на сосуд, потом на другой — чтобы перелить.' : 'Теперь нажми, куда перелить.'} Ходов: ${moves}</p>`;
      $$('.jug', area).forEach(b => b.onclick = () => {
        if (solved) return;
        const k = Number(b.dataset.k);
        if (sel === null) { sel = k; sfx('tap'); return draw(); }
        if (sel === k) { sel = null; return draw(); }
        if (st[sel] === 0 || st[k] === p.caps[k]) { sel = null; fx.shake(b, 5); return draw(); }
        st = E.pourApply(p.caps, st, { t: 'pour', i: sel, j: k }); sel = null; moves++; sfx('tap'); after();
      });
      $('#j-fill', area)?.addEventListener('click', () => { st = E.pourApply(p.caps, st, { t: 'fill', i: sel }); sel = null; moves++; sfx('tap'); after(); });
      $('#j-empty', area)?.addEventListener('click', () => { st = E.pourApply(p.caps, st, { t: 'empty', i: sel }); sel = null; moves++; sfx('tap'); after(); });
      $('#j-reset', area).onclick = () => { st = p.start ? [...p.start] : p.caps.map(() => 0); sel = null; moves = 0; draw(); };
    };
    const after = () => { draw(); if (st.includes(p.target)) { const k = st.indexOf(p.target); fx.ring($$('.jug', area)[k], '#4f86f7', 120); win(); } };
    draw();
  }

  function scalesUI() {
    let st = E.newScales(p.n), place = {}, last = null;
    const draw = () => {
      const L = Object.keys(place).filter(c => place[c] === 'L').map(Number), R = Object.keys(place).filter(c => place[c] === 'R').map(Number);
      const tilt = last === 'left' ? -10 : last === 'right' ? 10 : 0;
      area.innerHTML = `<div class="scales"><div class="beam" style="transform:rotate(${tilt}deg)"><div class="pan">${L.map(c => `<span class="coin">${c + 1}</span>`).join('') || '&nbsp;'}</div><div class="pan">${R.map(c => `<span class="coin">${c + 1}</span>`).join('') || '&nbsp;'}</div></div><div class="stand"></div></div>
        <div class="coins">${Array.from({ length: p.n }, (_, c) => `<button class="coin big ${place[c] === 'L' ? 'on-l' : place[c] === 'R' ? 'on-r' : ''}" data-c="${c}">${c + 1}<small>${place[c] === 'L' ? 'слева' : place[c] === 'R' ? 'справа' : ''}</small></button>`).join('')}</div>
        <p class="small muted center">Нажимай на монету: слева → справа → убрать. Взвешиваний: ${st.used} из ${p.k}.</p>
        <div class="row gap wrap center-row"><button class="btn small" id="s-weigh" ${st.used >= p.k ? 'disabled' : ''}>⚖️ Взвесить</button><button class="btn small ghost" id="s-pick">Это она!</button><button class="btn small ghost" id="s-reset">Сначала</button></div>`;
      $$('.coins .coin', area).forEach(b => b.onclick = () => { const c = b.dataset.c; place[c] = !place[c] ? 'L' : place[c] === 'L' ? 'R' : undefined; if (!place[c]) delete place[c]; sfx('tap'); draw(); });
      $('#s-weigh', area).onclick = () => {
        const r = E.weigh(st, L, R);
        if (!r.ok) return say(r.why, 'bad');
        st = r.state; last = r.result; sfx('tap');
        say(r.result === 'equal' ? 'Весы в равновесии.' : `Перевесила ${r.result === 'left' ? 'левая' : 'правая'} чаша.`);
        draw(); fx.shake($('.scales', area), 3);
      };
      $('#s-pick', area).onclick = () => {
        const chosen = Object.keys(place).map(Number);
        if (chosen.length !== 1) return say('Положи на весы одну монету — ту, которую считаешь фальшивой, и нажми «Это она!».');
        if (st.cand.length === 1 && st.cand[0] === chosen[0]) { win(); return; }
        if (st.cand.length > 1 && st.cand.includes(chosen[0])) return miss(`Пока нельзя быть уверенным: подозреваемых ещё ${st.cand.length}. Если взвешивания кончились — начни сначала.`);
        miss('Эта монета точно настоящая: посмотри на результаты взвешиваний.');
      };
      $('#s-reset', area).onclick = () => { st = E.newScales(p.n); place = {}; last = null; msg.innerHTML = ''; draw(); };
    };
    draw();
  }

  function riverUI() {
    let st = { left: [...p.items], right: [], bit: 'L' }, boat = [], trips = 0;
    const ic = x => `<span class="r-it">${p.icons[x]}<small>${esc(p.names[x])}</small></span>`;
    const draw = () => {
      const here = st.bit === 'L' ? 'left' : 'right';
      const bank = side => `<div class="bank ${side}">${st[side].filter(x => !boat.includes(x)).map(x => `<button class="r-btn" data-x="${x}" ${here === side ? '' : 'disabled'}>${ic(x)}</button>`).join('')}</div>`;
      area.innerHTML = `<div class="river">${bank('left')}<div class="water"><div class="boat ${st.bit === 'R' ? 'r' : ''}">${bit('happy', 40)}${boat.map(x => `<button class="r-btn in" data-x="${x}">${ic(x)}</button>`).join('')}</div></div>${bank('right')}</div>
        <div class="row gap wrap center-row"><button class="btn small" id="r-go">⛵ Плыть ${st.bit === 'L' ? 'направо' : 'налево'}</button><button class="btn small ghost" id="r-reset">Сначала</button></div>
        <p class="small muted center">Нажми на пассажира, чтобы посадить его в лодку. Рейсов: ${trips}.</p>`;
      $$('.r-btn', area).forEach(b => b.onclick = () => {
        const x = b.dataset.x;
        if (boat.includes(x)) boat = boat.filter(y => y !== x); else if (boat.length < p.boat) boat.push(x); else return say('В лодке больше нет места.', 'bad');
        sfx('tap'); draw();
      });
      $('#r-go', area).onclick = () => {
        const r = E.riverStep(p, st, boat);
        if (!r.ok) { boat = []; if (r.state) { miss(`Ой! ${esc(r.why)} Начнём сначала.`); st = { left: [...p.items], right: [], bit: 'L' }; trips = 0; } else miss(r.why); return draw(); }
        st = r.state; boat = []; trips++; sfx('tap'); msg.innerHTML = '';
        draw();
        if (r.win) win();
      };
      $('#r-reset', area).onclick = () => { st = { left: [...p.items], right: [], bit: 'L' }; boat = []; trips = 0; msg.innerHTML = ''; draw(); };
    };
    draw();
  }

  function nimUI() {
    let n = p.n, myTurn = true, busy = false;
    const draw = () => {
      area.innerHTML = `<div class="nim">${Array.from({ length: n }, () => '<i>🔋</i>').join('')}</div>
        <p class="center"><b>Осталось ${n}.</b> ${myTurn ? 'Твой ход.' : 'Ходит компьютер…'}</p>
        <div class="row gap wrap center-row">${Array.from({ length: p.max }, (_, k) => k + 1).map(k => `<button class="btn" data-take="${k}" ${!myTurn || k > n || busy ? 'disabled' : ''}>Взять ${k}</button>`).join('')}
        <button class="btn ghost small" id="n-reset">Сначала</button></div>`;
      $$('[data-take]', area).forEach(b => b.onclick = () => take(Number(b.dataset.take)));
      $('#n-reset', area).onclick = () => { n = p.n; myTurn = true; busy = false; msg.innerHTML = ''; draw(); };
    };
    const take = k => {
      if (!myTurn || busy || solved) return;
      n -= k; sfx('tap');
      if (n === 0) { draw(); return win(); }
      myTurn = false; busy = true; draw();
      timers.push(setTimeout(() => {
        if (!area.isConnected) return;
        const t = E.nimBot(n, p.max);
        n -= t; busy = false; say(`Компьютер взял ${t}.`);
        if (n === 0) { draw(); miss('Компьютер забрал последнюю. Попробуй ещё раз — подумай, сколько оставлять ему.'); n = p.n; myTurn = true; timers.push(setTimeout(draw, 900)); return; }
        myTurn = true; draw();
      }, 650));
    };
    draw();
  }
  return stop;
}
