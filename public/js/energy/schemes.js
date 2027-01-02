// Схемы тропы «ТЭС на газе и мазуте»: целая станция, котёл, турбина с конденсатором, ПГУ, мазутное хозяйство, баланс энергии.
// schemeHtml('tps:boiler') рисует схему и подсвечивает деталь, о которой идёт речь; остальное приглушено.
// Схемы рассчитаны на ширину телефона: viewBox 360 по ширине, подписи не мельче 10.

const C = { fuel: '#e8590c', steam: '#e03131', water: '#1c7ed6', cool: '#15aabf', flue: '#868e96', power: '#f59f00', air: '#74b816', hot: '#ff922b' };

const box = (x, y, w, h, label, sub = '', fill = '#f1f3f5') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="#343a40" stroke-width="1.6"/>` +
  `<text x="${x + w / 2}" y="${y + h / 2 + (sub ? -2 : 4)}" text-anchor="middle" class="sc-l">${label}</text>` +
  (sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 11}" text-anchor="middle" class="sc-s">${sub}</text>` : '');
const pipe = (d, color, flow = true, w = 4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${flow ? ' class="sc-flow"' : ''}/>`;
const note = (x, y, t, color = '#343a40', anchor = 'start') => `<text x="${x}" y="${y}" class="sc-n" fill="${color}" text-anchor="${anchor}">${t}</text>`;
const flame = (x, y, s = 1) => `<path class="sc-flame" d="M${x} ${y}c${-8 * s} ${-6 * s} ${-6 * s} ${-16 * s} 0 ${-24 * s}c${1 * s} ${8 * s} ${9 * s} ${10 * s} ${6 * s} ${18 * s}c${4 * s} ${-3 * s} ${4 * s} ${-8 * s} ${3 * s} ${-11 * s}c${6 * s} ${8 * s} ${3 * s} ${15 * s} ${-9 * s} ${17 * s}z" fill="${C.hot}" stroke="${C.fuel}" stroke-width="1.2"/>`;
const legend = (y, items) => items.map(([t, c], i) => {
  const x = 8 + (i % 3) * 118, yy = y + Math.floor(i / 3) * 15;
  return `<path d="M${x} ${yy}h18" stroke="${c}" stroke-width="4" stroke-linecap="round"/><text x="${x + 24}" y="${yy + 4}" class="sc-s" text-anchor="start">${t}</text>`;
}).join('');

// part(id, svg): деталь, которую можно подсветить
const mk = (hl) => (id, svg) => `<g class="sc-part${hl ? (hl === id ? ' hl' : ' dim') : ''}">${svg}</g>`;

const SCHEMES = {
  tps: {
    cap: 'Тепловая электростанция: вода ходит по кругу, топливо превращается в ток',
    h: 262,
    parts: { fuel: 'Топливо', boiler: 'Котёл', turbine: 'Турбина', gen: 'Генератор', cond: 'Конденсатор', pump: 'Насос', tower: 'Градирня', stack: 'Дымовая труба', grid: 'Сеть' },
    svg: hl => { const p = mk(hl); return [
      p('stack', `<path d="M22 118V22h18v96" fill="#dee2e6" stroke="#343a40" stroke-width="1.6"/>${note(31, 16, 'Труба', '#343a40', 'middle')}<path class="sc-smoke" d="M31 20c-6-8 6-10 0-18" stroke="${C.flue}" stroke-width="3" fill="none"/>`),
      pipe('M60 86H40', C.flue),
      p('fuel', `${box(4, 196, 62, 34, 'Газ', 'или мазут', '#fff4e6')}`),
      pipe('M50 196V178H62', C.fuel),
      p('boiler', `${box(60, 70, 72, 112, 'Котёл', '')}${flame(84, 172)}${flame(104, 172, .8)}<path d="M72 84h48M72 94h48M72 104h48" stroke="${C.water}" stroke-width="2.5"/>`),
      pipe('M112 70V40H170', C.steam),
      note(120, 34, 'пар 540 °C', C.steam),
      p('turbine', `<path d="M170 26L240 14V80L170 68Z" fill="#e7f5ff" stroke="#343a40" stroke-width="1.6"/><text x="205" y="51" text-anchor="middle" class="sc-l">Турбина</text>`),
      `<path d="M240 47h16" stroke="#343a40" stroke-width="4"/>`,
      p('gen', `${box(256, 28, 50, 38, 'Генера-', 'тор', '#fff9db')}`),
      pipe('M306 47H326', C.power),
      p('grid', `<text x="340" y="44" text-anchor="middle" font-size="18">⚡</text>${note(340, 62, 'сеть', '#343a40', 'middle')}`),
      pipe('M205 80V108', C.steam, true, 3),
      p('cond', `${box(166, 108, 78, 40, 'Конден-', 'сатор', '#e3fafc')}`),
      pipe('M205 148V206H162', C.water),
      p('pump', `<circle cx="150" cy="206" r="12" fill="#e7f5ff" stroke="#343a40" stroke-width="1.6"/><path d="M144 206h10l-4-4m4 4l-4 4" stroke="#343a40" stroke-width="1.6" fill="none"/>${note(150, 230, 'насос', '#343a40', 'middle')}`),
      pipe('M138 206H120V182', C.water),
      pipe('M244 118H282', C.cool), pipe('M282 140H244', C.cool),
      p('tower', `<path d="M276 196c6-22 6-44-2-74h56c-8 30-8 52-2 74z" fill="#f1f3f5" stroke="#343a40" stroke-width="1.6"/><text x="302" y="170" text-anchor="middle" class="sc-l">Градир-</text><text x="302" y="184" text-anchor="middle" class="sc-l">ня</text><path class="sc-smoke" d="M294 118c-5-8 5-10 0-18M310 118c-5-8 5-10 0-18" stroke="#adb5bd" stroke-width="3" fill="none"/>`),
      legend(240, [['топливо', C.fuel], ['пар', C.steam], ['вода', C.water], ['охлаждение', C.cool], ['дым', C.flue], ['ток', C.power]])
    ].join(''); }
  },

  boiler: {
    cap: 'Котёл: куда уходит тепло топлива',
    h: 262,
    parts: { burner: 'Горелка', fan: 'Вентилятор', furnace: 'Топка', eco: 'Экономайзер', aph: 'Воздухоподогреватель', stack: 'Уходящие газы', o2: 'Кислородомер', walls: 'Стенки котла' },
    svg: hl => { const p = mk(hl); return [
      p('walls', `<rect x="60" y="20" width="120" height="190" rx="10" fill="none" stroke="#343a40" stroke-width="5" stroke-dasharray="2 0"/>${note(120, 226, 'стенки: теряется ≈ 0,5% (q5)', '#495057', 'middle')}`),
      p('furnace', `<rect x="66" y="26" width="108" height="178" rx="6" fill="#fff4e6"/><text x="120" y="44" text-anchor="middle" class="sc-l">Топка</text>${flame(110, 190, 1.4)}${flame(135, 190, 1.1)}<path d="M74 60v120M166 60v120" stroke="${C.water}" stroke-width="3"/>${note(120, 112, 'трубы с водой', C.water, 'middle')}${note(120, 126, 'забирают тепло', C.water, 'middle')}`),
      p('burner', `<path d="M40 180h26" stroke="${C.fuel}" stroke-width="7" stroke-linecap="round"/>${note(6, 166, 'горелка')}`),
      pipe('M6 196H40V184', C.fuel), note(6, 208, 'топливо', C.fuel),
      p('fan', `<circle cx="22" cy="132" r="12" fill="#ebfbee" stroke="#343a40" stroke-width="1.6"/><path class="sc-spin" d="M22 122v20M12 132h20" stroke="#343a40" stroke-width="2"/>${note(4, 112, 'воздух')}`),
      pipe('M34 132H50V176', C.air),
      pipe('M174 40H210V70', C.flue),
      p('eco', `${box(196, 70, 74, 34, 'Экономайзер', 'дым греет воду', '#e7f5ff')}`),
      pipe('M233 104V124', C.flue),
      p('aph', `${box(196, 124, 74, 34, 'Воздухо-', 'подогреватель', '#ebfbee')}`),
      pipe('M196 141H184V150', C.air, false, 2),
      pipe('M270 141H300V40', C.flue),
      p('stack', `<path d="M300 40V14h18v26" fill="#dee2e6" stroke="#343a40" stroke-width="1.6"/>${note(294, 12, 'дым 110–150 °C: q2 ≈ 5–7%', '#c92a2a', 'end')}${note(294, 26, 'самая большая потеря', '#495057', 'end')}`),
      p('o2', `<circle cx="300" cy="170" r="14" fill="#fff" stroke="#343a40" stroke-width="1.6"/><text x="300" y="174" text-anchor="middle" class="sc-s">O₂</text><path d="M300 156v-10" stroke="#343a40" stroke-width="1.6"/>${note(300, 198, 'кислород', '#343a40', 'middle')}${note(300, 210, 'в дыме 1–3%', '#343a40', 'middle')}`),
      legend(240, [['топливо', C.fuel], ['воздух', C.air], ['дым', C.flue]])
    ].join(''); }
  },

  balance: {
    cap: 'Куда уходит энергия топлива на паровом блоке',
    h: 214,
    parts: {},
    svg: () => {
      const rows = [['Топливо', 100, '#e8590c'], ['Потери котла (дым, стенки)', 7, '#adb5bd'], ['Конденсатор и градирня', 52, '#15aabf'], ['Собственные нужды станции', 3, '#868e96'], ['Отдано в сеть', 38, '#f59f00']];
      return rows.map(([t, v, c], i) => { const y = 12 + i * 38; return `<text x="8" y="${y + 10}" class="sc-n" text-anchor="start">${t}</text><rect x="8" y="${y + 15}" width="${v * 2.9}" height="14" rx="4" fill="${c}"/><text x="${14 + v * 2.9}" y="${y + 26}" class="sc-l" text-anchor="start">${v}%</text>`; }).join('') +
        `<text x="8" y="206" class="sc-s" text-anchor="start">Больше половины тепла уходит в конденсатор: так устроена тепловая машина.</text>`;
    }
  },

  turbine: {
    cap: 'Турбина и конденсатор: вакуум, регенерация и промперегрев',
    h: 262,
    parts: { hp: 'Часть высокого давления', lp: 'Часть низкого давления', reheat: 'Промперегрев', regen: 'Регенерация', cond: 'Конденсатор', vacuum: 'Вакуум', cool: 'Охлаждающая вода', pump: 'Питательный насос' },
    svg: hl => { const p = mk(hl); return [
      note(8, 20, 'из котла', C.steam), pipe('M8 30H40', C.steam),
      p('hp', `<path d="M40 14L96 24V56L40 66Z" fill="#e7f5ff" stroke="#343a40" stroke-width="1.6"/><text x="66" y="44" text-anchor="middle" class="sc-l">ЦВД</text>${note(66, 80, 'высокое', '#495057', 'middle')}${note(66, 92, 'давление', '#495057', 'middle')}`),
      p('reheat', `${pipe('M96 30H120V6H170V30', C.steam, true, 3)}${note(145, 20, 'снова в котёл', C.steam, 'middle')}`),
      p('lp', `<path d="M170 20L270 4V96L170 80Z" fill="#e7f5ff" stroke="#343a40" stroke-width="1.6"/><text x="220" y="54" text-anchor="middle" class="sc-l">ЦНД</text>${note(220, 110, 'низкое давление', '#495057', 'middle')}`),
      p('regen', `${pipe('M200 80V150H130', C.steam, true, 2.5)}${box(80, 136, 50, 28, 'ПНД', '', '#fff5f5')}${note(105, 180, 'подогрев воды', '#c92a2a', 'middle')}${note(105, 192, 'паром отбора', '#c92a2a', 'middle')}`),
      pipe('M250 96V124', C.steam, true, 3),
      p('cond', `${box(206, 124, 96, 52, 'Конденсатор', '', '#e3fafc')}<path d="M214 160h80M214 166h80" stroke="${C.cool}" stroke-width="2"/>`),
      p('vacuum', `<circle cx="326" cy="132" r="14" fill="#fff" stroke="#343a40" stroke-width="1.6"/><path d="M326 132l6-7" stroke="#c92a2a" stroke-width="2"/>${note(326, 158, '4 кПа', '#343a40', 'middle')}${note(326, 170, 'вакуум', '#343a40', 'middle')}`),
      p('cool', `${pipe('M302 160H348V200', C.cool)}${pipe('M206 166H190V200', C.cool)}${note(270, 212, 'охлаждающая вода из градирни', C.cool, 'middle')}`),
      pipe('M254 176V196', C.water, true, 3),
      pipe('M254 196H60V150', C.water),
      p('pump', `<circle cx="60" cy="150" r="11" fill="#e7f5ff" stroke="#343a40" stroke-width="1.6"/>${note(18, 136, 'в котёл')}`),
      pipe('M80 150H71', C.water, false, 3),
      legend(236, [['пар', C.steam], ['вода', C.water], ['охлаждение', C.cool]])
    ].join(''); }
  },

  ccgt: {
    cap: 'Парогазовая установка: газ работает дважды',
    h: 262,
    parts: { comp: 'Компрессор', cc: 'Камера сгорания', gt: 'Газовая турбина', hrsg: 'Котёл-утилизатор', st: 'Паровая турбина', cond: 'Конденсатор', stack: 'Труба' },
    svg: hl => { const p = mk(hl); return [
      note(4, 26, 'воздух', C.air), pipe('M6 57H20', C.air),
      p('comp', `<path d="M26 34L70 44V70L26 80Z" fill="#ebfbee" stroke="#343a40" stroke-width="1.6"/>${note(48, 96, 'компрес-', '#343a40', 'middle')}${note(48, 108, 'сор', '#343a40', 'middle')}`),
      p('cc', `${box(76, 36, 44, 40, '', '', '#fff4e6')}${flame(98, 70, .9)}${note(98, 30, 'горит газ', C.fuel, 'middle')}`),
      pipe('M98 118V76', C.fuel), note(98, 132, 'газ', C.fuel, 'middle'),
      p('gt', `<path d="M126 44L176 32V82L126 70Z" fill="#fff4e6" stroke="#343a40" stroke-width="1.6"/>${note(151, 98, 'газовая', '#343a40', 'middle')}${note(151, 110, 'турбина', '#343a40', 'middle')}${note(151, 122, '≈ ⅔ мощности', C.power, 'middle')}`),
      `<path d="M20 57h-8M176 57h10" stroke="#343a40" stroke-width="3"/>`,
      pipe('M176 57H200', C.hot), note(188, 24, '≈ 580 °C', C.fuel, 'middle'),
      p('hrsg', `${box(200, 20, 82, 90, '', '', '#fff4e6')}<text x="241" y="46" text-anchor="middle" class="sc-l">Котёл-</text><text x="241" y="60" text-anchor="middle" class="sc-l">утилизатор</text><path d="M212 80h58M212 92h58" stroke="${C.water}" stroke-width="2.5"/>${note(241, 104, 'без горелок', '#495057', 'middle')}`),
      pipe('M282 30H300V18', C.flue),
      p('stack', `<path d="M300 18V4h16v14" fill="#dee2e6" stroke="#343a40" stroke-width="1.6"/>${note(322, 30, '≈ 90 °C', C.flue, 'start')}`),
      pipe('M241 110V150H220', C.steam),
      p('st', `<path d="M220 136L160 128V180L220 172Z" fill="#e7f5ff" stroke="#343a40" stroke-width="1.6"/>${note(190, 196, 'паровая турбина', '#343a40', 'middle')}${note(190, 208, '≈ ⅓ мощности', C.power, 'middle')}`),
      pipe('M160 154H120', C.steam, true, 3),
      p('cond', `${box(56, 138, 64, 34, 'Конден-', 'сатор', '#e3fafc')}`),
      pipe('M88 172V222H282V110', C.water),
      note(185, 218, 'вода обратно в котёл', C.water, 'middle'),
      legend(236, [['воздух', C.air], ['газ', C.fuel], ['выхлоп', C.hot], ['пар', C.steam], ['вода', C.water], ['дым', C.flue]])
    ].join(''); }
  },

  fuel: {
    cap: 'Путь газа и мазута к горелке',
    h: 226,
    parts: { tank: 'Бак мазута', heater: 'Подогреватель', filter: 'Фильтр', nozzle: 'Форсунка', gas: 'Газ', burner: 'Горелка' },
    svg: hl => { const p = mk(hl); return [
      p('tank', `<rect x="6" y="100" width="70" height="60" rx="10" fill="#343a40"/><rect x="6" y="118" width="70" height="42" rx="6" fill="#212529"/><text x="41" y="96" text-anchor="middle" class="sc-l">Бак мазута</text>${note(41, 176, 'держат тёплым', C.fuel, 'middle')}<path d="M16 148h50" stroke="${C.steam}" stroke-width="2.5" stroke-dasharray="4 3"/>`),
      pipe('M76 136H100', C.fuel),
      p('heater', `${box(100, 118, 58, 36, 'Подогрев', 'до 120 °C', '#fff5f5')}`),
      pipe('M158 136H176', C.fuel),
      p('filter', `${box(176, 118, 46, 36, 'Фильтр', '', '#f8f9fa')}`),
      pipe('M222 136H262', C.fuel),
      p('nozzle', `<path d="M262 128l16 8-16 8z" fill="#495057"/><path class="sc-flow" d="M282 136l26-12M282 136l30 0M282 136l26 12" stroke="${C.fuel}" stroke-width="2" stroke-dasharray="2 4"/>${note(290, 168, 'мелкие капли', '#343a40', 'middle')}`),
      p('gas', `${pipe('M6 40H262', '#fab005')}${note(6, 30, 'газ из магистрали', '#e67700')}<rect x="120" y="32" width="26" height="16" rx="3" fill="#fff" stroke="#343a40" stroke-width="1.4"/>${note(133, 64, 'регулятор', '#343a40', 'middle')}`),
      p('burner', `<rect x="262" y="30" width="20" height="120" rx="6" fill="#ced4da" stroke="#343a40" stroke-width="1.4"/>${flame(316, 100, 1.6)}${note(300, 20, 'горелка', '#343a40', 'middle')}`),
      `<text x="8" y="206" class="sc-s" text-anchor="start">Холодный мазут густой, как мёд: его греют, чтобы он тёк и распылялся.</text>`
    ].join(''); }
  },

  chp: {
    cap: 'ТЭЦ: пар из отбора турбины греет воду для города',
    h: 262,
    parts: { boiler: 'Котёл', turbine: 'Паровая турбина (ПТ)', gen: 'Генератор', extract: 'Отбор пара', heater: 'Сетевой подогреватель', city: 'Тепло в город', cond: 'Конденсатор' },
    svg: hl => { const p = mk(hl); return [
      p('boiler', `${box(6, 60, 64, 100, 'Котёл', '')}${flame(26, 150)}${flame(44, 150, .8)}`),
      pipe('M38 60V30H110', C.steam),
      p('turbine', `<path d="M110 16L200 4V82L110 70Z" fill="#e7f5ff" stroke="#343a40" stroke-width="1.6"/><text x="155" y="40" text-anchor="middle" class="sc-l">Паровая</text><text x="155" y="54" text-anchor="middle" class="sc-l">турбина</text>`),
      `<path d="M200 43h14" stroke="#343a40" stroke-width="4"/>`,
      p('gen', `${box(214, 24, 52, 38, 'Генера-', 'тор', '#fff9db')}`),
      pipe('M266 43H290', C.power), `<text x="306" y="48" text-anchor="middle" font-size="18">⚡</text>`,
      p('extract', `${pipe('M150 76V120', C.steam, true, 3)}${note(156, 104, 'отбор', C.steam)}${note(156, 116, '≈ 120 °C', C.steam)}`),
      p('heater', `${box(112, 120, 80, 38, 'Сетевой', 'подогреватель', '#fff5f5')}`),
      p('city', `${pipe('M192 132H262', '#f03e3e')}${pipe('M262 150H192', '#4dabf7')}<path d="M262 116l18-14 18 14v40h-36z" fill="#fff" stroke="#343a40" stroke-width="1.6"/><rect x="274" y="130" width="12" height="12" fill="#ffe066"/>${note(282, 176, 'дома:', '#343a40', 'middle')}${note(282, 188, 'батареи', '#343a40', 'middle')}${note(226, 126, '90 °C', '#f03e3e', 'middle')}${note(226, 166, '50 °C', '#1c7ed6', 'middle')}`),
      pipe('M190 82V196', C.steam, true, 2.5),
      p('cond', `${box(160, 196, 64, 30, 'Конденсатор', '', '#e3fafc')}${note(232, 210, 'летом сюда', '#495057')}${note(232, 222, 'идёт больше пара', '#495057')}`),
      pipe('M152 158V176H38V160', C.water), pipe('M160 212H90V176', C.water, false, 3),
      legend(240, [['пар', C.steam], ['вода станции', C.water], ['горячая сетевая', '#f03e3e'], ['обратная сетевая', '#4dabf7'], ['ток', C.power]])
    ].join(''); }
  },

  chart: {
    cap: 'Энергетическая характеристика: норматив читают по графику',
    h: 250,
    parts: { line: 'График характеристики', point: 'Точка нагрузки', fact: 'Факт', out: 'За пределами графика' },
    svg: hl => { const p = mk(hl);
      const X = n => 46 + (n - 100) * 1.35, Y = q => 200 - (q - 200) * 0.45;   // N: 100…300 МВт, q: 200…560
      const pts = [[120, 470], [160, 400], [200, 350], [240, 318], [280, 300]];
      return [
        `<path d="M46 14V200H330" fill="none" stroke="#343a40" stroke-width="1.6"/>`,
        note(8, 14, 'расход', '#343a40'), note(8, 26, 'тепла', '#343a40'), note(330, 232, 'мощность N, МВт', '#343a40', 'end'),
        [120, 160, 200, 240, 280].map(n => note(X(n), 214, n, '#495057', 'middle')).join(''),
        p('line', `<path d="M${pts.map(([n, q]) => `${X(n)} ${Y(q)}`).join('L')}" fill="none" stroke="#1c7ed6" stroke-width="3"/>${pts.map(([n, q]) => `<circle cx="${X(n)}" cy="${Y(q)}" r="4" fill="#1c7ed6"/>`).join('')}${note(X(120) + 10, Y(470) - 4, 'точки графика (испытания)', '#1c7ed6')}`),
        p('point', `<path d="M${X(220)} 200V${Y(334)}H46" fill="none" stroke="#e8590c" stroke-width="1.8" stroke-dasharray="4 3"/><circle cx="${X(220)}" cy="${Y(334)}" r="5" fill="#e8590c"/>${note(X(220) - 8, Y(334) + 16, 'норматив при 220 МВт:', '#e8590c', 'end')}${note(X(220) - 8, Y(334) + 28, 'по прямой между точками', '#e8590c', 'end')}`),
        p('fact', `<circle cx="${X(220)}" cy="${Y(352)}" r="5" fill="#c92a2a"/>${note(X(220) - 8, Y(352) - 4, 'факт выше нормы = перерасход', '#c92a2a', 'end')}`),
        p('out', `<path d="M${X(280)} ${Y(300)}L${X(300)} ${Y(292)}" stroke="#adb5bd" stroke-width="3" stroke-dasharray="3 4"/>${note(X(300) + 4, Y(292) - 34, 'дальше графика', '#868e96', 'end')}${note(X(300) + 4, Y(292) - 22, 'верить нельзя', '#868e96', 'end')}`)
      ].join(''); }
  },

  phase: {
    cap: 'Как вода становится паром: сначала греется, потом кипит, потом перегревается',
    h: 250,
    parts: { water: 'Нагрев воды', boil: 'Кипение', super: 'Перегрев пара' },
    svg: hl => { const p = mk(hl); return [
      `<path d="M40 14V200H350" fill="none" stroke="#343a40" stroke-width="1.6"/>`,
      note(8, 14, 't, °C', '#343a40'), note(350, 218, 'сколько тепла дали 1 кг, кДж', '#343a40', 'end'),
      p('water', `<path d="M40 190L86 130" stroke="${C.water}" stroke-width="4" stroke-linecap="round"/>${note(48, 118, 'вода греется', C.water)}${note(48, 130, '0 → 100 °C', C.water)}${note(63, 214, '420', '#495057', 'middle')}`),
      p('boil', `<path d="M86 130H262" stroke="#7048e8" stroke-width="4" stroke-linecap="round"/>${note(174, 122, 'кипит при 100 °C: тепло идёт', '#7048e8', 'middle')}${note(174, 150, 'на превращение в пар,', '#7048e8', 'middle')}${note(174, 162, 'температура не растёт', '#7048e8', 'middle')}${note(174, 180, 'скрытая теплота ≈ 2260 кДж', '#c92a2a', 'middle')}`),
      p('super', `<path d="M262 130L330 40" stroke="${C.steam}" stroke-width="4" stroke-linecap="round"/>${note(324, 30, 'перегретый пар', C.steam, 'end')}`),
      `<path d="M86 196v8M262 196v8" stroke="#343a40" stroke-width="1.6"/>`,
      note(8, 134, '100', '#495057'),
      `<text x="8" y="244" class="sc-s" text-anchor="start">Больше всего тепла уходит не на нагрев, а на само превращение воды в пар.</text>`
    ].join(''); }
  },

  enthalpy: {
    cap: 'Энтальпия по кругу: сколько тепла несёт 1 кг воды и пара',
    h: 262,
    parts: { boiler: 'Котёл', turbine: 'Турбина', cond: 'Конденсатор' },
    svg: hl => { const p = mk(hl); return [
      p('boiler', `${box(8, 80, 90, 90, 'Котёл', '')}${flame(44, 160)}${note(44, 186, 'добавил', '#c92a2a', 'middle')}${note(44, 198, '3475 − 135 =', '#c92a2a', 'middle')}${note(44, 210, '3340 кДж/кг', '#c92a2a', 'middle')}`),
      pipe('M53 80V30H200', C.steam), note(120, 22, 'пар: h = 3475 кДж/кг', C.steam, 'middle'),
      p('turbine', `<path d="M200 14L290 2V80L200 68Z" fill="#e7f5ff" stroke="#343a40" stroke-width="1.6"/><text x="245" y="44" text-anchor="middle" class="sc-l">Турбина</text>${note(236, 100, 'забрала в работу', C.power, 'end')}${note(236, 112, '3475 − 2250 = 1225', C.power, 'end')}`),
      pipe('M245 80V126', C.steam, true, 3), note(252, 140, 'h = 2250', C.steam),
      p('cond', `${box(200, 150, 90, 36, 'Конденсатор', '', '#e3fafc')}${note(300, 204, 'отдал воде: 2250 − 125 = 2125', C.cool, 'end')}`),
      pipe('M200 168H120V186', C.water), note(150, 162, 'h = 125', C.water, 'middle'),
      pipe('M120 186V222H90V170', C.water), note(128, 236, 'насос: +10 → h = 135', C.water, 'start'),
      `<text x="8" y="256" class="sc-s" text-anchor="start">КПД цикла = 1225 / 3340 ≈ 37%: столько тепла котла стало работой.</text>`
    ].join(''); }
  },

  hbars: {
    cap: 'Энтальпия по пути пара, кДж/кг. Что видно: из всего, что дал котёл, работой стала только оранжевая часть',
    h: 292,
    parts: { boiler: 'Котёл дал', work: 'Турбина забрала', cond: 'Ушло в конденсатор' },
    svg: hl => { const p = mk(hl); const Y = h => 222 - h * 0.055;
      const bar = (x, w, h, fill) => `<rect x="${x}" y="${Y(h)}" width="${w}" height="${222 - Y(h)}" fill="${fill}" stroke="#fff"/>`;
      return [
        `<path d="M42 14V222H352" fill="none" stroke="#343a40" stroke-width="1.4"/>`, note(46, 12, 'h, кДж/кг', '#343a40'),
        [1000, 2000, 3000].map(v => `<path d="M42 ${Y(v)}H352" stroke="#dee2e6" stroke-dasharray="2 3"/>${note(38, Y(v) + 4, v, '#adb5bd', 'end')}`).join(''),
        `${bar(48, 36, 135, '#1c7ed6')}${note(66, Y(135) - 4, '135', C.water, 'middle')}`,
        p('boiler', `${bar(96, 92, 135, '#adb5bd')}${note(142, Y(3475) - 4, '3475', C.steam, 'middle')}`),
        p('work', `${bar(96, 92, 3475, '#f59f00').replace(/y="[^"]+" width="92" height="[^"]+"/, `y="${Y(3475)}" width="92" height="${Y(2250) - Y(3475)}"`)}<text x="142" y="${Y(2860) - 2}" class="sc-l" text-anchor="middle" fill="#fff">работа</text><text x="142" y="${Y(2860) + 12}" class="sc-l" text-anchor="middle" fill="#fff">1225</text>`),
        p('cond', `<rect x="96" y="${Y(2250)}" width="92" height="${Y(135) - Y(2250)}" fill="#15aabf" stroke="#fff"/><text x="142" y="${Y(1200) - 6}" class="sc-l" text-anchor="middle" fill="#fff">уйдёт в</text><text x="142" y="${Y(1200) + 8}" class="sc-l" text-anchor="middle" fill="#fff">конденсатор</text><text x="142" y="${Y(1200) + 22}" class="sc-l" text-anchor="middle" fill="#fff">2115</text>`),
        `<path d="M188 ${Y(2250)}H216" stroke="#343a40" stroke-dasharray="3 3"/>${bar(216, 40, 2250, '#ff8787')}${note(236, Y(2250) - 4, '2250', C.steam, 'middle')}`,
        `${bar(294, 40, 125, '#1c7ed6')}${note(314, Y(125) - 4, '125', C.water, 'middle')}`,
        note(66, 236, 'вода', '#495057', 'middle'), note(66, 248, 'в котёл', '#495057', 'middle'),
        note(142, 236, 'пар из котла', '#495057', 'middle'), note(142, 248, '(котёл дал 3340)', '#c92a2a', 'middle'),
        note(236, 236, 'пар после', '#495057', 'middle'), note(236, 248, 'турбины', '#495057', 'middle'),
        note(314, 236, 'вода после', '#495057', 'middle'), note(314, 248, 'конденсатора', '#495057', 'middle'),
        `<text x="8" y="270" class="sc-s" text-anchor="start">Серое — тепло, которое было в воде ещё до котла, его не считают.</text><text x="8" y="284" class="sc-s" text-anchor="start">КПД цикла = работа / что дал котёл = 1225 / 3340 ≈ 37%.</text>`
      ].join(''); }
  },

  effgain: {
    cap: 'КПД цикла (учебные числа). Что видно: горячее пар и глубже вакуум — выше КПД',
    h: 262,
    parts: { temp: 'Температура пара', vac: 'Давление в конденсаторе' },
    svg: hl => { const p = mk(hl);
      const Y = e => 190 - (e - 34) * 30;
      const chart = (x0, title, xs, pts, lbl, unit, color) => { const X = v => x0 + 14 + (v - xs[0]) / (xs[1] - xs[0]) * 130;
        return `<text x="${x0}" y="16" class="sc-l" text-anchor="start">${title}</text><path d="M${x0 + 8} 30V194H${x0 + 152}" fill="none" stroke="#343a40" stroke-width="1.4"/>`
          + [35, 36, 37, 38].map(e => `<path d="M${x0 + 8} ${Y(e)}H${x0 + 152}" stroke="#dee2e6" stroke-dasharray="2 3"/>${note(x0 + 4, Y(e) + 4, e + '%', '#868e96', 'end')}`).join('')
          + `<path d="M${pts.map(([v, e]) => `${X(v)} ${Y(e)}`).join('L')}" fill="none" stroke="${color}" stroke-width="3"/>`
          + pts.map(([v, e]) => `<circle cx="${X(v)}" cy="${Y(e)}" r="3.5" fill="${color}"/>${note(X(v), 208, v, '#495057', 'middle')}`).join('')
          + note(x0 + 152, 222, unit, '#343a40', 'end') + lbl; };
      return [
        p('temp', chart(28, 'Пар горячее →', [450, 600], [[450, 35.2], [500, 36.2], [540, 37], [600, 38.1]], note(110, 54, '+50 °C ≈ +1%', C.steam, 'middle'), 'пар на входе, °C', C.steam)),
        p('vac', chart(206, 'Вакуум глубже →', [3, 10], [[3, 37.4], [4, 37], [6, 36.2], [8, 35.5], [10, 34.9]], note(300, 54, '+1 кПа ≈ −0,4%', C.water, 'middle'), 'в конденсаторе, кПа', C.water)),
        `<text x="8" y="242" class="sc-s" text-anchor="start">Слева вакуум 4 кПа, справа пар 540 °C; давление пара везде 10 МПа.</text><text x="8" y="256" class="sc-s" text-anchor="start">Меньше кПа справа — глубже вакуум: график идёт вверх влево.</text>`
      ].join(''); }
  },

  hs: {
    cap: 'h–s диаграмма: каждое состояние пара — точка. Что видно: работа турбины — это высота падения точки',
    h: 292,
    parts: { dome: 'Колокол', p1: 'Пар из котла', drop: 'Расширение в турбине' },
    svg: hl => { const p = mk(hl); const Y = h => 226 - h * 0.055;
      return [
        `<path d="M36 14V226H352" fill="none" stroke="#343a40" stroke-width="1.4"/>`,
        note(40, 14, 'h — энтальпия, кДж/кг (тепло в 1 кг)', '#343a40'), note(352, 242, 's — энтропия («размазанность» тепла)', '#343a40', 'end'),
        [1000, 2000, 3000].map(v => `<path d="M32 ${Y(v)}H352" stroke="#f1f3f5"/>${note(33, Y(v) + 4, v, '#adb5bd', 'end')}`).join(''),
        p('dome', `<path d="M50 222C100 160 140 110 180 90C210 75 240 58 268 58C296 58 322 84 346 118" fill="none" stroke="#7048e8" stroke-width="2.4"/>${note(150, 190, 'под колоколом:', '#7048e8', 'middle')}${note(150, 202, 'пар с каплями воды', '#7048e8', 'middle')}${note(346, 34, 'над ним: сухой', '#7048e8', 'end')}${note(346, 46, 'перегретый пар', '#7048e8', 'end')}`),
        `<path d="M110 92C150 68 178 46 200 ${Y(3475)}S260 18 300 12" fill="none" stroke="#e03131" stroke-width="1.2" stroke-dasharray="4 3"/>${note(106, 100, '10 МПа', C.steam, 'end')}`,
        `<path d="M150 146C180 126 200 112 218 ${Y(2250)}S300 70 346 56" fill="none" stroke="#1c7ed6" stroke-width="1.2" stroke-dasharray="4 3"/>${note(146, 154, '4 кПа', C.water, 'end')}`,
        p('p1', `<circle cx="200" cy="${Y(3475)}" r="5" fill="${C.steam}"/>${note(192, Y(3475) + 4, '1: из котла, 3475', C.steam, 'end')}`),
        p('drop', `<path d="M200 ${Y(3475)}V${Y(2120)}" stroke="#adb5bd" stroke-width="1.6" stroke-dasharray="3 3"/><circle cx="200" cy="${Y(2120)}" r="3.5" fill="#adb5bd"/>${note(194, Y(2120) + 4, 'идеал: 2120', '#868e96', 'end')}<path d="M200 ${Y(3475)}L218 ${Y(2250)}" stroke="${C.power}" stroke-width="3" marker-end="url(#hsar)"/><defs><marker id="hsar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="${C.power}"/></marker></defs><circle cx="218" cy="${Y(2250)}" r="5" fill="${C.power}"/>${note(226, Y(2250) + 18, '2: после турбины, 2250', C.power)}${note(192, Y(2850), 'работа =', C.power, 'end')}${note(192, Y(2850) + 12, '3475 − 2250', C.power, 'end')}`),
        `<text x="8" y="268" class="sc-s" text-anchor="start">В идеальной турбине точка падает отвесно. В настоящей уходит вправо:</text><text x="8" y="282" class="sc-s" text-anchor="start">трение «размазывает» тепло, s растёт, и падение короче.</text>`
      ].join(''); }
  },

  exergy: {
    cap: 'Энергия и эксергия: где станция теряет тепло и где — возможность делать ток',
    h: 300,
    parts: { energy: 'Потери энергии', exergy: 'Потери эксергии' },
    svg: hl => { const p = mk(hl);
      const bars = (x, rows) => { let y = 40; return rows.map(([t, v, c]) => { const h = v * 2.2, r = `<rect x="${x}" y="${y}" width="56" height="${h}" fill="${c}" stroke="#fff" stroke-width="1"/>${h >= 12 ? `<text x="${x + 62}" y="${y + h / 2 + 4}" class="sc-s" text-anchor="start">${t} ${v}%</text>` : ''}`; y += h; return r; }).join(''); };
      return [
        p('energy', `<text x="8" y="20" class="sc-l" text-anchor="start">По энергии (теплу)</text>${bars(8, [['конденсатор', 52, '#15aabf'], ['дым и стенки', 7, '#adb5bd'], ['свои нужды', 3, '#868e96'], ['в сеть', 38, '#f59f00']])}`),
        p('exergy', `<text x="186" y="20" class="sc-l" text-anchor="start">По эксергии (работе)</text>${bars(186, [['горение', 30, '#e8590c'], ['теплообмен', 20, '#ff922b'], ['турбина', 6, '#74c0fc'], ['дым', 2, '#adb5bd'], ['конденсатор', 3, '#15aabf'], ['в сеть', 39, '#f59f00']])}`),
        `<text x="8" y="276" class="sc-s" text-anchor="start">По теплу больше всего уходит в конденсатор, но это тепло уже почти</text><text x="8" y="290" class="sc-s" text-anchor="start">ни на что не годно. Возможность делать ток теряется в топке и в котле.</text>`
      ].join(''); }
  },

  meters: {
    cap: 'Где на станции снимают показатели',
    h: 272,
    parts: { gas: '1 — расход газа', steam: '2 — давление и температура пара', flue: '3 — дым: температура и кислород', vac: '4 — вакуум', cool: '5 — температура охлаждающей воды', power: '6 — мощность и выработка', aux: '7 — собственные нужды' },
    svg: hl => {
      const base = SCHEMES.tps.svg(null).replace(/<g class="sc-part">/g, '<g class="sc-part" opacity=".55">').replace(/<path d="M8 240h18"[\s\S]*$/, '');
      const leg = ['1 газ или мазут', '2 пар', '3 дым', '4 вакуум', '5 охлаждение', '6 мощность', '7 свои нужды'].map((t, i) => `<text x="${8 + (i % 3) * 118}" y="${244 + Math.floor(i / 3) * 11}" class="sc-s" text-anchor="start">${t}</text>`).join('');
      const pts = [['gas', 36, 188, 1], ['steam', 150, 40, 2], ['flue', 50, 96, 3], ['vac', 252, 128, 4], ['cool', 264, 108, 5], ['power', 318, 30, 6], ['aux', 168, 218, 7]];
      return base + leg + pts.map(([id, x, y, n]) => `<g class="sc-part${hl ? (hl === id ? ' hl' : ' dim') : ''}"><circle cx="${x}" cy="${y}" r="9" fill="#c2255c" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">${n}</text></g>`).join('');
    }
  },

  mtable: {
    cap: 'Блок 200 МВт на газе при нагрузке 160 МВт: номинал, норматив и факт (учебные числа)',
    html: () => {
      const rows = [
        ['Мощность', 'МВт', '200', '160*', '160', '—'],
        ['Давление пара', 'МПа', '12,8', '12,8', '12,5', 'меньше работы'],
        ['Температура пара', '°C', '540', '540', '530', 'КПД ниже'],
        ['Вакуум (давление)', 'кПа', '4,0', '4,5', '6,0', '≈ +2% топлива'],
        ['Дым на выходе', '°C', '125', '120', '145', '≈ +1,5% топлива'],
        ['Кислород в дыме', '%', '2,0', '2,5', '5,0', 'лишний воздух'],
        ['КПД котла', '%', '93,0', '92,5', '91,0', 'потери в котле'],
        ['Собственные нужды', '%', '5,0', '5,5', '6,5', 'меньше в сеть'],
        ['Удельный расход', 'г у.т./кВт·ч', '310', '322', '335', '≈ +4% газа'],
      ];
      return `<div class="mt-wrap"><table class="mt"><thead><tr><th>Показатель</th><th>Номинал</th><th>Норматив</th><th>Факт</th></tr></thead><tbody>${rows.map(([t, u, n, nr, f, w]) => `<tr><td><b>${t}</b><small>${u}</small></td><td>${n}</td><td>${nr}</td><td class="${w === '—' ? '' : 'mt-bad'}">${f}${w === '—' ? '' : `<small>${w}</small>`}</td></tr>`).join('')}</tbody></table><p class="small muted">* Норматив мощности — задание диспетчера. Номинал — при полной мощности по паспорту, норматив — сколько должно быть при нынешних нагрузке и погоде, факт — что показали приборы.</p></div>`;
    }
  },

  ut: {
    cap: 'Что видно: разные топлива пересчитывают в одни единицы по тому, сколько тепла они дают',
    h: 220,
    parts: {},
    svg: () => {
      const rows = [['1 кг угля', 25, '#495057'], ['1 кг эталона: 29,3 МДж', 29.3, '#2f9e44'], ['1 м³ природного газа', 33.5, '#fab005'], ['1 кг мазута', 40, '#343a40']];
      return `<text x="8" y="12" class="sc-l" text-anchor="start">Тепло при сгорании, МДж → в килограммах эталона</text>` + rows.map(([t, v, c], i) => { const y = 24 + i * 40; return `<text x="8" y="${y + 10}" class="sc-n" text-anchor="start">${t}</text><rect x="8" y="${y + 15}" width="${v * 6.2}" height="14" rx="4" fill="${c}"/><text x="${14 + v * 6.2}" y="${y + 26}" class="sc-l" text-anchor="start">${String(v).replace('.', ',')} МДж = ${(v / 29.3).toFixed(2).replace('.', ',')}</text>`; }).join('') +
        `<path d="M${8 + 29.3 * 6.2} 20V186" stroke="#2f9e44" stroke-width="1.5" stroke-dasharray="4 3"/><text x="8" y="206" class="sc-s" text-anchor="start">Тепло топлива / 29,3 МДж = сколько это эталонных килограммов.</text>`;
    }
  },

  pressure: {
    cap: 'Что видно: турбину крутит перепад давлений, а вакуум за ней делает перепад больше',
    h: 286,
    parts: { boiler: 'Котёл', turbine: 'Турбина', cond: 'Конденсатор', shrink: 'Пар становится водой' },
    svg: hl => { const p = mk(hl); return [
      p('boiler', `${box(6, 40, 78, 70, 'Котёл', '', '#fff4e6')}${note(45, 124, '10 МПа', '#c92a2a', 'middle')}${note(45, 136, '= 100 атмосфер', '#c92a2a', 'middle')}${note(45, 148, 'пар 540 °C', '#c92a2a', 'middle')}`),
      pipe('M84 60H110', C.steam),
      p('turbine', `<path d="M110 44L224 24V112L110 92Z" fill="#e7f5ff" stroke="#343a40" stroke-width="1.6"/><text x="167" y="64" text-anchor="middle" class="sc-l">Турбина</text>${note(167, 80, 'давление падает,', '#495057', 'middle')}${note(167, 92, 'пар толкает лопатки', '#495057', 'middle')}<path d="M118 132H216" stroke="#343a40" stroke-width="1.6" marker-end="url(#scar)"/><defs><marker id="scar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#343a40"/></marker></defs>${note(167, 148, 'давление: высокое → низкое', '#343a40', 'middle')}`),
      pipe('M224 68H246', C.steam, true, 3),
      p('cond', `${box(246, 40, 108, 70, 'Конденсатор', '', '#e3fafc')}<path d="M256 90h88M256 98h88" stroke="${C.cool}" stroke-width="2"/>${note(300, 124, '4 кПа — в 25 раз', C.water, 'middle')}${note(300, 136, 'меньше атмосферы', C.water, 'middle')}${note(300, 148, 'пар → вода при 29 °C', C.water, 'middle')}`),
      p('shrink', `<rect x="20" y="176" width="120" height="70" rx="6" fill="#fff5f5" stroke="${C.steam}" stroke-width="1.4" stroke-dasharray="4 3"/>${note(80, 196, '1 кг пара при 4 кПа', C.steam, 'middle')}${note(80, 210, 'занимает ≈ 35 м³', C.steam, 'middle')}${note(80, 224, '(как комната)', C.steam, 'middle')}<path d="M150 211H196" stroke="#343a40" stroke-width="2" marker-end="url(#scar)"/>${note(173, 204, 'холодные', '#495057', 'middle')}${note(173, 228, 'трубки', '#495057', 'middle')}<rect x="206" y="196" width="26" height="30" rx="3" fill="#d0ebff" stroke="${C.water}" stroke-width="1.4"/>${note(244, 206, '1 литр воды', C.water)}${note(244, 220, 'в 35 000 раз', C.water)}${note(244, 234, 'меньше места', C.water)}`),
      `<text x="8" y="266" class="sc-s" text-anchor="start">Пар исчезает на трубках, освобождая место, — так и получается вакуум.</text><text x="8" y="280" class="sc-s" text-anchor="start">Насос откачивает только воздух, который просочился внутрь.</text>`
    ].join(''); }
  },

  fuelcost: {
    cap: 'Что видно: чем выше КПД, тем меньше топлива на каждый киловатт-час',
    h: 200,
    parts: {},
    svg: () => {
      const rows = [['Старый паровой блок, КПД 35%', 350], ['Современный паровой, КПД 41%', 300], ['ТЭЦ зимой (с учётом тепла)', 250], ['ПГУ, КПД 56%', 220]];
      return `<text x="8" y="12" class="sc-l" text-anchor="start">Граммов условного топлива на 1 кВт·ч</text>` + rows.map(([t, v], i) => { const y = 22 + i * 38; return `<text x="8" y="${y + 10}" class="sc-n" text-anchor="start">${t}</text><rect x="8" y="${y + 15}" width="${v * 0.8}" height="14" rx="4" fill="${i === 3 ? '#2f9e44' : '#e8590c'}"/><text x="${14 + v * 0.8}" y="${y + 26}" class="sc-l" text-anchor="start">${v} г</text>`; }).join('') +
        `<text x="8" y="190" class="sc-s" text-anchor="start">Меньше граммов — экономичнее. Удельный расход b ≈ 123 / КПД.</text>`;
    }
  }
};

export const SCHEME_IDS = Object.keys(SCHEMES);
export const schemeParts = id => SCHEMES[id]?.parts || {};

// ref — 'tps' или 'tps:boiler' (схема и подсвеченная деталь)
export function schemeHtml(ref, { caption = true, hide = '' } = {}) {
  if (!ref) return '';
  const [id, hl] = String(ref).split(':');
  const s = SCHEMES[id];
  if (!s) return '';
  const cap = hl && s.parts[hl] ? `На схеме подсвечено: ${s.parts[hl].toLowerCase()}` : s.cap;
  if (hide && cap.toLowerCase().replace(/ё/g, 'е').includes(String(hide).toLowerCase().replace(/ё/g, 'е'))) caption = false;
  if (s.html) return `<figure class="sc-fig sc-table">${s.html()}${caption ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  return `<figure class="sc-fig"><svg viewBox="0 0 360 ${s.h}" role="img" aria-label="${cap}">${s.svg(hl)}</svg>${caption ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
}
