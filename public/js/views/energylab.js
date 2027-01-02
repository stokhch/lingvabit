// Песочница тропы «Эффективность ТЭС на газе и мазуте»: расход топлива блока и потери котла.
import { $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import { FUELS, fuelUse, airExcess, fluegasLoss, boilerEff, interp, TRAIN_CHART } from '../energy/calc.js';
import { schemeHtml } from '../energy/schemes.js';
import { sfx } from '../sfx.js';

const f = (n, d = 0) => Number.isFinite(n) ? n.toLocaleString('ru-RU', { maximumFractionDigits: d, minimumFractionDigits: d }) : '—';

export function renderEnergyLab(view) {
  let tab = 'fuel';
  const draw = () => {
    view.innerHTML = `<section class="band">
      <div class="row gap">${bit('think', 72)}<div><h1>Энерголаборатория</h1><p class="lead">Прикидки для тепловой станции: сколько топлива сжигает блок и сколько денег даёт каждый процент КПД, а ещё где котёл теряет тепло. Цифры — для оценки.</p></div></div>
      <div class="aid-tabs"><button class="btn ${tab === 'fuel' ? '' : 'ghost'}" data-t="fuel">Расход топлива</button><button class="btn ${tab === 'boiler' ? '' : 'ghost'}" data-t="boiler">Потери котла</button><button class="btn ${tab === 'norm' ? '' : 'ghost'}" data-t="norm">Норматив</button></div>
      <div id="el-box"></div></section>`;
    $$('[data-t]', view).forEach(b => b.onclick = () => { tab = b.dataset.t; sfx('tap'); draw(); });
    ({ fuel, boiler, norm })[tab]($('#el-box', view));
  };

  function fuel(box) {
    box.innerHTML = `<div class="card el-form">
      <label>Топливо <select id="el-f"><option value="gas">Природный газ</option><option value="oil">Мазут М100</option></select></label>
      <label>Мощность блока, МВт <input id="el-p" type="number" value="300" min="1"></label>
      <label>КПД блока, % <input id="el-e" type="range" min="25" max="62" step="0.5" value="38"><b id="el-ev"></b></label>
      <label>Часов работы в год <input id="el-h" type="number" value="6000" min="1" max="8760"></label>
      <label>Цена топлива, ₽ за <span id="el-un">тыс. м³</span> <input id="el-c" type="number" value="6000" min="0" step="100"></label>
      <div id="el-out" aria-live="polite"></div></div>`;
    const upd = () => {
      const fu = $('#el-f', box).value, P = +$('#el-p', box).value || 0, e = +$('#el-e', box).value / 100, h = +$('#el-h', box).value || 0, c = +$('#el-c', box).value || 0;
      $('#el-ev', box).textContent = (e * 100).toFixed(1) + '%';
      $('#el-un', box).textContent = FUELS[fu].unit;
      const a = fuelUse({ P, eff: e, hours: h, fuel: fu }), b = fuelUse({ P, eff: e + 0.01, hours: h, fuel: fu });
      const save = a.natural - b.natural;
      $('#el-out', box).innerHTML = `
        <div class="el-grid">
          <div class="stat"><b>${f(a.b)}</b><span>г у.т. на кВт·ч</span></div>
          <div class="stat"><b>${f(a.ut / 1000)}</b><span>тыс. т условного топлива в год</span></div>
          <div class="stat"><b>${f(a.natural / 1000)}</b><span>${fu === 'gas' ? 'млн м³ газа' : 'тыс. т мазута'} в год</span></div>
          <div class="stat"><b>${f(a.natural * c / 1e6)}</b><span>млн ₽ на топливо в год</span></div>
        </div>
        <div class="card el-win"><b>+1% КПД</b> сэкономит ${f(save / 1000, 1)} ${fu === 'gas' ? 'млн м³ газа' : 'тыс. т мазута'} и примерно <b>${f(save * c / 1e6)} млн ₽</b> в год.</div>
        <p class="small muted">Как считаем: тепло топлива = выработка / КПД. Удельный расход b = 123 / КПД. Для сравнения: старый паровой блок — 320–350 г у.т./кВт·ч, ПГУ — около 220.</p>`;
    };
    $$('input, select', box).forEach(i => i.oninput = upd);
    $('#el-f', box).onchange = () => { $('#el-c', box).value = $('#el-f', box).value === 'gas' ? 6000 : 25000; upd(); };
    upd();
  }

  function boiler(box) {
    box.innerHTML = `<div class="card el-form">
      <p class="small muted">Меняй то, что показывают приборы в дымоходе, и смотри, сколько тепла уходит в трубу.</p>
      <label>Топливо <select id="el-bf"><option value="gas">Природный газ</option><option value="oil">Мазут М100</option></select></label>
      <label>Температура уходящих газов, °C <input id="el-t" type="range" min="90" max="250" step="5" value="140"><b id="el-tv"></b></label>
      <label>Кислород в дыме, % <input id="el-o" type="range" min="0.5" max="10" step="0.5" value="3"><b id="el-ov"></b></label>
      <label>Угарный газ CO в дыме, ppm <input id="el-co" type="number" value="20" min="0" step="10"></label>
      <div id="el-bo" aria-live="polite"></div></div>`;
    const upd = () => {
      const fu = $('#el-bf', box).value, t = +$('#el-t', box).value, o = +$('#el-o', box).value, co = +$('#el-co', box).value || 0;
      $('#el-tv', box).textContent = t + ' °C'; $('#el-ov', box).textContent = o + '%';
      const a = airExcess(o), q2 = fluegasLoss({ tFlue: t, o2: o, fuel: fu }), eff = boilerEff({ q2, co });
      const tips = [];
      if (o > 4) tips.push('Воздуха слишком много: лишний воздух нагревается и улетает в трубу. Прикройте подачу воздуха и поищите присосы.');
      if (o < 1 || co > 200) tips.push('Воздуха мало или горение плохое: в дыме угарный газ, топливо сгорает не полностью.');
      if (fu === 'oil' && t < FUELS.oil.dew) tips.push('На мазуте дым ниже 140 °C опасен: на холодном металле оседает серная кислота и разъедает воздухоподогреватель.');
      if (t > 170) tips.push('Дым слишком горячий: вероятно, грязные поверхности нагрева. Обдувка и чистка вернут 1–3% КПД.');
      if (!tips.length) tips.push('Хороший режим: мало лишнего воздуха, нет недожога, дым не слишком горячий.');
      $('#el-bo', box).innerHTML = `
        <div class="el-grid">
          <div class="stat"><b>${f(a, 2)}</b><span>избыток воздуха α</span></div>
          <div class="stat"><b>${f(q2, 1)}%</b><span>тепла уходит в трубу (q2)</span></div>
          <div class="stat"><b>${f(eff, 1)}%</b><span>примерный КПД котла</span></div>
        </div>
        <div class="el-bar"><span>Куда идёт тепло топлива</span><div><i style="width:${eff}%"></i></div></div>
        ${tips.map(x => `<p class="el-tip">${x}</p>`).join('')}
        <p class="small muted">Потерю q2 считаем по формуле Зигерта: разница температур дыма и воздуха, делённая на долю CO₂ в дыме. α ≈ 21 / (21 − O₂).</p>`;
    };
    $$('input, select', box).forEach(i => i.oninput = upd);
    upd();
  }

  function norm(box) {
    box.innerHTML = `<div class="card el-form">
      <p class="small muted">Учебный график блока: расход тепла при разной мощности. Введи нагрузку и фактический расход — получишь норматив и перерасход.</p>
      ${schemeHtml('chart', { caption: false })}
      <label>Средняя нагрузка N, МВт <input id="el-n" type="range" min="100" max="300" step="5" value="220"><b id="el-nv"></b></label>
      <label>Фактический расход <input id="el-fact" type="number" value="345" min="0"></label>
      <div id="el-no" aria-live="polite"></div></div>`;
    const upd = () => {
      const n = +$('#el-n', box).value, fact = +$('#el-fact', box).value || 0;
      $('#el-nv', box).textContent = n + ' МВт';
      const r = interp(TRAIN_CHART, n), d = (fact - r.value) / r.value * 100;
      $('#el-no', box).innerHTML = `<div class="el-grid">
          <div class="stat"><b>${f(r.value)}</b><span>норматив при ${n} МВт</span></div>
          <div class="stat"><b>${d > 0 ? '+' : ''}${f(d, 1)}%</b><span>${d > 0.5 ? 'перерасход' : d < -0.5 ? 'экономия' : 'в норме'}</span></div></div>
        ${r.out ? '<p class="el-tip">Нагрузка за пределами графика: норматив получен продлением линии, доверять ему нельзя. Такую точку помечают.</p>' : `<p class="el-tip">Норматив найден интерполяцией между точками графика. ${d > 0.5 ? 'Факт выше нормы: ищите причину — дым, вакуум, воздух, собственные нужды.' : 'Блок работает не хуже нормы.'}</p>`}`;
    };
    $$('input', box).forEach(i => i.oninput = upd);
    upd();
  }

  draw();
}
