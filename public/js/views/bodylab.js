// Песочница тропы «Тело человека»: нажми на орган — узнаешь факты; «твой организм за день» по возрасту.
import { esc, $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import { sfx } from '../sfx.js';
import { artFor } from '../art/index.js';
import { ORGANS, organ, dayStats } from '../body/organs.js';

const n = x => Math.round(x).toLocaleString('ru-RU');
const INK = '#3b2230';

// Схема тела: силуэт и органы-кнопки (не в масштабе)
const bodySvg = () => `<svg viewBox="0 0 200 320" class="bl-body" role="group" aria-label="Схема тела">
  <circle cx="100" cy="42" r="30" fill="#ffd8a8" stroke="${INK}" stroke-width="3"/>
  <rect x="92" y="64" width="16" height="16" fill="#ffd8a8" stroke="${INK}" stroke-width="3"/>
  <path d="M78 78H122C140 78 150 90 152 106L160 186C161 194 149 196 147 188L138 128V300C138 310 122 310 120 300L104 200H96L80 300C78 310 62 310 62 300V128L53 188C51 196 39 194 40 186L48 106C50 90 60 78 78 78Z" fill="#ffe8cc" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <g class="bl-o" data-organ="brain" tabindex="0" role="button" aria-label="Мозг"><path d="M80 36c-4-12 8-20 18-16 8-6 22-2 22 8 8 2 8 14 0 16H82c-4 0-4-6-2-8z" fill="#fcc2d7" stroke="${INK}" stroke-width="2"/></g>
  <g class="bl-o" data-organ="eye" tabindex="0" role="button" aria-label="Глаза"><circle cx="89" cy="50" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="111" cy="50" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="89" cy="50" r="2.5" fill="#1c7ed6"/><circle cx="111" cy="50" r="2.5" fill="#1c7ed6"/></g>
  <g class="bl-o" data-organ="lungs" tabindex="0" role="button" aria-label="Лёгкие"><path d="M96 92c-20 0-26 26-24 44 1 5 14 5 20 1 3-2 4-5 4-9z" fill="#ffa8a8" stroke="${INK}" stroke-width="2"/><path d="M104 92c20 0 26 26 24 44-1 5-14 5-20 1-3-2-4-5-4-9z" fill="#ffa8a8" stroke="${INK}" stroke-width="2"/></g>
  <g class="bl-o" data-organ="heart" tabindex="0" role="button" aria-label="Сердце"><path d="M108 132c-14-10-8-22 0-16 8-6 14 6 0 16z" fill="#fa5252" stroke="${INK}" stroke-width="2" transform="translate(-4 -6) scale(1.04)"/></g>
  <g class="bl-o" data-organ="liver" tabindex="0" role="button" aria-label="Печень"><path d="M74 150c4-8 22-10 32-8 4 1 4 6 0 9-8 6-20 10-28 8-4-1-6-5-4-9z" fill="#c0563b" stroke="${INK}" stroke-width="2"/></g>
  <g class="bl-o" data-organ="stomach" tabindex="0" role="button" aria-label="Желудок"><path d="M112 146c10-2 18 6 16 16-2 10-14 14-22 10-4-2-2-6 2-8 6-2 6-8 2-10z" fill="#ff8787" stroke="${INK}" stroke-width="2"/></g>
  <g class="bl-o" data-organ="intestine" tabindex="0" role="button" aria-label="Кишечник"><rect x="80" y="176" width="40" height="34" rx="12" fill="#ffc078" stroke="${INK}" stroke-width="2"/><path d="M86 186h28M86 194h28M86 202h22" stroke="${INK}" stroke-width="1.5" opacity=".6"/></g>
  <g class="bl-o" data-organ="muscle" tabindex="0" role="button" aria-label="Мышцы"><ellipse cx="148" cy="134" rx="6" ry="16" fill="#ff8787" stroke="${INK}" stroke-width="2"/></g>
  <g class="bl-o" data-organ="bone" tabindex="0" role="button" aria-label="Кости"><path d="M71 224v68M129 224v68" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M71 224v68M129 224v68" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 4"/></g>
</svg>`;

export function renderBodyLab(view) {
  let sel = 'heart', fact = 0;
  view.innerHTML = `<section class="band bodylab">
    <div class="row gap">${bit('wow', 72)}<div><h1>Загляни внутрь</h1>
      <p class="lead">Нажми на орган — Бит расскажет про него. Схема не в масштабе: органы нарисованы крупнее, чтобы на них было удобно нажимать.</p></div></div>
    <div class="bl-grid"><div class="card bl-map">${bodySvg()}
      <div class="pl-chips">${ORGANS.map(o => `<button class="chip" data-organ="${o.id}">${esc(o.name)}</button>`).join('')}</div></div>
      <div id="bl-card" aria-live="polite"></div></div>
    <div class="card bl-day">
      <h2>Твой организм за день</h2>
      <label>Сколько тебе лет? <input id="bl-age" type="number" inputmode="numeric" min="5" max="100" value="10"></label>
      <div id="bl-stats" class="bl-stats"></div>
      <p class="small muted">Цифры примерные: пульс и дыхание у всех разные и меняются, когда бегаешь или спишь. Возраст никуда не сохраняется.</p>
    </div>
  </section>`;
  const card = () => {
    const o = organ(sel);
    $$('.bl-o', view).forEach(g => g.classList.toggle('on', g.dataset.organ === sel));
    $$('.chip[data-organ]', view).forEach(c => c.classList.toggle('on', c.dataset.organ === sel));
    $('#bl-card', view).innerHTML = `<div class="card bl-info"><div class="bl-art">${artFor(o.pic)}</div><div><h2>${esc(o.name)}</h2>
      <p class="bl-fact">${esc(o.facts[fact % o.facts.length])}</p>
      <button class="btn small ghost" id="bl-more">Ещё факт (${fact % o.facts.length + 1} из ${o.facts.length})</button></div></div>`;
    $('#bl-more', view).onclick = () => { fact++; sfx('tap'); card(); };
  };
  const pick = id => { if (!organ(id)) return; sel = id; fact = 0; sfx('tap'); card(); };
  $$('[data-organ]', view).forEach(el => {
    el.addEventListener('click', () => pick(el.dataset.organ));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el.dataset.organ); } });
  });
  const stats = () => {
    const d = dayStats($('#bl-age', view).value);
    $('#bl-stats', view).innerHTML = [
      ['❤️', n(d.beats), 'ударов сердца'], ['🫁', n(d.breaths), 'вдохов'], ['🩸', n(d.blood), 'литров крови прокачает сердце'],
      ['👁️', n(d.blinks), 'морганий'], ['💇', String(d.hair).replace('.', ','), 'мм отрастут волосы'],
      ['📅', n(d.daysLived), `дней уже позади, а сердце ударило около ${n(d.lifeBeats)} миллионов раз`]
    ].map(([e, v, t]) => `<div class="bl-stat"><span class="bl-emo">${e}</span><b>${v}</b><span>${esc(t)}</span></div>`).join('');
  };
  $('#bl-age', view).oninput = stats;
  card(); stats();
}
