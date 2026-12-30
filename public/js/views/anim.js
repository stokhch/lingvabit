// Анимированная теория: маленькие сцены, которые показывают идею раздела в движении.
// Чистые SVG + CSS-анимации (без JS-таймеров), поэтому плавно на телефоне и сами останавливаются
// при системной настройке «Уменьшить движение» (тогда виден первый кадр).
const INK = '#16302c';

const robot = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-22" y="-16" width="44" height="30" rx="8" fill="#0f8f7a" stroke="${INK}" stroke-width="3"/>
  <circle cx="-12" cy="16" r="7" fill="#495057" stroke="${INK}" stroke-width="3"/><circle cx="12" cy="16" r="7" fill="#495057" stroke="${INK}" stroke-width="3"/>
  <rect x="16" y="-8" width="10" height="12" rx="3" fill="#4f86f7" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="-8" cy="-4" r="3" fill="#fff"/><circle cx="4" cy="-4" r="3" fill="#fff"/></g>`;


// Эллипс-орбита для animateMotion (центр 160,85)
const ell = (rx, ry) => `M${160 - rx} 85a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
// Две спиральные ветви галактики из точек-звёзд; HOME — где примерно Солнце
const SPIRAL = (() => {
  let out = '', seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const arm of [0, Math.PI]) for (let i = 0; i < 60; i++) {
    const t = i / 60 * 4.2, r = 14 * Math.exp(0.42 * t) + rnd() * 6, a = t + arm + rnd() * 0.25;
    const x = 160 + r * Math.cos(a), y = 85 + r * Math.sin(a) * 0.75;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2.6 - i / 34 + rnd()).toFixed(2)}" fill="${rnd() < 0.3 ? '#cfe0ff' : rnd() < 0.5 ? '#e5dbff' : '#fff'}" opacity="${(0.95 - i / 90).toFixed(2)}"/>`;
  }
  return out;
})();
const HOME = [160 + 14 * Math.exp(0.42 * 3.2) * Math.cos(3.2), 85 + 14 * Math.exp(0.42 * 3.2) * Math.sin(3.2) * 0.75].map(v => v.toFixed(1));
const SPACE = `<defs><linearGradient id="an-heat"><stop offset="0" stop-color="#ff6b4a"/><stop offset=".5" stop-color="#ffd43b"/><stop offset="1" stop-color="#74c0fc"/></linearGradient></defs>
  <rect x="-10" y="-10" width="340" height="190" rx="12" fill="#0d1030"/>
  <g fill="#fff" opacity=".8"><circle cx="20" cy="20" r="1"/><circle cx="70" cy="140" r="1.2"/><circle cx="120" cy="18" r=".8"/><circle cx="300" cy="30" r="1.1"/><circle cx="250" cy="150" r=".9"/><circle cx="190" cy="10" r="1"/><circle cx="40" cy="160" r=".8"/><circle cx="310" cy="110" r="1"/><circle cx="96" cy="60" r=".7"/><circle cx="230" cy="40" r=".8"/></g>`;

const SCENES = {
  // ---------- тело человека: мягкий розовый фон ----------
  heartbeat: { cap: 'Сердце сжимается и толкает кровь: тук-тук около 80 раз в минуту', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#fff0f3"/>
    <path d="M10 140h70l10-20 14 34 14-52 14 38 10-20 178 0" fill="none" stroke="#e03131" stroke-width="3" stroke-dasharray="420" stroke-dashoffset="420"><animate attributeName="stroke-dashoffset" values="420;0" dur="2s" repeatCount="indefinite"/></path>
    <g transform="translate(160 56) scale(1.5)"><g><path d="M0 44C-52 10-30-28 0-6 30-28 52 10 0 44z" fill="#ff6b6b" stroke="${INK}" stroke-width="4"/><path d="M-22-6q6-12 16-12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><animateTransform attributeName="transform" type="scale" values="1;1.15;1;1.07;1;1" keyTimes="0;.1;.2;.3;.4;1" dur="0.8s" repeatCount="indefinite"/></g></g>
    ${[0, 1, 2, 3].map(i => `<circle r="6" fill="#fa5252" stroke="${INK}" stroke-width="1.5"><animateMotion dur="3s" begin="${i * 0.75}s" repeatCount="indefinite" path="M190 70C250 40 300 80 300 120"/></circle>`).join('')}` },
  breathe: { cap: 'Диафрагма опускается — вдох, поднимается — выдох', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#fff0f3"/>
    <path d="M160 14v40M160 54l-16 14M160 54l16 14" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
    <g transform="translate(160 60)"><g><path d="M-8 0c-40 0-54 50-48 86 4 10 26 10 40 2 6-4 8-10 8-18V4z" fill="#ffa8a8" stroke="${INK}" stroke-width="3"/><path d="M8 0c40 0 54 50 48 86-4 10-26 10-40 2-6-4-8-10-8-18V4z" fill="#ffa8a8" stroke="${INK}" stroke-width="3"/><animateTransform attributeName="transform" type="scale" values="1 1;1.12 1.06;1 1" dur="4s" repeatCount="indefinite"/></g></g>
    <path d="M90 160q70-30 140 0" fill="none" stroke="#e8590c" stroke-width="6" stroke-linecap="round"><animate attributeName="d" values="M90 156q70-34 140 0;M90 164q70-10 140 0;M90 156q70-34 140 0" dur="4s" repeatCount="indefinite"/></path>
    <text x="40" y="60" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="#1c7ed6">вдох<animate attributeName="opacity" values="1;0;1" dur="4s" repeatCount="indefinite"/></text><text x="250" y="60" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="#868e96" opacity="0">выдох<animate attributeName="opacity" values="0;1;0" dur="4s" repeatCount="indefinite"/></text>` },
  signal: { cap: 'Сигнал бежит по нейронам быстрее гоночной машины', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#f8f0fc"/>
    ${[[50, 90], [160, 70], [270, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#da77f2" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="7" fill="#862e9c"/><path d="M${x - 14} ${y - 14}l-12-14M${x - 18} ${y + 8}l-16 8M${x} ${y + 20}v16" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`).join('')}
    <path d="M70 90C100 90 120 70 140 70M180 70C210 70 230 96 250 96" stroke="${INK}" stroke-width="4" fill="none"/>
    <circle r="7" fill="#ffd43b" stroke="${INK}" stroke-width="2"><animateMotion dur="2s" repeatCount="indefinite" path="M50 90L70 90C100 90 120 70 140 70L180 70C210 70 230 96 250 96L270 96"/></circle>` },
  digest: { cap: 'Путь еды: рот → пищевод → желудок → кишечник', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#fff4e6"/>
    <path d="M60 20q20-14 40 0" stroke="${INK}" stroke-width="4" fill="#ffd8a8"/><path d="M80 24v46c-20 2-30 16-28 30 2 18 22 26 40 22 14-3 18-16 12-24-6-8-16-2-16-10V24" fill="#ffa8a8" stroke="${INK}" stroke-width="3"/>
    <path d="M120 120h160v14H140v14h140" fill="none" stroke="#ffc078" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>
    <circle r="7" fill="#51cf66" stroke="${INK}" stroke-width="2"><animateMotion dur="6s" repeatCount="indefinite" path="M80 22V70Q60 90 76 110Q100 118 120 120H280V134H140V148H280"/></circle>
    <text x="200" y="40" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="${INK}">от 1 до 3 дней</text>` },
  divide: { cap: 'Клетка делится на две — так растёт и чинится тело', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#fff0f3"/>
    <g><ellipse cx="160" cy="85" rx="50" ry="40" fill="#ffe3e3" stroke="${INK}" stroke-width="3"><animate attributeName="rx" values="50;90;50" dur="4s" repeatCount="indefinite"/></ellipse>
    <circle cy="85" r="14" fill="#da77f2" stroke="${INK}" stroke-width="3"><animate attributeName="cx" values="160;110;160" dur="4s" repeatCount="indefinite"/></circle>
    <circle cy="85" r="14" fill="#da77f2" stroke="${INK}" stroke-width="3"><animate attributeName="cx" values="160;210;160" dur="4s" repeatCount="indefinite"/></circle>
    <path d="M160 45v80" stroke="${INK}" stroke-width="3" stroke-dasharray="4 4" opacity="0"><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.35;.5;.6" dur="4s" repeatCount="indefinite"/></path></g>` },
  flex: { cap: 'Мышца сокращается и тянет кость — рука сгибается', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#fff0f3"/>
    <rect x="60" y="100" width="110" height="18" rx="9" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <g><rect x="160" y="100" width="100" height="16" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="268" cy="108" r="14" fill="#ffd8a8" stroke="${INK}" stroke-width="3"/><animateTransform attributeName="transform" type="rotate" values="0 165 108;-60 165 108;0 165 108" dur="3s" repeatCount="indefinite"/></g>
    <circle cx="165" cy="108" r="10" fill="#74c0fc" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="112" cy="90" rx="44" ry="10" fill="#ff6b6b" stroke="${INK}" stroke-width="3"><animate attributeName="ry" values="10;20;10" dur="3s" repeatCount="indefinite"/><animate attributeName="rx" values="44;36;44" dur="3s" repeatCount="indefinite"/></ellipse>` },
  // ---------- безопасность: светлый фон, анимации на SMIL ----------
  padlock: { cap: 'Длинный пароль — тысячи лет перебора, короткий — секунды', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#e7f5ff"/>
    <text x="70" y="40" text-anchor="middle" font-family="monospace" font-weight="700" font-size="16" fill="#e03131">123456</text>
    <path d="M52 90v-14a18 18 0 0 1 36 0v14" fill="none" stroke="${INK}" stroke-width="6"><animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -12;0 -12;0 0" keyTimes="0;.3;.4;.9;1" dur="3s" repeatCount="indefinite"/></path>
    <rect x="44" y="88" width="52" height="44" rx="8" fill="#ffa8a8" stroke="${INK}" stroke-width="4"/>
    <text x="70" y="158" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="14" fill="#e03131">взломан за 1 сек</text>
    <text x="230" y="40" text-anchor="middle" font-family="monospace" font-weight="700" font-size="13" fill="#2b8a3e">ЖукЕстСемьАрбузов!</text>
    <path d="M212 90v-14a18 18 0 0 1 36 0v14" fill="none" stroke="${INK}" stroke-width="6"/>
    <rect x="204" y="88" width="52" height="44" rx="8" fill="#b2f2bb" stroke="${INK}" stroke-width="4"/>
    <circle cx="230" cy="106" r="6" fill="${INK}"/>
    <g font-family="monospace" font-size="11" fill="#868e96"><text x="282" y="100">a?<animate attributeName="opacity" values="1;0;1" dur=".6s" repeatCount="indefinite"/></text><text x="282" y="118">z7<animate attributeName="opacity" values="0;1;0" dur=".6s" repeatCount="indefinite"/></text></g>
    <text x="230" y="158" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="14" fill="#2b8a3e">миллионы лет</text>` },
  hook: { cap: 'Фишинг: письмо-приманка ловит пароль на крючок', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#d0ebff"/><path d="M-10 60q40-10 80 0t80 0 80 0 80 0 80 0V190H-10z" fill="#74c0fc" opacity=".6"/>
    <g><animateTransform attributeName="transform" type="translate" values="0 0;0 10;0 0" dur="2.4s" repeatCount="indefinite"/>
      <path d="M160 -10v110a14 14 0 1 1-14-14" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <rect x="128" y="120" width="54" height="36" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M128 122l27 18 27-18" fill="none" stroke="${INK}" stroke-width="3"/>
      <text x="155" y="150" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="11" fill="#e03131">ПРИЗ!</text></g>
    <g><animateMotion dur="5s" repeatCount="indefinite" path="M20 110q50-30 90 -6q-40 30-90 6"/><ellipse rx="18" ry="10" fill="#ffd43b" stroke="${INK}" stroke-width="3"/><path d="M-18 0l-10-8v16z" fill="#ffd43b" stroke="${INK}" stroke-width="3"/><circle cx="9" cy="-2" r="2.5" fill="${INK}"/></g>
    <text x="260" y="50" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="${INK}">не клюй!</text>` },
  privacy: { cap: 'Каждый пост оставляет цифровой след', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#f3f0ff"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${40 + i * 48} ${130 - (i % 2) * 24})"><ellipse rx="10" ry="15" fill="#748ffc" opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="6s" begin="${i * 0.6}s" repeatCount="indefinite"/></ellipse></g>`).join('')}
    <text x="160" y="40" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="${INK}">фото · адрес · школа · геометка</text>` },
  defend: { cap: 'Обновления и антивирус не пускают вирусы', svg: `<rect x="-10" y="-10" width="340" height="190" fill="#ebfbee"/>
    <path d="M220 30l40 14v34c0 28-18 42-40 50-22-8-40-22-40-50V44z" fill="#4dabf7" stroke="${INK}" stroke-width="4"/><path d="M204 78l12 12 22-24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <g><animateMotion dur="2.4s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="spline" keySplines=".5 0 1 1;0 0 .5 1" path="M30 80H160"/>
      <circle r="16" fill="#94d82d" stroke="${INK}" stroke-width="3"/><path d="M0-16v-8M0 16v8M-16 0h-8M16 0h8M11-11l6-6M-11 11l-6 6M11 11l6 6M-11-11l-6-6" stroke="${INK}" stroke-width="3"/><circle cx="-5" cy="-3" r="2.5" fill="${INK}"/><circle cx="5" cy="-3" r="2.5" fill="${INK}"/></g>` },
  // ---------- астрономия: тёмный космос и звёзды ----------
  orbits: { cap: 'Планеты летят вокруг Солнца: чем дальше, тем длиннее год', svg: `${SPACE}
    <circle cx="160" cy="85" r="16" fill="#ffb703"/><circle cx="160" cy="85" r="24" fill="#ffb703" opacity=".25" class="an-pulse"/>
    <ellipse cx="160" cy="85" rx="48" ry="24" fill="none" stroke="#ffffff33"/><ellipse cx="160" cy="85" rx="86" ry="44" fill="none" stroke="#ffffff33"/><ellipse cx="160" cy="85" rx="128" ry="66" fill="none" stroke="#ffffff33"/>
    <g><circle r="5" fill="#e9c46a"/><animateMotion dur="4s" repeatCount="indefinite" path="${ell(48, 24)}"/></g>
    <g><circle r="7" fill="#2f80ed"/><circle r="7" fill="none" stroke="#3fbf5f" stroke-width="2" stroke-dasharray="4 5"/><animateMotion dur="7s" repeatCount="indefinite" begin="-2s" path="${ell(86, 44)}"/></g>
    <g><circle r="10" fill="#d9a066"/><path d="M-9 -3h18M-9 3h18" stroke="#8d5a2b" stroke-width="2"/><animateMotion dur="12s" repeatCount="indefinite" begin="-5s" path="${ell(128, 66)}"/></g>` },
  planets: { cap: 'Каменные планеты маленькие, а газовые гиганты огромные', svg: `${SPACE}
    <g class="an-pop p1"><circle cx="22" cy="100" r="4" fill="#9a948e"/></g>
    <g class="an-pop p2"><circle cx="40" cy="100" r="8" fill="#e9c46a"/></g>
    <g class="an-pop p3"><circle cx="64" cy="100" r="8.5" fill="#2f80ed"/></g>
    <g class="an-pop p4"><circle cx="86" cy="100" r="5.5" fill="#e2582b"/></g>
    <g class="an-pop p5"><circle cx="136" cy="100" r="40" fill="#d9a066"/><path d="M98 90h76M97 104h78M102 117h68" stroke="#8d5a2b" stroke-width="5" opacity=".5"/><ellipse cx="150" cy="112" rx="8" ry="4.5" fill="#c0392b"/></g>
    <g class="an-pop p6"><ellipse cx="226" cy="100" rx="52" ry="11" fill="none" stroke="#e9d39b" stroke-width="5"/><circle cx="226" cy="100" r="33" fill="#e5c07b"/><path d="M174 100a52 11 0 0 0 104 0" fill="none" stroke="#e9d39b" stroke-width="5"/></g>
    <g class="an-pop p7"><circle cx="290" cy="100" r="14" fill="#7fd8e6"/></g>
    <g class="an-pop p8"><circle cx="306" cy="132" r="13" fill="#3a6ff7"/></g>
    <text x="54" y="150" fill="#cfe0ff" font-family="Nunito,sans-serif" font-weight="800" font-size="12" text-anchor="middle">каменные</text>
    <text x="220" y="160" fill="#cfe0ff" font-family="Nunito,sans-serif" font-weight="800" font-size="12" text-anchor="middle">гиганты</text>` },
  phases: { cap: 'Луна отражает свет Солнца: мы видим то больше, то меньше освещённой части', svg: `${SPACE}
    <circle cx="20" cy="85" r="60" fill="#ffb703" opacity=".25"/><circle cx="-6" cy="85" r="34" fill="#ffb703"/>
    <path d="M60 85h40" stroke="#ffd43b" stroke-width="3" stroke-dasharray="6 6" class="an-dash"/>
    <circle cx="200" cy="85" r="46" fill="#3b3f58"/>
    <g class="an-moon"><circle cx="200" cy="85" r="46" fill="#f1f1f1"/></g>
    <circle cx="200" cy="85" r="46" fill="none" stroke="#ffffff44" stroke-width="2"/>
    <circle cx="184" cy="72" r="7" fill="#00000018"/><circle cx="214" cy="100" r="9" fill="#00000018"/>` },
  starlife: { cap: 'Цвет звезды — её температура: красные «холодные», голубые самые горячие', svg: `${SPACE}
    <g class="an-twinkle t1"><circle cx="54" cy="80" r="20" fill="#ff6b4a"/><circle cx="54" cy="80" r="30" fill="#ff6b4a" opacity=".25"/></g>
    <g class="an-twinkle t2"><circle cx="160" cy="80" r="24" fill="#ffd43b"/><circle cx="160" cy="80" r="35" fill="#ffd43b" opacity=".25"/></g>
    <g class="an-twinkle t3"><circle cx="266" cy="80" r="22" fill="#74c0fc"/><circle cx="266" cy="80" r="34" fill="#74c0fc" opacity=".3"/></g>
    <g font-family="Nunito,sans-serif" font-weight="800" font-size="12" fill="#e7f0ff" text-anchor="middle"><text x="54" y="138">~3000 °C</text><text x="160" y="138">~5500 °C</text><text x="266" y="138">10 000+ °C</text></g>
    <path d="M40 155h240" stroke="url(#an-heat)" stroke-width="6" stroke-linecap="round"/>` },
  galaxy: { cap: 'Млечный Путь — спираль из сотен миллиардов звёзд. Мы на одном из рукавов', svg: `${SPACE}
    <g class="an-spin">
      <ellipse cx="160" cy="85" rx="70" ry="52" fill="#b197fc" opacity=".12"/>
      ${SPIRAL}
      <circle cx="160" cy="85" r="10" fill="#fff3c4"/><circle cx="160" cy="85" r="18" fill="#ffe8a3" opacity=".35"/>
      <circle cx="${HOME[0]}" cy="${HOME[1]}" r="3.5" fill="#ffd43b" stroke="#fff" stroke-width="1"/>
    </g>
    <text x="250" y="160" font-family="Nunito,sans-serif" font-weight="800" font-size="12" fill="#ffd43b">• мы тут</text>` },
  rocket: { cap: 'Ракета отбрасывает вниз горячие газы и поэтому летит вверх', svg: `${SPACE}
    <rect x="0" y="150" width="320" height="20" fill="#2b2f45"/>
    <g class="an-rocket">
      <path d="M160 40c12 14 16 34 14 58h-28c-2-24 2-44 14-58z" fill="#f1f3f5" stroke="#16302c" stroke-width="3"/>
      <circle cx="160" cy="70" r="6" fill="#74c0fc" stroke="#16302c" stroke-width="2.5"/>
      <path d="M146 86l-10 16h12zM174 86l10 16h-12z" fill="#ff6b4a" stroke="#16302c" stroke-width="2.5"/>
      <g class="an-flame"><path d="M150 100c4 18 6 22 10 30 4-8 6-12 10-30z" fill="#ffb703"/><path d="M155 100c2 10 3 14 5 20 2-6 3-10 5-20z" fill="#fff3b0"/></g>
    </g>` },

  // почувствуй — реши — сделай: подсветка бегает по кругу
  cycle: { cap: 'Робот всё время повторяет: почувствуй → реши → сделай', svg: `
    <g font-family="Nunito,sans-serif" font-weight="900" font-size="15" text-anchor="middle">
      <g class="an-step s1"><circle cx="160" cy="40" r="30"/><text x="160" y="45">почувствуй</text></g>
      <g class="an-step s2"><circle cx="250" cy="130" r="30"/><text x="250" y="135">реши</text></g>
      <g class="an-step s3"><circle cx="70" cy="130" r="30"/><text x="70" y="135">сделай</text></g>
    </g>
    <path d="M192 52 Q240 70 245 98M220 140 Q160 170 100 140M75 98 Q85 60 128 48" stroke="${INK}" stroke-width="3" fill="none" stroke-dasharray="6 6" class="an-dash"/>` },
  // мигалка: светодиод и подсветка строк кода
  blink: { cap: 'loop() повторяется: включить, подождать, выключить, подождать', svg: `
    <g font-family="monospace" font-size="13">
      <rect x="6" y="14" width="222" height="140" rx="10" fill="#16302c"/>
      <text x="22" y="38" fill="#7ef0d4">void loop() {</text>
      <rect class="an-hl h1" x="11" y="46" width="212" height="20" rx="4"/><text x="32" y="60" fill="#fff">digitalWrite(13, HIGH);</text>
      <rect class="an-hl h2" x="11" y="68" width="212" height="20" rx="4"/><text x="32" y="82" fill="#fff">delay(1000);</text>
      <rect class="an-hl h3" x="11" y="90" width="212" height="20" rx="4"/><text x="32" y="104" fill="#fff">digitalWrite(13, LOW);</text>
      <rect class="an-hl h4" x="11" y="112" width="212" height="20" rx="4"/><text x="32" y="126" fill="#fff">delay(1000);</text>
      <text x="22" y="146" fill="#7ef0d4">}</text>
    </g>
    <path d="M262 120v30M282 120v30" stroke="${INK}" stroke-width="4"/>
    <circle class="an-glow" cx="272" cy="90" r="36" fill="#ffe066"/>
    <path d="M250 120v-30a22 22 0 0 1 44 0v30z" class="an-led" stroke="${INK}" stroke-width="4"/>` },
  // датчик расстояния: волны летят к стене и обратно
  sense: { cap: 'Датчик посылает звук и ловит эхо: чем быстрее эхо, тем ближе стена', svg: `
    <rect x="270" y="10" width="30" height="150" fill="#5b6475" rx="4"/>
    ${robot(60, 100)}
    <g class="an-wave"><path d="M92 80q8 12 0 24" stroke="#4f86f7" stroke-width="4" fill="none"/><path d="M100 74q12 18 0 36" stroke="#4f86f7" stroke-width="4" fill="none" opacity=".6"/></g>
    <g class="an-echo"><path d="M262 80q-8 12 0 24" stroke="#ff6a4d" stroke-width="4" fill="none"/></g>
    <text x="180" y="150" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="${INK}">d = 40 см</text>` },
  // моторы: колесо крутится, серво качается
  motor: { cap: 'Мотор крутится без остановки, а серво поворачивается на нужный угол', svg: `
    <g transform="translate(90 90)"><g class="an-spin">
      <circle r="48" fill="#495057" stroke="${INK}" stroke-width="4"/><circle r="30" fill="#adb5bd" stroke="${INK}" stroke-width="3"/>
      <path d="M0-30V30M-30 0H30M-21-21L21 21M21-21L-21 21" stroke="${INK}" stroke-width="4"/><circle r="7" fill="${INK}"/></g></g>
    <text x="90" y="166" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="14">analogWrite(5, 255)</text>
    <g transform="translate(240 110)"><rect x="-30" y="-10" width="60" height="40" rx="6" fill="#4f86f7" stroke="${INK}" stroke-width="3"/>
      <g class="an-servo"><rect x="-6" y="-70" width="12" height="66" rx="6" fill="#ffc94a" stroke="${INK}" stroke-width="3"/></g><circle r="8" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
    <text x="240" y="166" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="14">arm.write(0…180)</text>` },
  // умный робот: едет к стене, видит её и поворачивает
  smart: { cap: 'Если стена ближе 20 см — поворот, иначе — вперёд', svg: `
    <rect x="286" y="10" width="24" height="150" fill="#5b6475" rx="4"/>
    <g class="an-drive">${robot(0, 0)}</g>
    <text class="an-say" x="160" y="30" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="#e0742b">d &lt; 20 → turnLeft()</text>` },
  // нейросеть: сигналы бегут по слоям
  nn: { cap: 'Сигнал идёт от входа через скрытые слои к ответу. Толстые связи — большие веса', svg: (() => {
    const L = [[40, [40, 85, 130]], [140, [30, 70, 110, 150]], [230, [50, 90, 130]], [300, [70, 110]]];
    let lines = '', dots = '', k = 0;
    for (let i = 0; i < L.length - 1; i++) for (const y1 of L[i][1]) for (const y2 of L[i + 1][1]) {
      const w = ((y1 * 7 + y2 * 3) % 5) + 1;
      lines += `<path d="M${L[i][0]} ${y1}L${L[i + 1][0]} ${y2}" stroke="#adb5bd" stroke-width="${w * 0.8}"/>`;
      if (w > 3) dots += `<circle r="4" fill="#ffc94a" class="an-sig" style="--x1:${L[i][0]}px;--y1:${y1}px;--x2:${L[i + 1][0]}px;--y2:${y2}px;animation-delay:${i * 0.6 + (k++ % 3) * 0.15}s"/>`;
    }
    const nodes = L.map(([x, ys], i) => ys.map(y => `<circle cx="${x}" cy="${y}" r="11" fill="${i === 0 ? '#4f86f7' : i === L.length - 1 ? '#16a36a' : '#0f8f7a'}" stroke="${INK}" stroke-width="3"/>`).join('')).join('');
    return lines + dots + nodes + `<text x="300" y="150" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="13">ответ</text><text x="40" y="164" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="13">вход</text>`;
  })() },
  // обучение: примеры летят в модель, ответы сверяются
  learn: { cap: 'Пример → модель угадывает → сравниваем с подписью → модель чуть-чуть исправляется', svg: `
    <g class="an-card"><rect x="-26" y="-22" width="52" height="44" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/><text y="6" text-anchor="middle" font-size="22">🍎</text></g>
    <rect x="130" y="40" width="80" height="80" rx="16" fill="#0f8f7a" stroke="${INK}" stroke-width="4"/>
    <text x="170" y="86" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="#fff">модель</text>
    <g class="an-gear" transform="translate(170 52)"><circle r="7" fill="#ffc94a" stroke="${INK}" stroke-width="2"/></g>
    <g class="an-verdict" font-family="Nunito,sans-serif" font-weight="900" font-size="15"><text x="280" y="70" text-anchor="middle">«груша»?</text><text x="280" y="100" text-anchor="middle" fill="#e03131" class="v1">✗ это яблоко</text><text x="280" y="130" text-anchor="middle" fill="#16a36a" class="v2">✓ яблоко!</text></g>` },
  // чат-бот: слова появляются по одному
  chat: { cap: 'Чат-бот пишет ответ по одному слову: каждый раз угадывает следующее', svg: `
    <rect x="20" y="20" width="280" height="130" rx="16" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <g font-family="Nunito,sans-serif" font-weight="800" font-size="18">${['Небо', 'голубое,', 'потому', 'что', 'воздух', 'рассеивает', 'синий', 'свет.'].map((w, i) =>
      `<text class="an-tok" x="${[40, 96, 186, 254, 40, 120, 232, 40][i]}" y="${[60, 60, 60, 60, 92, 92, 92, 124][i]}" style="animation-delay:${i * 0.45}s">${w}</text>`).join('')}</g>
    <rect class="an-caret" x="36" y="134" width="10" height="4" fill="${INK}"/>` },
  // цикл: Бит повторяет шаг, счётчик растёт
  loop: { cap: 'Цикл повторяет одни и те же команды, пока не выполнит нужное число раз', svg: `
    <g font-family="monospace" font-size="15"><rect x="10" y="20" width="182" height="120" rx="10" fill="#16302c"/>
      <text x="26" y="50" fill="#7ef0d4">for i in range(3):</text><text x="44" y="78" fill="#fff">шаг()</text>
      <text x="26" y="120" fill="#ffc94a">i =</text>${[0, 1, 2].map(n => `<text class="an-cnt c${n}" x="62" y="120" fill="#ffc94a">${n}</text>`).join('')}</g>
    <path d="M200 120h120" stroke="#adb5bd" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
    <g class="an-step3"><circle cx="0" cy="0" r="14" fill="#0f8f7a" stroke="${INK}" stroke-width="3"/><circle cx="-4" cy="-3" r="2.5" fill="#fff"/><circle cx="4" cy="-3" r="2.5" fill="#fff"/></g>` },
  // условие: развилка
  branch: { cap: 'if проверяет условие: да — одна дорожка, нет — другая (else)', svg: `
    <path d="M40 90H140M140 90L240 40M140 90L240 140" stroke="#adb5bd" stroke-width="10" stroke-linecap="round" fill="none"/>
    <rect x="110" y="70" width="60" height="40" rx="8" fill="#ffc94a" stroke="${INK}" stroke-width="3"/><text x="140" y="96" text-anchor="middle" font-family="monospace" font-weight="700" font-size="15">if?</text>
    <text x="265" y="45" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="#16a36a">да</text><text x="265" y="145" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="#e03131">нет</text>
    <circle class="an-ball" r="10" fill="#4f86f7" stroke="${INK}" stroke-width="3"/>` },
  // переменная: в коробку кладут значение
  box: { cap: 'Переменная — коробочка с именем: score = 10 кладёт в неё 10', svg: `
    <path d="M110 80h100v70H110z" fill="#ffc94a" stroke="${INK}" stroke-width="4"/><path d="M110 80l-14-22h100l14 22" fill="#ffe066" stroke="${INK}" stroke-width="4"/>
    <text x="160" y="125" text-anchor="middle" font-family="monospace" font-weight="700" font-size="18">score</text>
    <text class="an-drop" x="160" y="0" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="28" fill="#4f86f7">10</text>` }
};

// Какая сцена у какого раздела
const BY_UNIT = {
  'body-cells': 'divide', 'body-heart': 'heartbeat', 'body-lungs': 'breathe', 'body-brain': 'signal', 'body-bones': 'flex', 'body-food': 'digest',
  'js-hello': 'box', 'js-if': 'branch', 'js-loops': 'loop',
  'safe-pass': 'padlock', 'safe-phish': 'hook', 'safe-data': 'privacy', 'safe-device': 'defend',
  'sky-sun': 'orbits', 'sky-planets': 'planets', 'sky-moon': 'phases', 'sky-stars': 'starlife', 'sky-galaxy': 'galaxy', 'sky-space': 'rocket',
  'rb-what': 'cycle', 'rb-blink': 'blink', 'rb-sense': 'sense', 'rb-move': 'motor', 'rb-smart': 'smart',
  'ai-learn': 'learn', 'ai-nn': 'nn', 'ai-chat': 'chat',
  'py-vars': 'box', 'py-if': 'branch', 'py-loops': 'loop'
};

export function animFor(unitId) {
  const s = SCENES[BY_UNIT[unitId]];
  if (!s) return '';
  return `<figure class="an-scene an-${BY_UNIT[unitId]}"><svg viewBox="0 0 320 170" role="img" aria-label="${s.cap}">${s.svg}</svg><figcaption>${s.cap}</figcaption></figure>`;
}
export const ANIM_UNITS = Object.keys(BY_UNIT);
