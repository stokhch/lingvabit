// Рейтинг занимающихся. Показываются только ник из готовых слов, Бит в скине ученика и очки опыта.
// Ник выбирается из списков (без свободного текста), можно скрыть себя из рейтинга.
import { esc, $, $$, icon } from '../ui.js';
import { bit } from '../mascot.js';
import { store } from '../store.js';
import { account } from '../account.js';
import { ADJ, ANIMALS, validNick, autoNick, nickText } from '../data/nicks.js';
import { sfx } from '../sfx.js';

const MEDAL = ['🥇', '🥈', '🥉'];

export function renderRating(view) {
  let by = 'week', data = null, err = '';
  const S = () => store.state;
  const myNick = () => validNick(S().rankNick) ? S().rankNick : autoNick(account.user?.id || 'me');

  function rowHtml(r) {
    return `<li class="rt-row ${r.me ? 'me' : ''} ${r.rank <= 3 ? 'top' : ''}">
      <span class="rt-rank">${MEDAL[r.rank - 1] || r.rank}</span>
      <span class="rt-ava">${bit(r.rank === 1 ? 'happy' : 'calm', 40, '', r.skin)}</span>
      <span class="rt-nick">${esc(r.nick)}${r.lingva ? ' <small class="rt-lv" title="Учится и в Лингве">Лингва</small>' : ''}${r.me ? ' <small>это ты</small>' : ''}</span>
      <span class="rt-xp"><b>${by === 'week' ? r.week : r.xp}</b> XP${r.streak >= 3 ? ` <small>${icon('flame')}${r.streak}</small>` : ''}</span></li>`;
  }

  function settingsHtml() {
    const n = myNick();
    return `<div class="card rt-me">
      <div class="row gap">${bit('happy', 56)}<div><b>Твой ник в рейтинге: ${esc(nickText(n))}</b>
        <div class="small muted">В рейтинге видно только ник, Бита в твоём скине и очки. Почту и имя из регистрации не видит никто.</div></div></div>
      <div class="rt-pick">
        <select id="rt-a" aria-label="Первое слово ника">${ADJ.map((a, i) => `<option value="${i}" ${i === n[0] ? 'selected' : ''}>${a}</option>`).join('')}</select>
        <select id="rt-b" aria-label="Второе слово ника">${ANIMALS.map((a, i) => `<option value="${i}" ${i === n[1] ? 'selected' : ''}>${a}</option>`).join('')}</select>
        <button class="btn small ghost" id="rt-dice" aria-label="Случайный ник">🎲</button>
      </div>
      <label class="ll-check"><input type="checkbox" id="rt-hide" ${S().hideRank ? 'checked' : ''}> Не показывать меня в рейтинге</label>
    </div>`;
  }

  function draw() {
    const accounts = account.config?.accounts, logged = !!account.token;
    let body;
    if (!accounts) body = `<div class="card"><p>Рейтинг собирает очки всех учеников, поэтому он работает на сайте Лингвабита с регистрацией. В этой демо-версии прогресс хранится только в твоём браузере.</p><p>У тебя сейчас <b>${S().xp || 0} XP</b>.</p></div>`;
    else if (!logged) body = `<div class="card"><p>Чтобы попасть в рейтинг, войди или зарегистрируйся в <a href="#profile">профиле</a>. Посмотреть таблицу можно и так.</p></div>${listHtml()}`;
    else body = settingsHtml() + listHtml();
    view.innerHTML = `<section class="band rating">
      <div class="row gap">${bit('wow', 72)}<div><h1>Рейтинг</h1><p class="lead">Кто больше всех занимался. Очки опыта дают уроки, битвы с глюками, повторение и задания дня.</p></div></div>
      ${body}
    </section>`;
    bind();
  }

  function listHtml() {
    const tabs = `<div class="aid-tabs"><button class="btn ${by === 'week' ? '' : 'ghost'}" data-by="week">За неделю</button><button class="btn ${by === 'all' ? '' : 'ghost'}" data-by="all">За всё время</button></div>`;
    if (err) return tabs + `<p class="muted">${esc(err)}</p>`;
    if (!data) return tabs + '<p class="muted">Загружаю…</p>';
    if (!data.top.length) return tabs + '<p class="muted">Пока никого нет. Пройди урок — и окажешься первым в списке!</p>';
    const meOut = data.me && data.me.rank > data.top.length ? `<li class="rt-gap">…</li>${rowHtml(data.me)}` : '';
    return tabs + `<ol class="rt-list">${data.top.map(rowHtml).join('')}${meOut}</ol><p class="small muted">Всего в рейтинге: ${data.total}.</p>`;
  }

  async function load() {
    err = '';
    try { data = await account.api('GET', `/api/leaderboard?by=${by}`); }
    catch (e) { err = 'Не удалось загрузить рейтинг. Попробуй позже.'; data = null; }
    if (view.isConnected) draw();
  }

  function bind() {
    $$('[data-by]', view).forEach(b => b.onclick = () => { by = b.dataset.by; data = null; sfx('tap'); draw(); load(); });
    const a = $('#rt-a', view), b = $('#rt-b', view);
    const saveNick = n => { S().rankNick = n; store.save(); sfx('ok'); draw(); setTimeout(load, 2500); };
    if (a) a.onchange = b.onchange = () => saveNick([+a.value, +b.value]);
    const dice = $('#rt-dice', view); if (dice) dice.onclick = () => saveNick([Math.floor(Math.random() * ADJ.length), Math.floor(Math.random() * ANIMALS.length)]);
    const hide = $('#rt-hide', view); if (hide) hide.onchange = () => { S().hideRank = hide.checked; store.save(); setTimeout(load, 2500); };
  }

  draw();
  account.loadConfig().then(() => { draw(); if (account.config.accounts) load(); });
}
