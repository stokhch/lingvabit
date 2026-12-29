// Песочница тропы «Астрономия» — Планетарий: живая Солнечная система (не в масштабе, иначе планет не разглядеть),
// карточки планет с необычными фактами, «весы» и «возраст» на других планетах, сравнение размеров.
import { esc, $, $$, plural } from '../ui.js';
import { bit } from '../mascot.js';
import { BODIES, PLANETS, body, planetSvg, lightMinutes, weightOn, ageOn } from '../astro/planets.js';

const ageText = a => `${(a).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} ${Number.isInteger(a) ? plural(a, 'год', 'года', 'лет') : 'года'}`;
const fmt = n => n.toLocaleString('ru-RU', { maximumFractionDigits: 1 });
const lightText = d => { const m = lightMinutes(d); return m < 60 ? `${Math.round(m)} мин` : `${Math.floor(m / 60)} ч ${Math.round(m % 60)} мин`; };
const yearText = y => y < 1 ? `${Math.round(y * 365.25)} земных суток` : `${fmt(y)} ${y < 2 ? 'земного года' : 'земных лет'}`;

// Звёздное небо: точки с мерцанием, положение по простому генератору, чтобы небо всегда было одинаковым
function stars(n, w, h) {
  let s = 7, out = '';
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) out += `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(0.4 + r() * 1.1).toFixed(2)}" class="tw" style="animation-delay:${(r() * 4).toFixed(2)}s"/>`;
  return out;
}

function orbitSvg() {
  const C = 160, R0 = 34, step = 15.5;
  return `<svg class="pl-orbits" viewBox="0 0 320 320" role="img" aria-label="Солнечная система: планеты летят вокруг Солнца">
    <defs><radialGradient id="pl-sun" cx="40%" cy="38%" r="65%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".6" stop-color="#ffb703"/><stop offset="1" stop-color="#fb5607"/></radialGradient></defs>
    <g fill="#fff">${stars(90, 320, 320)}</g>
    ${PLANETS.map((p, i) => `<circle cx="${C}" cy="${C}" r="${R0 + i * step}" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1"/>`).join('')}
    <circle cx="${C}" cy="${C}" r="24" fill="#ffb703" opacity=".25" class="pl-corona"/>
    <circle cx="${C}" cy="${C}" r="17" fill="url(#pl-sun)" data-body="sun" class="pl-tap"/>
    ${PLANETS.map((p, i) => {
      const R = R0 + i * step, size = [3, 4.5, 4.8, 3.8, 8.5, 7.5, 6, 6][i], dur = (4 * Math.pow(p.year, 0.55)).toFixed(1);
      return `<g class="pl-orb" style="animation-duration:${dur}s;animation-delay:-${(i * 1.7).toFixed(1)}s">
        <g data-body="${p.id}" class="pl-tap"><circle cx="${C + R}" cy="${C}" r="13" fill="transparent"/>
        ${p.id === 'saturn' ? `<ellipse cx="${C + R}" cy="${C}" rx="${size * 1.9}" ry="${size * 0.6}" fill="none" stroke="#e9d39b" stroke-width="1.6"/>` : ''}
        <circle cx="${C + R}" cy="${C}" r="${size}" fill="${p.color[1]}"/></g></g>`;
    }).join('')}
  </svg>`;
}

export function renderPlanetarium(view) {
  let sel = 'earth', kg = 40, age = 10;
  view.innerHTML = `<section class="band planetarium">
    <div class="row gap">${bit('wow', 72)}<div><h1>Планетарий</h1>
      <p class="lead">Нажми на планету — Бит расскажет про неё что-нибудь удивительное. Расстояния и размеры на схеме не в масштабе: иначе Солнце было бы с дом, а Нептун улетел бы за край экрана.</p></div></div>
    <div class="pl-sky">${orbitSvg()}</div>
    <div class="pl-chips">${BODIES.map(b => `<button class="chip" data-body="${b.id}">${esc(b.name)}</button>`).join('')}</div>
    <div id="pl-card" aria-live="polite"></div>
    <div class="card pl-calc">
      <h2>Ты на других планетах</h2>
      <div class="pl-inputs">
        <label>Твой вес на Земле, кг <input id="pl-kg" type="number" inputmode="decimal" min="5" max="200" value="${kg}"></label>
        <label>Твой возраст, лет <input id="pl-age" type="number" inputmode="decimal" min="1" max="120" value="${age}"></label>
      </div>
      <div id="pl-table"></div>
      <p class="small muted">Масса у тебя везде одна, но планеты тянут по-разному, поэтому весы показали бы разное число. Для газовых гигантов — если бы ты стоял на облаках.</p>
    </div>
    <div class="card pl-sizes"><h2>Кто больше?</h2><div class="pl-size-row">${PLANETS.map(p => {
      const px = Math.max(5, Math.round(p.d / 142984 * 120));
      return `<button class="pl-size" data-body="${p.id}" title="${esc(p.name)}"><i style="width:${px}px;height:${px}px;background:radial-gradient(circle at 35% 32%,${p.color[0]},${p.color[1]} 55%,${p.color[2]})"></i><span>${esc(p.name)}</span></button>`;
    }).join('')}</div>
      <p class="small muted">Это уже в масштабе: так соотносятся размеры планет. Солнце в этом масштабе было бы кругом шириной больше метра.</p></div>
  </section>`;

  function card() {
    const b = body(sel);
    $('#pl-card', view).innerHTML = `<div class="card pl-info">
      <div class="pl-art">${planetSvg(b.id, 128, 'card')}</div>
      <div><div class="unit-n">${esc(b.kind)}</div><h2>${esc(b.name)}</h2>
        <div class="pl-stats">
          <span><b>${fmt(b.d)} км</b>диаметр</span>
          ${b.dist ? `<span><b>${fmt(b.dist)} млн км</b>от Солнца</span><span><b>${yearText(b.year)}</b>длится год</span><span><b>${lightText(b.dist)}</b>летит свет от Солнца</span>` : ''}
          <span><b>× ${fmt(b.g)}</b>сила тяжести, Земля = 1</span>
        </div>
        <ul class="pl-facts">${b.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>
    </div>`;
    $$('[data-body]', view).forEach(e => e.classList.toggle('on', e.dataset.body === sel));
  }
  function table() {
    const rows = [...PLANETS.slice(0, 3), body('moon'), ...PLANETS.slice(3)];
    $('#pl-table', view).innerHTML = `<div class="pl-rows-head small muted"><span></span><span></span><span>весы</span><span>возраст</span></div><div class="pl-rows">${rows.map(b => `<button class="pl-row ${b.id === 'earth' ? 'home' : ''}" data-body="${b.id}">
      <span class="pl-dot" style="background:radial-gradient(circle at 35% 32%,${b.color[0]},${b.color[1]} 55%,${b.color[2]})"></span>
      <b>${esc(b.name)}</b><span>${fmt(weightOn(kg, b))} кг</span><span>${b.year ? ageText(ageOn(age, b)) : '—'}</span></button>`).join('')}</div>`;
  }
  const pick = id => { sel = id; card(); table(); $$('.pl-row', view).forEach(r => r.classList.toggle('on', r.dataset.body === sel)); };
  view.addEventListener('click', e => {
    const t = e.target.closest('[data-body]');
    if (!t) return;
    pick(t.dataset.body);
    if (t.closest('.pl-sky, .pl-chips, .pl-size-row, .pl-rows')) $('#pl-card', view).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  const num = (el, lo, hi, d) => { const v = parseFloat(String(el.value).replace(',', '.')); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  $('#pl-kg', view).addEventListener('input', e => { kg = num(e.target, 1, 300, 40); table(); });
  $('#pl-age', view).addEventListener('input', e => { age = num(e.target, 0, 150, 10); table(); });
  pick(sel);
}
