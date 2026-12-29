// Данные «Планетария»: настоящие числа (округлённые) и красивые SVG-портреты планет.
// g — сила тяжести на поверхности относительно Земли (для газовых гигантов — на уровне облаков),
// year — длина года в земных годах, dist — среднее расстояние от Солнца, млн км, d — диаметр, км.

export const BODIES = [
  { id: 'sun', name: 'Солнце', kind: 'Звезда', d: 1392700, g: 28, color: ['#fff3b0', '#ffb703', '#fb5607'],
    facts: ['В Солнце поместилось бы около 1,3 миллиона таких планет, как Земля.', 'На Солнце приходится 99,8% массы всей Солнечной системы.', 'В центре Солнца около 15 миллионов градусов.'] },
  { id: 'mercury', name: 'Меркурий', kind: 'Каменная планета', d: 4879, g: 0.38, year: 0.241, dist: 58, color: ['#d9d4cf', '#9a948e', '#5f5954'],
    facts: ['Сутки на Меркурии (от рассвета до рассвета) длятся 176 земных суток — дольше, чем его год (88 суток).', 'Днём там +430 °C, а ночью −180 °C: воздуха почти нет, тепло не держится.'] },
  { id: 'venus', name: 'Венера', kind: 'Каменная планета', d: 12104, g: 0.91, year: 0.615, dist: 108, color: ['#fff1c1', '#e9c46a', '#b07d2b'],
    facts: ['Самая горячая планета: около +465 °C, горячее Меркурия, хотя дальше от Солнца. Толстая атмосфера держит тепло, как одеяло.', 'Венера вращается «задом наперёд»: Солнце там встаёт на западе.'] },
  { id: 'earth', name: 'Земля', kind: 'Каменная планета', d: 12756, g: 1, year: 1, dist: 150, color: ['#a8e6ff', '#2f80ed', '#123a7a'],
    facts: ['Единственная известная планета, где есть жизнь.', 'Свет от Солнца летит до Земли около 8 минут. Мы видим Солнце таким, каким оно было 8 минут назад.'] },
  { id: 'mars', name: 'Марс', kind: 'Каменная планета', d: 6792, g: 0.38, year: 1.881, dist: 228, color: ['#ffb38a', '#e2582b', '#8a2a12'],
    facts: ['Марс красный, потому что его грунт покрыт ржавчиной — оксидом железа.', 'Гора Олимп на Марсе высотой около 22 км — примерно в два с половиной раза выше Эвереста.', 'Закаты на Марсе голубоватые.'] },
  { id: 'jupiter', name: 'Юпитер', kind: 'Газовый гигант', d: 142984, g: 2.53, year: 11.86, dist: 778, color: ['#fbe3c4', '#d9a066', '#8d5a2b'],
    facts: ['Большое Красное Пятно — ураган больше всей Земли. Его наблюдают уже больше 150 лет.', 'Самые короткие сутки в Солнечной системе: меньше 10 часов.', 'У Юпитера больше 90 спутников.'] },
  { id: 'saturn', name: 'Сатурн', kind: 'Газовый гигант', d: 120536, g: 1.07, year: 29.46, dist: 1434, color: ['#fff0c2', '#e5c07b', '#a77d3c'],
    facts: ['Сатурн легче воды: в гигантской ванне он бы плавал.', 'Кольца Сатурна — миллиарды кусков льда и камня, от песчинки до дома.', 'У Сатурна больше сотни спутников — больше, чем у любой другой планеты.'] },
  { id: 'uranus', name: 'Уран', kind: 'Ледяной гигант', d: 51118, g: 0.89, year: 84.01, dist: 2871, color: ['#d8fbff', '#7fd8e6', '#3a99a8'],
    facts: ['Уран «лежит на боку»: его ось наклонена почти на 98 градусов.', 'Поэтому на полюсах Урана 42 года длится день, а потом 42 года ночь.'] },
  { id: 'neptune', name: 'Нептун', kind: 'Ледяной гигант', d: 49528, g: 1.14, year: 164.8, dist: 4495, color: ['#9fc3ff', '#3a6ff7', '#1b2f8a'],
    facts: ['Нептун сначала нашли «на кончике пера»: в 1846 году его место вычислили по формулам, а потом увидели в телескоп.', 'Самые сильные ветры в Солнечной системе: до 2000 км/ч.'] },
  { id: 'moon', name: 'Луна', kind: 'Спутник Земли', d: 3475, g: 0.165, color: ['#f4f4f4', '#bdbdbd', '#6e6e6e'],
    facts: ['Луна всегда повёрнута к Земле одной стороной.', 'Следы астронавтов на Луне сохранятся миллионы лет: там нет ветра и дождя.', 'Луна каждый год отодвигается от Земли примерно на 3,8 см.'] }
];
export const PLANETS = BODIES.filter(b => b.year);
export const body = id => BODIES.find(b => b.id === id);

// Свет летит 300 000 км в секунду: сколько минут он идёт от Солнца до планеты
export const lightMinutes = distMkm => distMkm * 1e6 / 299792.458 / 60;
// «Весы» на другой планете: масса та же, но тянет сильнее или слабее
export const weightOn = (kg, b) => Math.round(kg * b.g * 10) / 10;
// Возраст в годах этой планеты
export const ageOn = (years, b) => Math.round(years / b.year * 10) / 10;

// Портрет планеты: шар с объёмным градиентом и особыми приметами
export function planetSvg(id, size = 120, uid = id) {
  const b = body(id), [hi, mid, lo] = b.color, r = 50, g = `pg-${uid}`;
  const extra = {
    sun: `<circle cx="60" cy="60" r="58" fill="url(#${g}-glow)"/>`,
    earth: `<path d="M30 45c8-10 22-8 26 2s-6 12-2 20-10 14-18 6-14-18-6-28zM70 30c10 2 18 10 16 18s-12 4-16 10-10-2-8-12 2-18 8-16zM62 80c6-2 14 2 12 8s-10 6-14 2z" fill="#3fbf5f" opacity=".9"/><path d="M28 30c10-6 30-10 44-4" stroke="#fff" stroke-width="5" opacity=".55" fill="none" stroke-linecap="round"/>`,
    mars: `<ellipse cx="60" cy="16" rx="16" ry="5" fill="#fff" opacity=".85"/><circle cx="42" cy="58" r="7" fill="#8a2a12" opacity=".35"/><circle cx="72" cy="74" r="5" fill="#8a2a12" opacity=".35"/>`,
    jupiter: `<g opacity=".55"><path d="M12 42h96M10 56h100M12 70h96M18 84h84" stroke="#8d5a2b" stroke-width="6"/><path d="M14 49h92M12 63h96M16 77h88" stroke="#fff3df" stroke-width="3"/></g><ellipse cx="74" cy="74" rx="11" ry="6" fill="#c0392b"/>`,
    saturn: `<g opacity=".4"><path d="M14 48h92M12 62h96M16 76h88" stroke="#a77d3c" stroke-width="5"/></g>`,
    uranus: `<path d="M60 12v96" stroke="#fff" stroke-width="2" opacity=".25"/>`,
    neptune: `<ellipse cx="44" cy="52" rx="10" ry="6" fill="#132063" opacity=".6"/><path d="M24 76c18 4 40 4 66-2" stroke="#cfe0ff" stroke-width="3" opacity=".5" fill="none"/>`,
    moon: `<circle cx="42" cy="44" r="9" fill="#9e9e9e" opacity=".55"/><circle cx="72" cy="68" r="12" fill="#9e9e9e" opacity=".5"/><circle cx="54" cy="84" r="6" fill="#9e9e9e" opacity=".5"/><circle cx="80" cy="38" r="5" fill="#9e9e9e" opacity=".5"/>`,
    mercury: `<circle cx="40" cy="50" r="6" fill="#5f5954" opacity=".4"/><circle cx="70" cy="70" r="9" fill="#5f5954" opacity=".35"/><circle cx="66" cy="38" r="4" fill="#5f5954" opacity=".4"/>`,
    venus: `<path d="M16 50c20-8 50 8 88-2M14 70c26 6 56-8 92 2" stroke="#fff7d6" stroke-width="5" opacity=".5" fill="none"/>`
  }[id] || '';
  const ring = id === 'saturn';
  const vb = ring ? '-30 0 180 120' : '0 0 120 120';
  return `<svg class="planet-art" viewBox="${vb}" width="${size * (ring ? 1.5 : 1)}" height="${size}" role="img" aria-label="${b.name}">
    <defs><radialGradient id="${g}" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></radialGradient>
      <radialGradient id="${g}-glow" cx="50%" cy="50%" r="50%"><stop offset=".7" stop-color="#ffb703" stop-opacity=".0"/><stop offset="1" stop-color="#ffb703" stop-opacity=".5"/></radialGradient>
      <clipPath id="${g}-c"><circle cx="60" cy="60" r="${r}"/></clipPath></defs>
    ${ring ? `<ellipse cx="60" cy="62" rx="86" ry="20" fill="none" stroke="#d9c08c" stroke-width="9" opacity=".9"/><ellipse cx="60" cy="62" rx="72" ry="15" fill="none" stroke="#f3e2b3" stroke-width="5" opacity=".9"/>` : ''}
    ${id === 'sun' ? extra : ''}
    <circle cx="60" cy="60" r="${r}" fill="url(#${g})"/>
    <g clip-path="url(#${g}-c)">${id === 'sun' ? '' : extra}<circle cx="90" cy="88" r="62" fill="#000" opacity=".18"/></g>
    ${ring ? `<path d="M-26 62a86 20 0 0 0 172 0" fill="none" stroke="#d9c08c" stroke-width="9" opacity=".95"/><path d="M-12 62a72 15 0 0 0 144 0" fill="none" stroke="#f3e2b3" stroke-width="5"/>` : ''}
  </svg>`;
}
