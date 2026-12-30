// Песочница тропы «Финансовая грамотность»: игра «Накопи на мечту».
import { esc, $, $$, toast } from '../ui.js';
import { bit } from '../mascot.js';
import { sfx } from '../sfx.js';
import { store } from '../store.js';
import * as G from '../game.js';
import * as fx from '../fx.js';
import * as M from '../money/game.js';

const rub = n => `${Math.round(n).toLocaleString('ru-RU')} ₽`;
const moodFace = m => m >= 8 ? '😄' : m >= 5 ? '🙂' : m >= 3 ? '😐' : '😟';
const KIND = { want: 'Хочется', need: 'Обязательно', earn: 'Можно заработать', gift: 'Неожиданно' };

function chart(h, price) {
  const w = 300, ht = 80, max = Math.max(price, ...h), y = v => (ht - v / max * ht).toFixed(1);
  const pts = h.map((v, i) => `${((i / Math.max(1, h.length - 1)) * w).toFixed(1)},${y(v)}`).join(' ');
  return `<svg class="mg-chart" viewBox="-4 -6 ${w + 8} ${ht + 12}" role="img" aria-label="Как росли накопления"><line x1="0" x2="${w}" y1="${y(price)}" y2="${y(price)}" stroke="#2b8a3e" stroke-dasharray="5 4"/><polyline points="${pts}" fill="none" stroke="#f08c00" stroke-width="3" stroke-linejoin="round"/></svg>`;
}

export function renderMoneyGame(view) {
  let g = null;
  const pick = { dream: 'lego', mode: 'piggy' };
  const draw = () => (g ? play() : start());

  function start() {
    view.innerHTML = `<section class="band moneygame">
      <div class="row gap">${bit('happy', 72)}<div><h1>Накопи на мечту</h1>
        <p class="lead">Каждую неделю у тебя ${rub(M.ALLOWANCE)} карманных денег. Случаются события: друзья зовут в кино, можно подработать, что-то ломается. Реши, что тратить и сколько откладывать: мечта покупается из накоплений, а не из кошелька. Успеешь накопить за ${M.MAX_WEEKS} недель?</p></div></div>
      <h2>1. Выбери мечту</h2>
      <div class="mg-dreams">${M.DREAMS.map(d => `<button class="card mg-dream ${pick.dream === d.id ? 'on' : ''}" data-dream="${d.id}"><span class="mg-emo">${d.emoji}</span><b>${esc(d.name)}</b><span>${rub(d.price)}</span><small>не меньше ${Math.ceil(d.price / M.ALLOWANCE)} недель</small></button>`).join('')}</div>
      <h2>2. Где хранить накопления</h2>
      <div class="mg-dreams">
        <button class="card mg-dream ${pick.mode === 'piggy' ? 'on' : ''}" data-mode="piggy"><span class="mg-emo">🐷</span><b>Копилка</b><small>Деньги лежат как есть. Просто и надёжно.</small></button>
        <button class="card mg-dream ${pick.mode === 'deposit' ? 'on' : ''}" data-mode="deposit"><span class="mg-emo">🏦</span><b>Вклад в банке</b><small>Каждые 4 недели банк добавляет 1% к сумме — проценты на проценты.</small></button>
      </div>
      <button class="btn big" id="mg-go">Начать</button>
    </section>`;
    $$('[data-dream]', view).forEach(b => b.onclick = () => { pick.dream = b.dataset.dream; sfx('tap'); start(); });
    $$('[data-mode]', view).forEach(b => b.onclick = () => { pick.mode = b.dataset.mode; sfx('tap'); start(); });
    $('#mg-go', view).onclick = () => { g = M.newGame(pick.dream, pick.mode, (Date.now() % 1e9) + 1); sfx('ok'); draw(); };
  }

  function eventCard(e) {
    return `<div class="card mg-event"><div class="unit-n">${KIND[e.kind]}</div><h2>${esc(e.t)}</h2>
      <div class="mg-opts">${e.opts.map((o, i) => `<button class="btn ${o.cost > 0 ? 'ghost' : ''}" data-opt="${i}" ${M.canChoose(g, i) ? '' : 'disabled'}>${esc(o.t)}</button>`).join('')}</div>
      ${e.opts.some((_, i) => !M.canChoose(g, i)) ? '<p class="small muted">Не хватает денег в кошельке.</p>' : ''}</div>`;
  }
  function saveCard(last) {
    const scam = last?.ev === 'scam' && last.cost > 0;
    return `<div class="card mg-event">${last?.cost < 0 ? `<p>+${rub(-last.cost)} в кошелёк!</p>` : last?.cost > 0 ? `<p>Потрачено ${rub(last.cost)}.</p>` : '<p>Деньги целы.</p>'}
      ${scam ? `<div class="sf-tip">${bit('oops', 40)}<span>Через неделю «организаторы» пропали вместе с деньгами. Огромный доход быстро — признак финансовой пирамиды.</span></div>` : ''}
      <h2>Сколько отложить из ${rub(g.wallet)}?</h2>
      <div class="mg-opts"><button class="btn ghost" data-share="0">Ничего</button><button class="btn ghost" data-share="0.5">Половину (${rub(Math.floor(g.wallet / 2))})</button><button class="btn" data-share="1">Всё (${rub(g.wallet)})</button></div>
      <p class="small muted">Если откладывать по ${rub(M.ALLOWANCE)} в неделю, до мечты ещё примерно ${M.weeksLeft(g, M.ALLOWANCE)} нед.</p></div>`;
  }
  function endCard(d) {
    return `<div class="card mg-end">${bit(g.over === 'win' ? 'happy' : 'sad', 90)}<h2>${g.over === 'win' ? `Ура! Мечта сбылась: ${esc(d.name.toLowerCase())}!` : 'Время вышло'}</h2>
      <p>${esc(M.verdict(g))}</p>
      <p class="small">Недель: <b>${g.week}</b>. ${g.mode === 'deposit' ? `Банк доплатил процентами ${rub(g.interest)}. ` : ''}${g.scams ? `На пирамиду потрачено ${rub(500 * g.scams)}, эти деньги не вернулись.` : 'Пирамида тебя не обманула!'}</p>
      ${chart(g.history, d.price)}
      <button class="btn" id="mg-again">Сыграть ещё</button></div>`;
  }

  function play() {
    const d = M.dream(g.dream), saved = M.savedTotal(g), pct = Math.min(100, Math.round(saved / d.price * 100));
    view.innerHTML = `<section class="band moneygame">
      <div class="mg-top card">
        <div class="mg-goal"><span class="mg-emo">${d.emoji}</span><div><b>${esc(d.name)}</b><div class="small muted">Неделя ${g.week} из ${M.MAX_WEEKS}</div></div><span class="mg-mood" title="Настроение">${moodFace(g.mood)}</span></div>
        <div class="mg-bar"><i style="width:${pct}%"></i></div>
        <div class="mg-nums"><span>Накоплено <b>${rub(saved)}</b> из ${rub(d.price)}</span><span>${g.mode === 'deposit' ? `🏦 проценты: +${rub(g.interest)}` : '🐷 копилка'}</span></div>
        <div class="mg-nums"><span>👛 В кошельке: <b>${rub(g.wallet)}</b></span></div>
      </div>
      ${g.over ? endCard(d) : !g.chose ? eventCard(M.currentEvent(g)) : saveCard(g.log[g.log.length - 1])}
      ${g.over ? '' : '<button class="chip" id="mg-quit">Начать заново</button>'}
    </section>`;
    $$('[data-opt]', view).forEach(b => b.onclick = () => { const r = M.choose(g, +b.dataset.opt); sfx(r.scam ? 'bad' : 'tap'); draw(); });
    $$('[data-share]', view).forEach(b => b.onclick = () => {
      M.endWeek(g, +b.dataset.share);
      if (g.over === 'win') {
        sfx('done');
        const S = store.state; S.stats.moneyWins = (S.stats.moneyWins || 0) + 1;
        if (S.stats.moneyWins === 1) { G.addCoins(S, 10); toast('Первая накопленная мечта: +10 монет!'); }
        store.save();
        draw();
        fx.burst($('.mg-end', view), { n: 30, spread: 120 });
        return;
      }
      sfx('ok'); draw();
    });
    $('#mg-again', view)?.addEventListener('click', () => { g = null; draw(); });
    $('#mg-quit', view)?.addEventListener('click', () => { g = null; draw(); });
  }
  draw();
}
