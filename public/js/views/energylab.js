// Песочница тропы «Энергетика для физика»: калькулятор мощностей с компенсацией и калькулятор LCOE.
import { $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import { powerTriangle, compensation, lcoe, PLANTS } from '../energy/calc.js';
import { sfx } from '../sfx.js';

const f = (n, d = 0) => Number.isFinite(n) ? n.toLocaleString('ru-RU', { maximumFractionDigits: d, minimumFractionDigits: d }) : '—';

export function renderEnergyLab(view) {
  let tab = 'power';
  const draw = () => {
    view.innerHTML = `<section class="band">
      <div class="row gap">${bit('think', 72)}<div><h1>Энерголаборатория</h1><p class="lead">Инженерные прикидки: мощности и ток нагрузки, компенсация реактивной мощности и стоимость энергии разных станций. Цифры — для оценки порядка величин.</p></div></div>
      <div class="aid-tabs"><button class="btn ${tab === 'power' ? '' : 'ghost'}" data-t="power">Мощности и ток</button><button class="btn ${tab === 'lcoe' ? '' : 'ghost'}" data-t="lcoe">Стоимость энергии</button></div>
      <div id="el-box"></div></section>`;
    $$('[data-t]', view).forEach(b => b.onclick = () => { tab = b.dataset.t; sfx('tap'); draw(); });
    (tab === 'power' ? power : cost)($('#el-box', view));
  };

  function power(box) {
    box.innerHTML = `<div class="card el-form">
      <label>Активная мощность, кВт <input id="el-p" type="number" value="400" min="1"></label>
      <label>cos φ <input id="el-c" type="range" min="0.5" max="1" step="0.01" value="0.75"><b id="el-cv"></b></label>
      <label>Напряжение <select id="el-u"><option value="0.4">0,4 кВ</option><option value="6">6 кВ</option><option value="10">10 кВ</option><option value="110">110 кВ</option></select></label>
      <label>Целевой cos φ после компенсации <select id="el-t"><option>0.92</option><option selected>0.95</option><option>0.98</option></select></label>
      <div id="el-out" aria-live="polite"></div></div>`;
    const upd = () => {
      const P = +$('#el-p', box).value || 0, c = +$('#el-c', box).value, U = +$('#el-u', box).value, t = +$('#el-t', box).value;
      $('#el-cv', box).textContent = c.toFixed(2);
      const a = powerTriangle({ P, cos: c, U }), Qc = compensation(P, c, t), b = powerTriangle({ P, cos: Math.max(c, t), U });
      const w = 220, h = 120, sx = w / Math.max(a.S, 1), px = P * sx, qy = Math.min(h, a.Q * sx);
      $('#el-out', box).innerHTML = `
        <svg class="el-tri" viewBox="-10 -10 ${w + 60} ${h + 30}" role="img" aria-label="Треугольник мощностей">
          <path d="M0 ${h}h${px}v${-qy}z" fill="#e7f5ff" stroke="#1c7ed6" stroke-width="3"/>
          <text x="${px / 2}" y="${h + 16}" text-anchor="middle" font-size="12" fill="currentColor">P = ${f(P)} кВт</text>
          <text x="${px + 6}" y="${h - qy / 2}" font-size="12" fill="#e8590c">Q = ${f(a.Q)} квар</text>
          <text x="${px / 2 - 10}" y="${h - qy / 2 - 8}" text-anchor="end" font-size="12" fill="#1c7ed6">S = ${f(a.S)} кВ·А</text>
        </svg>
        <div class="el-grid">
          <div class="stat"><b>${f(a.S)}</b><span>кВ·А полная мощность</span></div>
          <div class="stat"><b>${f(a.I)}</b><span>А ток в линии (3 фазы)</span></div>
          <div class="stat"><b>${f(Qc)}</b><span>квар конденсаторов до cos φ ${t}</span></div>
          <div class="stat"><b>${f(b.I)}</b><span>А ток после компенсации</span></div>
        </div>
        <p class="small muted">После компенсации ток падает на ${f(100 * (1 - b.I / a.I))}%, а потери в линии — примерно на ${f(100 * (1 - (b.I / a.I) ** 2))}%: они пропорциональны квадрату тока.</p>`;
    };
    $$('input, select', box).forEach(i => i.oninput = upd);
    upd();
  }

  function cost(box) {
    box.innerHTML = `<div class="card el-form">
      <p class="small muted">LCOE — все затраты станции за срок службы, делённые на всю её выработку, с учётом дисконтирования. Меняй ставку и КИУМ и смотри, как меняется рейтинг.</p>
      <label>Ставка дисконтирования, % <input id="el-r" type="range" min="2" max="20" step="1" value="10"><b id="el-rv"></b></label>
      <label>Топливная составляющая ПГУ, ₽ за МВт·ч <input id="el-g" type="number" value="2500" min="0" step="100"></label>
      <div id="el-lc" aria-live="polite"></div>
      <p class="small muted">Затраты в примерах — порядок величин, а не цены конкретных проектов.</p></div>`;
    const upd = () => {
      const r = +$('#el-r', box).value, g = +$('#el-g', box).value;
      $('#el-rv', box).textContent = r + '%';
      const rows = PLANTS.map(p => ({ ...p, v: lcoe({ ...p, fuel: p.id === 'ccgt' ? g : p.fuel, rate: r }) })).sort((a, b) => a.v - b.v);
      const max = Math.max(...rows.map(x => x.v));
      $('#el-lc', box).innerHTML = rows.map(x => `<div class="el-bar"><span>${x.title} <small class="muted">КИУМ ${Math.round(x.cuf * 100)}%</small></span><div><i style="width:${(x.v / max) * 100}%"></i></div><b>${f(x.v, 2)} ₽/кВт·ч</b></div>`).join('') +
        `<p class="small">${r >= 12 ? 'При высокой ставке проигрывают станции с большими капитальными затратами — АЭС и ВЭС: деньги вложены сразу, а выработка растянута на десятилетия.' : 'При низкой ставке выигрывают станции с дорогим строительством, но дешёвым или бесплатным топливом.'}</p>`;
    };
    $$('input', box).forEach(i => i.oninput = upd);
    upd();
  }

  draw();
}
