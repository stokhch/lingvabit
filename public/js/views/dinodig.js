// Песочница тропы «Динозавры»: «Раскопки» (расчисти песок и угадай скелет) и «Кто больше» (сравнение размеров).
import { esc, $, $$, toast } from '../ui.js';
import { bit } from '../mascot.js';
import { sfx } from '../sfx.js';
import { store } from '../store.js';
import * as G from '../game.js';
import * as fx from '../fx.js';
import { artFor } from '../art/index.js';
import * as D from '../dino/dig.js';

const BONE = `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-35 20 20)" fill="#fff8ec" stroke="#3b2a1a" stroke-width="2.5"><circle cx="8" cy="16" r="5"/><circle cx="8" cy="24" r="5"/><circle cx="32" cy="16" r="5"/><circle cx="32" cy="24" r="5"/><rect x="8" y="16" width="24" height="8"/><rect x="7" y="17.5" width="26" height="5" stroke="none"/></g></svg>`;

function sizesHtml() {
  const max = Math.max(...D.SIZES.map(s => s.m));
  return `<div class="dd-sizes">${D.SIZES.map(s => `<div class="dd-size ${s.emoji ? 'ref' : ''}">
    <span class="dd-sname">${s.emoji ? `<span class="dd-emo">${s.emoji}</span>` : `<span class="dd-mini">${artFor(s.id)}</span>`}${esc(s.name)}</span>
    <span class="dd-bar"><i style="width:${(s.m / max * 100).toFixed(1)}%"></i><b>${String(s.m).replace('.', ',')} м</b></span>
    <small>${esc(s.note)}</small></div>`).join('')}</div>`;
}

export function renderDinoDig(view) {
  let st = D.newDig();
  let opts = D.options(st);
  let msg = 'Нажимай на песок, чтобы расчистить клетку. Кисточек меньше, чем клеток: копай рядом с найденными костями.';

  function draw() {
    const site = D.siteOf(st);
    const done = !!st.guessed;
    const ok = done && st.guessed === st.site;
    const cells = Array.from({ length: D.COLS * D.ROWS }, (_, i) => {
      const open = st.open.includes(i) || done;
      const bone = D.isBone(st, i);
      const cls = !open ? 'sand' : bone ? (st.open.includes(i) ? 'bone' : 'bone ghost') : 'dug';
      return `<button class="dd-cell ${cls}" data-i="${i}" aria-label="${open ? (bone ? 'кость' : 'пусто') : 'песок'}" ${open ? 'disabled' : ''}>${open && bone ? BONE : ''}</button>`;
    }).join('');
    view.innerHTML = `<section class="band dinodig">
      <div class="row gap">${bit(ok ? 'happy' : 'think', 72)}<div><h1>Раскопки</h1>
        <p class="lead">Под песком спрятан скелет динозавра. Расчищай клетки кисточкой, ищи особые кости и угадай, чей он. Угадаешь по немногим костям — получишь больше звёзд.</p></div></div>
      <div class="dd-wrap">
        <div>
          <div class="dd-stats"><span>🖌️ Кисточек: <b>${st.brushes}</b></span><span>🦴 Костей: <b>${D.bonesFound(st)}</b> из ${D.bonesTotal(st)}</span></div>
          <div class="dd-grid" style="grid-template-columns:repeat(${D.COLS},1fr)">${cells}</div>
          <p class="dd-msg" aria-live="polite">${esc(msg)}</p>
        </div>
        <div class="card dd-side">
          <h2>Находки</h2>
          ${st.found.length ? `<ul class="dd-found">${st.found.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '<p class="muted">Пока только песок. Особые кости подскажут, кто это.</p>'}
          ${done ? `<div class="dd-result">${artFor(site.pic, 'dd-pic')}<h3>${ok ? `Верно! Это ${esc(site.name.toLowerCase())}` : `Это был ${esc(site.name.toLowerCase())}`}</h3>
            ${ok ? `<p class="dd-stars">${'★'.repeat(D.stars(st))}${'☆'.repeat(3 - D.stars(st))}</p>` : '<p>Ничего, палеонтологи тоже ошибаются и спорят годами.</p>'}
            <button class="btn" id="dd-again">Новые раскопки</button></div>`
          : `<h2>Чей скелет?</h2><div class="dd-opts">${opts.map(o => `<button class="btn ghost" data-g="${o.id}">${esc(o.name)}</button>`).join('')}</div>`}
        </div>
      </div>
      <h2>Кто больше?</h2>
      <p class="muted">Длина от носа до кончика хвоста, по оценкам учёных. Для сравнения — ты и школьный автобус.</p>
      ${sizesHtml()}
    </section>`;

    $$('.dd-cell.sand', view).forEach(b => b.onclick = () => {
      const r = D.brush(st, +b.dataset.i);
      if (!r) return;
      if (r.clue) { msg = `Особая находка: ${r.clue}`; sfx('ok'); }
      else if (r.hit) { msg = 'Кость! Попробуй рядом.'; sfx('tap'); }
      else { msg = st.brushes ? 'Только песок.' : 'Кисточки кончились. Пора решать, чей это скелет!'; sfx('tap'); }
      draw();
    });
    $$('[data-g]', view).forEach(b => b.onclick = () => {
      const right = D.guess(st, b.dataset.g);
      msg = right ? 'Отличная работа, палеонтолог!' : 'Это другой скелет. Посмотри, какие кости были под песком.';
      if (right) {
        sfx('done');
        const S = store.state; S.stats.digWins = (S.stats.digWins || 0) + 1;
        if (S.stats.digWins === 1) { G.addCoins(S, 10); toast('Первый угаданный скелет: +10 монет!'); }
        store.save();
      } else sfx('bad');
      draw();
      if (right) fx.burst($('.dd-result', view), { n: 24, spread: 100 });
    });
    const again = $('#dd-again', view);
    if (again) again.onclick = () => { st = D.newDig(); opts = D.options(st); msg = 'Новое место раскопок. Удачи!'; sfx('tap'); draw(); };
  }
  draw();
}
