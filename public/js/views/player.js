// Экран урока: одно упражнение за другим, проверка, обратная связь от Бита, итоги.
// Ошибочные упражнения с командами возвращаются в конец урока (один раз), как в языковых приложениях.
import { esc, md, icon, $, $$, resultTable, plural, confetti, modal } from '../ui.js';
import { artFor, artTitle } from '../art/index.js';
import { schemeHtml } from '../energy/schemes.js';
import { bit, say, glitch } from '../mascot.js';
import * as fx from '../fx.js';
import { isCorrect, normalize, exerciseItems, shuffle, itemKind } from '../lesson.js';
import { checkWords } from '../answers.js';
import { openDb, runSql, checkQuery } from '../pg.js';
import { DEMO_TABLES } from '../data/pg-demo.js';
import { store } from '../store.js';
import * as G from '../game.js';
import { sfx, muteBtn } from '../sfx.js';

const TITLES = {
  learn: 'Новая команда', choose: 'Выбери команду', meaning: 'Что делает эта команда?', build: 'Собери команду',
  type: 'Напиши команду', match: 'Соедини пары', query: 'Запрос к настоящей базе', output: 'Что вернёт запрос?',
  bug: 'Найди баг', order: 'Расставь по порядку', choice: 'Вопрос на понимание'
};
// Для понятий, фраз и ответов — свои слова вместо «команды»
const KIND_TITLES = {
  term: { learn: 'Новое слово', choose: 'Выбери слово', meaning: 'Что это такое?', build: 'Собери слово', type: 'Напиши слово' },
  phrase: { learn: 'Новая фраза', choose: 'Выбери фразу', meaning: 'Для чего эта фраза?', build: 'Собери фразу', type: 'Напиши фразу' },
  answer: { learn: 'Запомни', choose: 'Выбери ответ', meaning: 'Выбери ответ', build: 'Собери ответ', type: 'Напиши ответ' }
};
const PLACEHOLDER = { code: 'Пиши команду здесь', term: 'Пиши слово здесь', phrase: 'Пиши фразу здесь', answer: 'Пиши ответ здесь' };
const exTitle = ex => (ex.item && KIND_TITLES[itemKind(ex.item)]?.[ex.type]) || TITLES[ex.type];

// opts: { title, steps, kind: 'lesson'|'boss'|'review', nodeId, ci, sql, onDone(result), onExit(), onRetry(),
//         intro: { title, text } — сюжетная заставка перед уроком,
//         boss: { name, taunt, win, color } — битва с глюком: у глюка здоровье по числу заданий, у игрока щиты }
export function renderPlayer(root, opts) {
  const S = store.state;
  const queue = opts.steps.map(s => ({ ...s }));
  let pos = 0, total = queue.length;
  const res = { kind: opts.kind, mistakes: 0, answers: 0, correct: 0, queries: 0, combo: 0, bestCombo: 0, bonus: 0 };
  const boss = opts.boss ? { ...opts.boss, hp: queue.length, max: queue.length, shields: G.SHIELDS } : null;
  const startedAt = Date.now();
  let cur = null; // { ex, answer, ready, check }
  let phase = 'answer';

  root.innerHTML = `<div class="player${boss ? ' boss-mode' : ''}"${boss ? ` style="--foe:${esc(boss.color || '#d6457a')}"` : ''}>
    <div class="pl-top">
      <button class="icon-btn" id="pl-exit" aria-label="Выйти из урока">${icon('x')}</button>
      <div class="pl-bar"><i id="pl-progress"></i></div>
      <div class="pl-combo" id="pl-combo" hidden>${icon('flame')}<b>0</b><small></small></div>${opts.cheat ? `<button class="icon-btn pl-cheat" id="pl-cheat" aria-label="Шпаргалка раздела" title="Шпаргалка">${icon('scroll')}</button>` : ''}${muteBtn()}
    </div>
    ${boss ? `<div class="boss-strip" id="boss-strip">
      <div class="bs-info"><span class="shields" id="bs-shields"></span>
        <div class="bs-hp"><div class="bs-name">${esc(boss.name)}</div><div class="hp"><i id="bs-ghost"></i><i id="bs-hp"></i></div></div><div class="hp-n" id="bs-hpn"></div></div>
      <div class="bs-lane" id="bs-lane" style="--adv:0">
        <div class="bs-me">${bit('calm', 52)}</div>
        <div class="bs-foe" id="bs-foe">${glitch('idle', 64, boss.color)}</div>
      </div></div>` : ''}
    <div class="pl-body" id="pl-body"></div>
    <div class="pl-foot" id="pl-foot"></div>
  </div>`;
  const body = $('#pl-body', root), foot = $('#pl-foot', root);
  if (opts.cheat) $('#pl-cheat', root).onclick = () => modal(opts.cheat, { cls: 'wide' });

  $('#pl-exit', root).onclick = () => {
    if (pos === 0 || confirmExit()) opts.onExit?.();
  };
  function confirmExit() {
    const box = $('#pl-confirm', root);
    if (box) return true;
    foot.insertAdjacentHTML('afterbegin', `<div id="pl-confirm" class="pl-confirm">Прогресс урока пропадёт. Нажми ✕ ещё раз, чтобы выйти.</div>`);
    setTimeout(() => $('#pl-confirm', root)?.remove(), 3000);
    return false;
  }

  const onKey = e => {
    if (!root.isConnected) return document.removeEventListener('keydown', onKey);
    if (e.key === 'Enter' && !e.shiftKey && !(e.target.tagName === 'TEXTAREA' && phase === 'answer' && cur?.ex.type === 'query')) {
      const btn = $('#pl-go', root);
      if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
      return;
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { const btn = $('#pl-go', root); if (btn && !btn.disabled) btn.click(); return; }
    if (phase === 'answer' && /^[1-9]$/.test(e.key) && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'INPUT') {
      const opt = $$('.opt', body)[Number(e.key) - 1];
      opt?.click();
    }
  };
  document.addEventListener('keydown', onKey);

  function progress() {
    $('#pl-progress', root).style.width = `${Math.round((boss ? (boss.max - boss.hp) / boss.max : pos / total) * 100)}%`;
    const c = $('#pl-combo', root);
    const tier = G.comboTier(res.combo);
    const was = c.className;
    c.hidden = !tier;
    c.querySelector('b').textContent = res.combo;
    c.querySelector('small').textContent = tier && tier.mult > 1 ? `×${tier.mult}` : '';
    c.className = 'pl-combo' + (tier ? ' t' + tier.mult : '');
    if (tier && c.className !== was) { fx.ring(c, tier.mult >= 3 ? '#e03131' : '#ff922b', 90); fx.burst(c, { n: 10, colors: ['#ff922b', '#ffc94a', '#e03131'], spread: 50, size: 6 }); }
    if (boss) {
      const w = `${Math.round((boss.hp / boss.max) * 100)}%`;
      $('#bs-hp', root).style.width = w; $('#bs-ghost', root).style.width = w;
      $('#bs-hpn', root).textContent = `${boss.hp} / ${boss.max}`;
      $('#bs-foe', root).classList.toggle('rage', boss.hp > 0 && boss.hp <= Math.max(1, Math.floor(boss.max / 3)));
      $('.bs-me', root).classList.toggle('charged', res.combo >= 3);
      $('#bs-shields', root).innerHTML = Array.from({ length: G.SHIELDS }, (_, i) => `<i class="${i < boss.shields ? 'on' : ''}">${icon('shield')}</i>`).join('');
    }
  }
  function floatText(text, cls = '') {
    const f = document.createElement('div');
    f.className = 'float-xp ' + cls; f.textContent = text;
    $('.pl-top', root).append(f);
    setTimeout(() => f.remove(), 1100);
  }
  let adv = 0;
  function advance(to, mode) {
    if (!boss) return;
    const lane = $('#bs-lane', root);
    adv = Math.max(0, Math.min(0.9, to));
    lane.dataset.mode = mode; // creep — медленно крадётся, knock — отлетает, lunge — рывок вперёд
    lane.style.setProperty('--adv', adv.toFixed(3));
    lane.classList.toggle('danger', adv >= 0.6);
  }
  function foe(mood) {
    if (!boss) return;
    const el = $('#bs-foe', root);
    el.innerHTML = glitch(mood, 64, boss.color);
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  }

  function next() {
    progress();
    if (boss && boss.shields <= 0) return defeat();
    if (pos >= queue.length) return finish();
    phase = 'answer';
    if (boss) setTimeout(() => advance(adv + 0.3, 'creep'), 60);
    const ex = queue[pos];
    cur = { ex, answer: null };
    body.innerHTML = `<div class="pl-ex pl-${ex.type}">
      <div class="pl-head">${bit(ex.type === 'learn' ? 'wow' : ex.type === 'query' ? 'think' : 'calm', 76)}
        <div class="bubble"><div class="pl-kind">${ex.retry ? 'Работа над ошибками · ' : ''}${ex.type === 'output' && opts.sql === false ? 'Что это значит?' : exTitle(ex)}</div><div class="pl-q">${prompt(ex)}</div></div></div>
      ${picFor(ex)}<div class="pl-area" id="pl-area"></div></div>`;
    RENDER[ex.type](ex, $('#pl-area', body));
    footer();
  }

  // Иллюстрация к карточке (тропа «Астрономия»): в уроке-знакомстве с подписью, в заданиях без неё
  function picFor(ex) {
    // схема тропы ТЭС: в заданиях без подсветки и без подписи, чтобы не подсказывать ответ
    if (ex.special && ex.scheme) return schemeHtml(ex.scheme.split(':')[0], { hide: ex.a || '' });
    if (ex.item?.scheme && ['choose', 'type', 'build', 'meaning'].includes(ex.type)) return schemeHtml(ex.item.scheme.split(':')[0], { hide: ex.item.a });
    const pic = ex.item?.pic;
    if (!pic || !['learn', 'choose', 'type', 'build', 'meaning'].includes(ex.type)) return '';
    return `<div class="pl-pic">${artFor(pic)}${ex.type === 'learn' ? `<span>${esc(artTitle(pic))}</span>` : ''}</div>`;
  }
  function prompt(ex) {
    switch (ex.type) {
      case 'learn': return esc(ex.item.q);
      case 'choose': case 'build': return esc(ex.item.q);
      case 'type': { const n = itemKind(ex.item) === 'code' ? 0 : ex.item.a.trim().split(/\s+/).length; return esc(ex.item.q) + (n ? ` <span class="pl-hint">(${n} ${plural(n, 'слово', 'слова', 'слов')})</span>` : ''); }
      case 'meaning': {
        const k = itemKind(ex.item);
        if (k === 'term') return `Что такое «${esc(ex.item.a)}»?`;
        if (k === 'phrase') return `Зачем писать ИИ такую фразу: «${esc(ex.item.a)}»`;
        return 'Выбери, что делает команда ниже.';
      }
      case 'match': return ex.items.every(i => itemKind(i) === 'code') ? 'Нажми на команду, а потом на то, что она делает.' : ex.items.every(i => itemKind(i) !== 'code') ? 'Нажми на слово, а потом на его объяснение.' : 'Нажми на карточку слева, а потом на её объяснение справа.';
      case 'query': return md(ex.task);
      case 'output': return ex.q ? md(ex.q) : opts.sql === false ? 'Посмотри на команды и выбери, что получится.' : 'Посмотри на запрос и выбери, что ответит Postgres.';
      case 'bug': return md(ex.q);
      case 'order': return md(ex.q);
      case 'choice': return md(ex.q);
    }
    return '';
  }

  function footer(state = 'answer', info = {}) {
    if (state === 'answer') {
      const learn = cur.ex.type === 'learn';
      foot.className = 'pl-foot';
      foot.innerHTML = `<div class="pl-foot-in">
        ${cur.ex.type === 'type' || cur.ex.type === 'build' ? `<button class="btn ghost" id="pl-skip">Не знаю</button>` : '<span></span>'}
        <button class="btn big" id="pl-go" ${learn || cur.ex.type === 'match' ? '' : 'disabled'}>${learn ? 'Понятно' : 'Проверить'}</button></div>`;
      if (cur.ex.type === 'match') $('#pl-go', root).hidden = true;
      $('#pl-go', root).onclick = learn ? () => { pos++; next(); } : () => check();
      $('#pl-skip', root)?.addEventListener('click', () => check(true));
      return;
    }
    const ok = state === 'ok';
    foot.className = 'pl-foot ' + (ok ? 'is-ok' : 'is-bad');
    foot.innerHTML = `<div class="pl-foot-in">
      <div class="pl-fb">${bit(ok ? 'happy' : 'oops', 64)}<div><div class="pl-fb-t">${esc(info.line)}</div>${info.html || ''}</div></div>
      <button class="btn big ${ok ? 'good' : 'bad'}" id="pl-go">Дальше</button></div>`;
    $('#pl-go', root).onclick = () => { pos++; next(); };
    $('#pl-go', root).focus({ preventScroll: true });
  }

  const ready = v => { cur.answer = v; const b = $('#pl-go', root); if (b) b.disabled = v === null || v === '' || (Array.isArray(v) && !v.length); };

  // ---------- проверка ----------
  async function check(skip = false) {
    if (phase !== 'answer') return;
    const ex = cur.ex;
    let ok = false, extra = '';
    if (skip) ok = false;
    else if (ex.type === 'query') {
      phase = 'checking';
      $('#pl-go', root).disabled = true;
      $('#pl-go', root).textContent = 'Проверяю…';
      const r = await judgeQuery(ex, cur.answer);
      ok = r.ok; extra = r.html;
    } else ok = judge(ex, cur.answer);
    phase = 'feedback';
    res.answers++;
    let shieldBack = false;
    if (ok) {
      res.correct++; res.combo++; res.bestCombo = Math.max(res.bestCombo, res.combo); if (ex.type === 'query') res.queries++; sfx('ok');
      const b = G.comboBonus(res.combo);
      res.bonus += b;
      const spot = $('.opt.sel', body) || $('.mbtn.right', body) || $('#pl-area', body);
      fx.burst(spot, { n: 10 + Math.min(res.combo, 12), spread: 70 + Math.min(res.combo, 10) * 6 });
      fx.hop($('.pl-head .bit', body));
      if (res.combo >= 5 && res.combo % 5 === 0) fx.fly(spot, $('#pl-progress', root), '★');
      if (b) floatText(`+${b} XP`, 'bonus');
      if (boss) {
        boss.hp--;
        const fe = $('#bs-foe', root), me = $('.bs-me .bit', root), crit = res.combo >= 3, last = !boss.hp;
        fx.beam(me, fe, { color: crit ? '#ffe066' : '#7ef0d4', width: crit ? 12 : 8 });
        if (crit) setTimeout(() => fx.beam(me, fe, { color: '#7ef0d4', width: 6, duration: 260 }), 90);
        setTimeout(() => {
          foe(last ? 'down' : 'hit');
          advance(last ? 0 : adv - (crit ? 0.6 : 0.45), 'knock');
          fx.ring(fe, crit ? '#ffe066' : '#ffffff', crit ? 140 : 100);
          fx.pop(fe, crit ? 'КРИТ −1' : '−1', 'dmg');
          fx.burst(fe, { n: crit ? 22 : 14, colors: [boss.color, '#ffffff', '#ffc94a', '#7ef0d4'], spread: crit ? 80 : 55, size: 7 });
          fx.shake($('#boss-strip', root), crit ? 8 : 5, 300);
          if (last) {
            fx.pixels(fe, [boss.color || '#d6457a', '#16302c', '#ffffff', '#ffc94a'], { n: 44, spread: 160 });
            setTimeout(() => { fx.explode(fe, boss.color); fx.slam('ПОБЕДА!'); }, 160);
          } else if (crit && res.combo % 5 === 0) fx.slam(`СЕРИЯ ×${res.combo}`, 'crit');
        }, 170);
        if (res.combo % 5 === 0 && boss.shields < G.SHIELDS) { boss.shields++; shieldBack = true; floatText('+1 щит', 'shield'); }
      }
    } else {
      res.mistakes++; res.combo = 0; sfx('bad');
      fx.flash(); fx.nope($('.pl-head .bit', body)); fx.shake($('#pl-area', body), 7);
      if (boss) {
        const sh = $('#bs-shields', root);
        advance(adv + 0.2, 'lunge');
        fx.beam($('#bs-foe', root), sh, { color: '#ff2d55', width: 10, duration: 300 });
        setTimeout(() => {
          fx.pop(sh, '−1 щит', 'lost');
          fx.pixels(sh, ['#74c0fc', '#4f86f7', '#ffffff'], { n: 14, spread: 60 });
          fx.glitchScreen($('.player', root));
          if (boss.shields <= 0) fx.slam('ЩИТЫ КОНЧИЛИСЬ', 'lose');
        }, 160);
      }
      if (boss) { boss.shields--; foe('laugh'); $('#boss-strip', root).classList.add('hurt'); setTimeout(() => $('#boss-strip', root)?.classList.remove('hurt'), 500); }
    }
    for (const it of exerciseItems(ex)) G.practiced(S, it.uid, ok);
    // ошибку в команде — повторить в конце урока (один раз); в битве с глюком — любое задание, пока глюк жив
    const again = boss ? !ok : !ok && ex.item && !ex.retry;
    if (again) { queue.push({ ...ex, retry: true, options: ex.options && shuffle(ex.options), tiles: ex.tiles && shuffle(ex.tiles) }); total++; }
    lockArea(ex, ok);
    let line = ok ? (res.combo >= 5 && res.combo % 5 === 0 ? say('combo', res.combo) : say('right')) : say('wrong');
    if (boss) line = ok ? (shieldBack ? `Серия ${res.combo}! Щит восстановлен.` : boss.hp ? say('boss') : 'Глюк повержен!') : boss.shields ? say('shield') : 'Щиты кончились…';
    footer(ok ? 'ok' : 'bad', { line, html: explain(ex, ok) + extra });
    progress();
  }

  function judge(ex, a) {
    switch (ex.type) {
      case 'choose': return a === ex.item.a;
      case 'meaning': return a === ex.item.q;
      case 'build': return isCorrect(a.join(' '), ex.item, opts.ci || itemKind(ex.item) !== 'code');
      case 'type': {
        // слова и понятия: засчитываем сокращения, другой порядок, окончания и мелкие опечатки; команды — строго
        if (itemKind(ex.item) === 'code') return isCorrect(a, ex.item, opts.ci);
        const r = checkWords(a, ex.item, opts.answers || []);
        cur.note = r.note || '';
        return r.ok;
      }
      case 'output': case 'choice': return a === ex.a;
      case 'bug': return a === ex.bad;
      case 'order': return a.length === ex.parts.length && a.every((v, i) => ex.parts[v] === ex.parts[i]); // одинаковые плитки (например, две «}») взаимозаменяемы
      case 'match': return a === true;
    }
    return false;
  }

  function explain(ex, ok) {
    const it = ex.item;
    if (ex.type === 'match') return ok ? '' : '<div class="pl-ans">Пары собраны, но с ошибками. Эти карточки ещё встретятся в повторении.</div>';
    if (it) {
      const shown = ex.type === 'meaning' ? `<code class="pl-code-inline">${esc(it.a)}</code> — ${esc(it.q.toLowerCase())}` : `<code class="pl-code-inline">${esc(it.a)}</code>`;
      return `${ok && cur?.note ? `<div class="pl-ans pl-note">${esc(cur.note)}</div>` : ''}${ok && ex.type !== 'type' && ex.type !== 'build' ? '' : `<div class="pl-ans">${ok ? 'Ответ' : 'Правильно'}: ${shown}</div>`}<div class="pl-h">${esc(it.h || '')}</div>`;
    }
    if (ex.type === 'query') return '';
    if (ex.type === 'order') return `${ok ? '' : `<pre class="pl-pre">${esc(ex.parts.join('\n'))}</pre>`}<div class="pl-h">${md(ex.h || '')}</div>`;
    if (ex.type === 'bug') return `<div class="pl-h">${ok ? '' : `Баг в строке ${ex.bad + 1}. `}${md(ex.h || '')}</div>`;
    return `${ok ? '' : `<div class="pl-ans">Правильно: <b>${esc(ex.a)}</b></div>`}<div class="pl-h">${md(ex.h || '')}</div>`;
  }

  async function judgeQuery(ex, sql) {
    try {
      const db = await openDb();
      const r = await checkQuery(db, ex, sql);
      let html = '';
      if (!r.ok) {
        html = `<details class="pl-more" open><summary>Сравнить с эталоном</summary>
          <div class="cmp"><div><div class="small muted">Твой результат</div>${resultTable(r.mine, 8)}</div>
          ${r.ref ? `<div><div class="small muted">Ожидалось</div>${resultTable(r.ref, 8)}</div>` : ''}</div>
          <div class="small muted">Один из верных запросов:</div><pre class="pl-pre">${esc(ex.sol)}</pre></details>`;
      } else html = `<div class="small muted">Строк в ответе: ${r.mine.rows.length}. Postgres всё откатил — база снова как новая.</div>`;
      return { ok: r.ok, html };
    } catch {
      // Postgres не загрузился (нет сети): сверяем текст запроса с эталоном
      const ok = normalize(sql) === normalize(ex.sol);
      return { ok, html: `<div class="small muted">Postgres не загрузился, сверил текст запроса.</div>${ok ? '' : `<pre class="pl-pre">${esc(ex.sol)}</pre>`}` };
    }
  }

  function lockArea(ex, ok) {
    const area = $('#pl-area', body);
    area.classList.add('locked');
    $$('button, textarea', area).forEach(b => { if (!b.closest('.pl-run')) b.disabled = true; });
    const a = cur.answer;
    if (['choose', 'meaning', 'output', 'choice'].includes(ex.type)) {
      const right = ex.type === 'choose' ? ex.item.a : ex.type === 'meaning' ? ex.item.q : ex.a;
      $$('.opt', area).forEach(o => { if (o.dataset.v === right) o.classList.add('right'); else if (o.dataset.v === a) o.classList.add('wrong'); });
    }
    if (ex.type === 'bug') $$('.bug-line', area).forEach((o, i) => { if (i === ex.bad) o.classList.add('right'); else if (i === a) o.classList.add('wrong'); });
    if (ex.type === 'type' || ex.type === 'build' || ex.type === 'order') area.classList.add(ok ? 'is-ok' : 'is-bad');
  }

  // ---------- упражнения ----------
  const options = (area, list, mono, valueOf = v => v) => {
    area.innerHTML = `<div class="opts">${list.map((o, i) => `<button class="opt ${mono ? 'mono' : ''}" data-v="${esc(valueOf(o))}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>`;
    $$('.opt', area).forEach(b => b.onclick = () => {
      if (phase !== 'answer') return;
      $$('.opt', area).forEach(x => x.classList.toggle('sel', x === b));
      ready(b.dataset.v); sfx('tap');
    });
  };

  function tilesUI(area, tiles, label, multiline = false, map = ids => ids, mono = true) {
    // tiles: [{ id, text }]; ответ — массив id в порядке выбора
    const chosen = [];
    area.innerHTML = `<div class="tray ${multiline ? 'tray-lines' : ''}" id="tray" aria-label="${label}"></div><div class="bank" id="bank"></div>`;
    const tray = $('#tray', area), bank = $('#bank', area);
    const draw = () => {
      tray.innerHTML = chosen.length ? chosen.map(id => `<button class="tile ${mono ? 'mono' : ''}" data-id="${id}">${esc(tiles.find(t => t.id === id).text)}</button>`).join('') : '<span class="tray-ph">Нажимай на плитки внизу</span>';
      bank.innerHTML = tiles.map(t => `<button class="tile ${mono ? 'mono' : ''} ${chosen.includes(t.id) ? 'used' : ''}" data-id="${t.id}" ${chosen.includes(t.id) ? 'disabled' : ''}>${esc(t.text)}</button>`).join('');
      $$('.tile', tray).forEach(b => b.onclick = () => { if (phase !== 'answer') return; chosen.splice(chosen.indexOf(Number(b.dataset.id)), 1); draw(); sfx('tap'); });
      $$('.tile', bank).forEach(b => b.onclick = () => { if (phase !== 'answer') return; chosen.push(Number(b.dataset.id)); draw(); sfx('tap'); });
      ready(chosen.length ? map([...chosen]) : null);
    };
    draw();
    return chosen;
  }

  const RENDER = {
    learn(ex, area) {
      area.innerHTML = `<div class="learn-card${ex.item.scheme || ex.item.ex ? ' dense' : ''}">${ex.item.scheme ? schemeHtml(ex.item.scheme) : ''}${itemKind(ex.item) === 'code' ? `<pre class="code-big">${esc(ex.item.a)}</pre>` : `<div class="term-big">${esc(ex.item.a)}</div>`}<p>${esc(ex.item.h || '')}</p>${ex.item.why ? `<p class="learn-why">${esc(ex.item.why)}</p>` : ''}
        ${ex.item.alt?.length ? `<p class="small muted">Так тоже можно: ${ex.item.alt.map(a => `<code>${esc(a)}</code>`).join(', ')}</p>` : ''}
        ${ex.item.ex ? `<div class="learn-ex"><div class="le-h">Пример программы</div><pre>${esc(ex.item.ex.code)}</pre><div class="le-out"><b>Результат:</b> <span>${esc(ex.item.ex.out)}</span></div></div>` : ''}</div>`;
    },
    choose(ex, area) { options(area, ex.options, itemKind(ex.item) === 'code'); },
    meaning(ex, area) {
      // у понятий и фраз слово уже стоит в вопросе — второй раз его не показываем
      if (itemKind(ex.item) !== 'code') return options(area, ex.options, false);
      area.innerHTML = `<pre class="code-big">${esc(ex.item.a)}</pre><div id="o"></div>`; options($('#o', area), ex.options, false);
    },
    type(ex, area) {
      area.innerHTML = `<label class="sr" for="pl-in">Твой ответ</label>
        <textarea id="pl-in" class="code-in" rows="2" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="${PLACEHOLDER[itemKind(ex.item)]}"></textarea>
        <div class="small muted">${itemKind(ex.item) !== 'code' ? 'Большие и маленькие буквы и лишние пробелы не важны' : opts.ci ? 'Регистр ключевых слов и точка с запятой в конце не важны' : 'Лишние пробелы не важны, кавычки можно любые'}. Enter — проверить.</div>`;
      const inp = $('#pl-in', area);
      inp.oninput = () => ready(inp.value.trim() || null);
      setTimeout(() => inp.focus(), 30);
    },
    build(ex, area) {
      const tiles = ex.tiles.map((text, id) => ({ id, text }));
      tilesUI(area, tiles, 'Собранный ответ', false, ids => ids.map(id => tiles[id].text), itemKind(ex.item) === 'code');
    },
    order(ex, area) {
      const tiles = ex.tiles.map(t => ({ id: t.i, text: t.p }));
      tilesUI(area, tiles, 'Порядок строк', true);
    },
    match(ex, area) {
      const byId = Object.fromEntries(ex.items.map(i => [i.uid, i]));
      area.innerHTML = `<div class="match"><div class="mcol">${ex.left.map(id => `<button class="mbtn ${itemKind(byId[id]) === 'code' ? 'mono' : ''}" data-id="${id}" data-side="l">${esc(byId[id].a)}</button>`).join('')}</div>
        <div class="mcol">${ex.right.map(id => `<button class="mbtn" data-id="${id}" data-side="r">${esc(byId[id].q)}</button>`).join('')}</div></div>`;
      let sel = null, done = 0, missed = false;
      $$('.mbtn', area).forEach(b => b.onclick = () => {
        if (phase !== 'answer' || b.classList.contains('right')) return;
        if (!sel || sel.dataset.side === b.dataset.side) { $$('.mbtn.sel', area).forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); sfx('tap'); return; }
        if (sel.dataset.id === b.dataset.id) {
          sel.classList.remove('sel'); sel.classList.add('right'); b.classList.add('right'); sel.disabled = b.disabled = true; done++; sfx('tap');
          if (done === ex.items.length) { cur.answer = !missed; phase = 'answer'; check(); }
        } else {
          missed = true; const s2 = sel; s2.classList.add('wrong'); b.classList.add('wrong'); sfx('bad');
          setTimeout(() => { s2.classList.remove('wrong', 'sel'); b.classList.remove('wrong'); }, 500);
        }
        sel = null;
      });
    },
    output(ex, area) { area.innerHTML = `<pre class="code-big">${esc(ex.code)}</pre><div id="o"></div>`; options($('#o', area), ex.options, opts.sql !== false); },
    choice(ex, area) { options(area, ex.options, false); },
    bug(ex, area) {
      area.innerHTML = `<div class="bug">${ex.lines.map((l, i) => `<button class="bug-line mono" data-i="${i}"><span class="ln">${i + 1}</span><span>${esc(l)}</span></button>`).join('')}</div><div class="small muted">Нажми на строку, в которой ошибка.</div>`;
      $$('.bug-line', area).forEach(b => b.onclick = () => { if (phase !== 'answer') return; $$('.bug-line', area).forEach(x => x.classList.toggle('sel', x === b)); ready(Number(b.dataset.i)); sfx('tap'); });
    },
    query(ex, area) {
      area.innerHTML = `<div class="schema">${DEMO_TABLES.map(t => `<button class="chip" data-t="${t.name}" title="${esc(t.cols.join(', '))}"><b>${t.name}</b> <span>${t.cols.join(', ')}</span></button>`).join('')}</div>
        <label class="sr" for="pl-sql">SQL-запрос</label>
        <textarea id="pl-sql" class="code-in" rows="4" spellcheck="false" autocapitalize="off" placeholder="SELECT ..."></textarea>
        <div class="row gap pl-run"><button class="btn ghost small" id="pl-run">${icon('run')} Выполнить</button><span class="small muted" id="pl-db">Ctrl+Enter — проверить</span></div>
        <div id="pl-out"></div><p class="small muted">${esc(say('query'))}</p>`;
      const inp = $('#pl-sql', area);
      inp.oninput = () => ready(inp.value.trim() || null);
      $$('.chip', area).forEach(c => c.onclick = () => { inp.setRangeText(c.dataset.t + ' ', inp.selectionStart, inp.selectionEnd, 'end'); inp.focus(); ready(inp.value.trim() || null); });
      $('#pl-run', area).onclick = async () => {
        const out = $('#pl-out', area);
        out.innerHTML = '<div class="small muted">Выполняю…</div>';
        try { const db = await openDb(); out.innerHTML = resultTable(await runSql(db, inp.value, ex.check), 20); }
        catch { out.innerHTML = '<div class="sql-error">Postgres не загрузился. Проверь интернет и обнови страницу.</div>'; }
      };
      const st = $('#pl-db', area);
      openDb().then(() => { st.textContent = 'Postgres готов · Ctrl+Enter — проверить'; }).catch(() => { st.textContent = 'Postgres не загрузился: проверю по тексту запроса'; });
      setTimeout(() => inp.focus(), 30);
    }
  };

  // ---------- итоги ----------
  function finish() {
    document.removeEventListener('keydown', onKey);
    const out = G.finishSession(S, opts.nodeId, res);
    const extra = opts.onFinish?.(out) || ''; // например, награда за задание дня
    store.save();
    sfx('done');
    if ((out.perfect || out.level) && !boss && out.grade.letter !== 'S') confetti();
    const secs = Math.round((Date.now() - startedAt) / 1000);
    const acc = res.answers ? Math.round((res.correct / res.answers) * 100) : 100;
    const ch = G.charge(S);
    body.innerHTML = `<div class="finish">
      ${boss ? `<div class="fin-duel">${bit('wow', 130)}${glitch('down', 90, boss.color)}</div>` : bit(out.perfect ? 'wow' : 'happy', 150)}
      <div class="grade g${out.grade.letter}" title="${esc(out.grade.title)}"><b>${out.grade.letter}</b><span>${esc(out.grade.title)}</span></div>
      <h1>${boss ? `Победа! «${esc(boss.name)}» больше не страшен` : out.perfect ? 'Идеально!' : opts.kind === 'review' ? 'Повторение готово' : 'Урок пройден!'}</h1>
      <p class="lead">${esc(boss ? boss.win : out.perfect ? say('perfect') : say('done'))}</p>
      <div class="fin-stats">
        <div class="fs xp"><b data-count="${out.xp}" data-pre="+">+${out.xp}</b><span>опыта</span></div>
        <div class="fs coin"><b data-count="${out.coins}" data-pre="+">+${out.coins}</b><span>${plural(out.coins, 'монета', 'монеты', 'монет')}</span></div>
        <div class="fs acc"><b>${acc}%</b><span>точность</span></div>
        <div class="fs time"><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><span>время</span></div>
        <div class="fs streak"><b>${S.streak}</b><span>${plural(S.streak, 'день', 'дня', 'дней')} подряд</span></div>
      </div>
      <div class="battery-line">${batteryHtml(ch)}<span>${esc(ch.title)}${ch.left ? ` · до цели ${ch.left} XP` : ''}</span></div>
      ${out.bonus ? `<p class="notice">${icon('flame')} Бонус за комбо: +${out.bonus} XP (лучшая серия ${res.bestCombo})</p>` : ''}
      ${out.streak?.used ? `<p class="notice">${icon('snow')} Заморозка спасла стрик за ${out.streak.used} ${plural(out.streak.used, 'день', 'дня', 'дней')}.</p>` : ''}
      ${out.level ? `<p class="notice">${icon('star')} Новый уровень ${out.level}: ${esc(G.rankFor(out.level).title)}</p>` : ''}
      ${extra}
      ${out.badges.map(b => `<p class="notice">${icon('trophy')} Достижение: <b>${esc(b.title)}</b></p>`).join('')}
    </div>`;
    foot.className = 'pl-foot';
    foot.innerHTML = `<div class="pl-foot-in"><span></span><button class="btn big" id="pl-go">Продолжить</button></div>`;
    $('#pl-go', root).onclick = () => opts.onDone?.(out);
    $('#pl-go', root).focus();
    $('#pl-progress', root).style.width = '100%';
    fx.countUp(body);
    const g = $('.grade', body);
    setTimeout(() => { fx.ring(g, out.grade.letter === 'S' ? '#ffc94a' : '#3cc7a8', 140); if (out.grade.letter === 'S') fx.burst(g, { n: 22, star: true, colors: ['#ffc94a', '#fff3bf', '#ffffff'], spread: 120, size: 10 }); }, 380);
    if (boss || out.grade.letter === 'S') setTimeout(() => confetti(out.grade.letter === 'S' ? 110 : 70), 300);
  }

  // ---------- поражение в битве ----------
  function defeat() {
    document.removeEventListener('keydown', onKey);
    const out = G.failBoss(S, res);
    store.save();
    body.innerHTML = `<div class="finish">
      <div class="fin-duel">${bit('sad', 120)}${glitch('laugh', 100, boss.color)}</div>
      <h1>«${esc(boss.name)}» пока сильнее</h1>
      <p class="lead">Щиты кончились, но глюк потерял ${boss.max - boss.hp} из ${boss.max} жизней. Повтори теорию и возвращайся: каждая попытка учит.</p>
      <div class="fin-stats"><div class="fs xp"><b>+${out.xp}</b><span>опыта за попытку</span></div>
        <div class="fs acc"><b>${res.correct}</b><span>${plural(res.correct, 'удар', 'удара', 'ударов')}</span></div></div>
    </div>`;
    foot.className = 'pl-foot is-bad';
    foot.innerHTML = `<div class="pl-foot-in"><button class="btn ghost" id="pl-out">К тропе</button><button class="btn big" id="pl-go">Реванш!</button></div>`;
    $('#pl-out', root).onclick = () => opts.onExit?.();
    $('#pl-go', root).onclick = () => (opts.onRetry || opts.onExit)?.();
    $('#pl-go', root).focus();
  }

  // ---------- заставка: миссия раздела или вызов глюка ----------
  function intro() {
    const it = boss ? { title: `Битва: ${boss.name}`, text: boss.taunt, sub: `У глюка ${boss.max} ${plural(boss.max, 'жизнь', 'жизни', 'жизней')}: каждый верный ответ — удар. У тебя ${G.SHIELDS} щита, ошибка стоит щита. 5 верных подряд возвращают щит.` } : opts.intro;
    body.innerHTML = `<div class="intro ${boss ? 'is-boss' : ''}">
      ${boss ? `<div class="fin-duel">${bit('think', 120)}<div class="vs">VS</div>${glitch('laugh', 120, boss.color)}</div>` : bit('wow', 140)}
      <div class="unit-n">${boss ? 'Проверка раздела' : esc(opts.title)}</div>
      <h1>${esc(it.title)}</h1>
      <p class="intro-say">${boss ? '«' + esc(it.text) + '»' : md(it.text)}</p>
      ${it.theory?.length ? `<div class="intro-theory"><b>Что нужно знать</b>${it.anim || ''}${it.theory.map(t => `<p>${md(t)}</p>`).join('')}</div>` : ''}
      ${it.sub ? `<p class="small muted">${esc(it.sub)}</p>` : ''}
    </div>`;
    foot.className = 'pl-foot';
    foot.innerHTML = `<div class="pl-foot-in"><span></span><button class="btn big" id="pl-go">${boss ? 'В бой!' : 'Принять миссию'}</button></div>`;
    $('#pl-go', root).onclick = () => { sfx('tap'); next(); };
    $('#pl-go', root).focus({ preventScroll: true });
  }

  if (boss || opts.intro) { progress(); intro(); } else next();
  return () => document.removeEventListener('keydown', onKey);
}

export function batteryHtml(ch) {
  return `<span class="battery ${ch.state}" role="img" aria-label="Заряд ${ch.pct}%">${Array.from({ length: G.CELLS }, (_, i) => `<i class="${i < ch.cells ? 'on' : ''}"></i>`).join('')}</span>`;
}
