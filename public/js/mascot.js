// Бит — жучок-программист, маскот Лингвабита (рисунок оригинальный).
// Круглый бирюзовый жучок с антеннами-светодиодами: огоньки на концах меняют цвет вместе с настроением.
// В лапках — маленький цилиндр базы данных. Настроения: calm, happy, wow, oops, think, sleepy, sad.
const INK = '#16302c';
const LED = { calm: '#ffc94a', happy: '#ffc94a', wow: '#ffe066', oops: '#ff6a4d', think: '#7fd4ff', sleepy: '#8a9a96', sad: '#7fa7ff' };

// ---------- скины Бита (покупаются за монеты, заработанные учёбой) ----------
// Цвет: shell — панцирь, dark — узор на панцире, face — мордочка, chip — огоньки на спине.
export const SKINS = [
  { id: 'classic', title: 'Классика', price: 0, shell: '#0f8f7a', dark: '#0a6b5b', face: '#3cc7a8', chip: '#7ef0d4' },
  { id: 'lava', title: 'Лава', price: 40, shell: '#d9480f', dark: '#a33208', face: '#ff922b', chip: '#ffe066' },
  { id: 'space', title: 'Космос', price: 60, shell: '#5f3dc4', dark: '#432a8f', face: '#9775fa', chip: '#d0bfff' },
  { id: 'ocean', title: 'Океан', price: 60, shell: '#1864ab', dark: '#0f4a80', face: '#4dabf7', chip: '#a5d8ff' },
  { id: 'berry', title: 'Ягодка', price: 80, shell: '#c2255c', dark: '#8f1a44', face: '#f06595', chip: '#ffdeeb' },
  { id: 'candy', title: 'Леденец', price: 90, shell: '#f783ac', dark: '#d6336c', face: '#ffdeeb', chip: '#ffffff' },
  { id: 'night', title: 'Ночной режим', price: 100, shell: '#212529', dark: '#000000', face: '#495057', chip: '#69db7c' },
  { id: 'tiger', title: 'Тигрёнок', price: 110, shell: '#f76707', dark: '#1b1b1b', face: '#ffc078', chip: '#fff4e6' },
  { id: 'pixel', title: 'Пиксели', price: 130, shell: '#37b24d', dark: '#2b8a3e', face: '#8ce99a', chip: '#ffe066' },
  { id: 'robot', title: 'Робот', price: 140, shell: '#868e96', dark: '#495057', face: '#ced4da', chip: '#ff6b6b' },
  { id: 'dragon', title: 'Дракон', price: 160, shell: '#2f9e44', dark: '#1e6b2e', face: '#b2f2bb', chip: '#ffd43b' },
  { id: 'galaxy', title: 'Галактика', price: 180, shell: '#3b1f78', dark: '#1c0f3d', face: '#b197fc', chip: '#ffffff' },
  { id: 'gold', title: 'Золотой', price: 200, shell: '#e0a800', dark: '#b07f00', face: '#ffd43b', chip: '#fff3bf' },
  // редкие: не продаются, открываются серией заданий дня (daily.js)
  { id: 'aurora', title: 'Северное сияние', price: 0, rare: '3 дня заданий дня подряд', shell: '#3b5bdb', dark: '#0ca678', face: '#63e6be', chip: '#ffd43b' }
];
// Аксессуары рисуются поверх Бита в той же системе координат 200×200
export const ACCS = [
  { id: 'none', title: 'Без аксессуара', price: 0 },
  { id: 'glasses', title: 'Очки программиста', price: 30 },
  { id: 'cap', title: 'Кепка', price: 40 },
  { id: 'bow', title: 'Бабочка', price: 40 },
  { id: 'headphones', title: 'Наушники', price: 70 },
  { id: 'wizard', title: 'Шляпа волшебника', price: 120 },
  { id: 'scarf', title: 'Полосатый шарф', price: 50 },
  { id: 'cape', title: 'Плащ героя', price: 90 },
  { id: 'halo', title: 'Светящийся нимб', price: 150 },
  { id: 'crown', title: 'Корона', price: 250 },
  { id: 'medal', title: 'Медаль упорства', price: 0, rare: '7 дней заданий дня подряд' },
  { id: 'rocket', title: 'Ракетный ранец', price: 0, rare: '14 дней заданий дня подряд' }
];
let SKIN = SKINS[0], ACC = 'none';
export function setSkin(skin = {}) {
  SKIN = SKINS.find(x => x.id === skin.color) || SKINS[0];
  ACC = ACCS.some(a => a.id === skin.acc) ? skin.acc : 'none';
}
function accessory(id) {
  switch (id) {
    case 'glasses': return `<g fill="#ffffff33" stroke="${INK}" stroke-width="4"><rect x="68" y="78" width="32" height="24" rx="8"/><rect x="104" y="78" width="32" height="24" rx="8"/></g><path d="M100 88h4M68 86l-14-4M136 86l14-4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    case 'cap': return `<path d="M56 74C58 50 78 40 100 40s42 10 44 34z" fill="#e03131" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M138 72c16-2 28 2 34 8-12 2-24 0-34-2z" fill="#c92a2a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="40" r="5" fill="#ffd43b" stroke="${INK}" stroke-width="3"/>`;
    case 'bow': return `<path d="M100 128l-22-12v24zM100 128l22-12v24z" fill="#e03131" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="128" r="6" fill="#c92a2a" stroke="${INK}" stroke-width="3"/>`;
    case 'headphones': return `<path d="M40 104C40 54 68 34 100 34s60 20 60 70" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M40 104C40 54 68 34 100 34s60 20 60 70" fill="none" stroke="#495057" stroke-width="3" stroke-linecap="round"/><rect x="28" y="92" width="22" height="34" rx="9" fill="#4f86f7" stroke="${INK}" stroke-width="4"/><rect x="150" y="92" width="22" height="34" rx="9" fill="#4f86f7" stroke="${INK}" stroke-width="4"/>`;
    case 'wizard': return `<path d="M62 70L104 2l34 68z" fill="#5f3dc4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M50 72q50-16 100 0q-50 12-100 0z" fill="#432a8f" stroke="${INK}" stroke-width="4"/><path d="M100 30l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffd43b"/><circle cx="116" cy="54" r="3" fill="#ffd43b"/><circle cx="86" cy="50" r="2.5" fill="#fff"/>`;
    case 'scarf': return `<path d="M54 122q46 20 92 0l2 12q-48 22-96 0z" fill="#4dabf7" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M70 129l-2 11M86 133l-1 11M114 133l1 11M130 129l2 11" stroke="#fff" stroke-width="4"/><path d="M128 134l8 34 12-4-6-32z" fill="#4dabf7" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M131 148l9-2M134 160l9-2" stroke="#fff" stroke-width="4"/><path d="M136 168l-2 6M142 166l1 6M147 164l3 5" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'cape': return `<path d="M62 116q38 14 76 0" stroke="#a51111" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="100" cy="122" r="7" fill="#ffd43b" stroke="${INK}" stroke-width="3"/><path d="M100 117l1.5 3.3 3.5.4-2.6 2.4.7 3.5-3.1-1.8-3.1 1.8.7-3.5-2.6-2.4 3.5-.4z" fill="#e0a800"/>`;
    case 'halo': return `<ellipse cx="100" cy="36" rx="30" ry="8" fill="none" stroke="#ffe066" stroke-width="7" class="bit-glow"/><ellipse cx="100" cy="36" rx="30" ry="8" fill="none" stroke="#fff9db" stroke-width="2"/>`;
    case 'crown': return `<path d="M66 64l-4-30 20 16 18-26 18 26 20-16-4 30z" fill="#ffd43b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="52" r="5" fill="#e03131" stroke="${INK}" stroke-width="2.5"/><circle cx="80" cy="56" r="3.5" fill="#4f86f7"/><circle cx="120" cy="56" r="3.5" fill="#4f86f7"/>`;
    case 'medal': return `<path d="M86 116l14 22 14-22" fill="none" stroke="#e03131" stroke-width="7" stroke-linejoin="round"/><circle cx="100" cy="148" r="13" fill="#ffd43b" stroke="${INK}" stroke-width="4"/><path d="M100 140l2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8z" fill="#e0a800"/>`;
    case 'rocket': return `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M30 150l6 22 6-22z" fill="#ff922b"/><path d="M158 150l6 22 6-22z" fill="#ff922b"/><rect x="24" y="96" width="24" height="54" rx="10" fill="#adb5bd"/><rect x="152" y="96" width="24" height="54" rx="10" fill="#adb5bd"/></g><path d="M36 154l3 10 3-10zM164 154l3 10 3-10z" fill="#ffe066"/><rect x="24" y="110" width="24" height="8" fill="#e03131"/><rect x="152" y="110" width="24" height="8" fill="#e03131"/>`;
  }
  return '';
}

// Узор на панцире: у каждого скина свой рисунок, обрезанный по форме панциря.
const SHELL = 'M30 128C30 84 62 54 100 54s70 30 70 74c0 34-30 56-70 56S30 162 30 128z';
let uidN = 0;
const star = (x, y, r, c = '#fff', o = 1) => `<path d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}z" fill="${c}" opacity="${o}"/>`;
function shellArt(K, u) {
  const g = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}${u}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  switch (K.id) {
    case 'lava': return { fill: `url(#lv${u})`, defs: g('lv', [[0, '#ff922b'], [.5, K.shell], [1, '#7a1f02']]),
      art: `<path d="M40 120l16 14-6 16 18 10M70 176l10-18 16 4 6-14M160 120l-14 16 8 14-16 12M130 178l-8-16 10-10" stroke="#ffe066" stroke-width="4" fill="none" stroke-linejoin="round" class="bit-glow"/><path d="M40 120l16 14-6 16 18 10M160 120l-14 16 8 14-16 12" stroke="#fff3bf" stroke-width="1.5" fill="none"/><circle cx="62" cy="168" r="3" fill="#ffe066"/><circle cx="142" cy="166" r="2.5" fill="#ffe066"/>` };
    case 'space': return { fill: `url(#sp${u})`, defs: `<radialGradient id="sp${u}" cx=".3" cy=".8" r=".9"><stop offset="0" stop-color="#9775fa"/><stop offset=".55" stop-color="${K.shell}"/><stop offset="1" stop-color="#1c1240"/></radialGradient>`,
      art: `${star(52, 138, 4)}${star(150, 150, 5, '#ffe066')}${star(70, 172, 3)}${star(136, 176, 3.5)}<circle cx="44" cy="156" r="1.6" fill="#fff"/><circle cx="160" cy="132" r="1.6" fill="#fff"/><circle cx="118" cy="168" r="1.4" fill="#fff"/><circle cx="80" cy="150" r="7" fill="#ff922b"/><ellipse cx="80" cy="150" rx="13" ry="3.5" fill="none" stroke="#ffd8a8" stroke-width="2" transform="rotate(-20 80 150)"/>` };
    case 'ocean': return { fill: `url(#oc${u})`, defs: g('oc', [[0, '#4dabf7'], [.6, K.shell], [1, '#0b2f55']]),
      art: `<path d="M28 140q12-8 24 0t24 0t24 0t24 0t24 0t24 0M28 158q12-8 24 0t24 0t24 0t24 0t24 0t24 0M28 176q12-8 24 0t24 0t24 0t24 0t24 0t24 0" stroke="#a5d8ff" stroke-width="3" fill="none" opacity=".7"/><circle cx="60" cy="130" r="4" fill="none" stroke="#e7f5ff" stroke-width="2"/><circle cx="68" cy="122" r="2.5" fill="none" stroke="#e7f5ff" stroke-width="1.6"/><circle cx="146" cy="134" r="3.5" fill="none" stroke="#e7f5ff" stroke-width="2"/>` };
    case 'berry': return { fill: K.shell, defs: '',
      art: [[50, 140], [70, 150], [56, 164], [80, 172], [150, 140], [130, 150], [144, 164], [120, 172], [64, 132], [136, 132], [90, 160], [110, 160]].map(([x, y]) => `<path d="M${x} ${y - 4}q3 4 0 8q-3-4 0-8z" fill="#ffe066" stroke="#8f1a44" stroke-width=".8"/>`).join('') };
    case 'candy': return { fill: K.shell, defs: `<pattern id="cd${u}" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="9" height="18" fill="#fff" opacity=".75"/></pattern>`,
      art: `<rect x="20" y="50" width="160" height="140" fill="url(#cd${u})"/><path d="M40 118q60 20 120 0" stroke="#fff" stroke-width="5" fill="none" opacity=".5"/>` };
    case 'night': return { fill: K.shell, defs: '',
      art: `<g stroke="#69db7c" stroke-width="2.5" fill="none" class="bit-glow"><path d="M40 138h18l8 10h14M38 160h22l10 12M160 138h-18l-8 10h-14M162 160h-22l-10 12M86 178v-14h-10"/></g><g fill="#69db7c"><circle cx="80" cy="148" r="3.5"/><circle cx="70" cy="172" r="3.5"/><circle cx="120" cy="148" r="3.5"/><circle cx="130" cy="172" r="3.5"/><circle cx="76" cy="164" r="3"/></g>` };
    case 'tiger': return { fill: K.shell, defs: '',
      art: `<g fill="${K.dark}"><path d="M30 130q16 2 26 12q-14-2-26 2z"/><path d="M34 158q18-2 30 10q-16 0-28 6z"/><path d="M58 182q10-10 22-8q-8 6-12 14z"/><path d="M170 130q-16 2-26 12q14-2 26 2z"/><path d="M166 158q-18-2-30 10q16 0 28 6z"/><path d="M142 182q-10-10-22-8q8 6 12 14z"/></g>` };
    case 'pixel': return { fill: K.shell, defs: `<pattern id="px${u}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#2b8a3e"/><rect x="8" y="8" width="8" height="8" fill="#51cf66"/></pattern>`,
      art: `<rect x="20" y="110" width="160" height="80" fill="url(#px${u})" opacity=".8"/><rect x="48" y="140" width="8" height="8" fill="#ffe066"/><rect x="144" y="156" width="8" height="8" fill="#ffe066"/><rect x="64" y="168" width="8" height="8" fill="#fff"/>` };
    case 'robot': return { fill: `url(#rb${u})`, defs: g('rb', [[0, '#dee2e6'], [.45, K.shell], [1, '#343a40']], 1, 1),
      art: `<path d="M36 140h128M44 166h112" stroke="#343a40" stroke-width="2.5" opacity=".7"/>${[[46, 132], [154, 132], [52, 152], [148, 152], [64, 176], [136, 176]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#f1f3f5" stroke="#343a40" stroke-width="1.5"/>`).join('')}<rect x="66" y="145" width="20" height="12" rx="2" fill="#212529"/><path d="M69 151h4l2-3 3 6 2-3h3" stroke="#ff6b6b" stroke-width="1.6" fill="none"/>` };
    case 'dragon': return { fill: K.shell, defs: `<pattern id="dr${u}" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M0 10q7-12 14 0" fill="none" stroke="#1e6b2e" stroke-width="2"/><path d="M-7 5q7-12 14 0M7 5q7-12 14 0" fill="none" stroke="#69db7c" stroke-width="1.4" opacity=".6"/></pattern>`,
      art: `<rect x="20" y="100" width="160" height="90" fill="url(#dr${u})"/><path d="M100 122l-7 10 7 6 7-6zM100 144l-6 9 6 5 6-5zM100 164l-5 8 5 4 5-4z" fill="#ffd43b" stroke="#16302c" stroke-width="2" stroke-linejoin="round"/>` };
    case 'galaxy': return { fill: `url(#gx${u})`, defs: `<radialGradient id="gx${u}" cx=".7" cy=".85" r=".8"><stop offset="0" stop-color="#f783ac"/><stop offset=".35" stop-color="#7048e8"/><stop offset=".7" stop-color="${K.shell}"/><stop offset="1" stop-color="#0b0620"/></radialGradient>`,
      art: `<path d="M38 170q40-40 124-34" stroke="#e5dbff" stroke-width="10" fill="none" opacity=".25"/><path d="M42 168q40-36 118-30" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/><g class="bit-twinkle">${star(56, 140, 5)}${star(146, 170, 4.5, '#ffd8f0')}${star(120, 140, 3)}</g>${[[44, 156], [72, 178], [96, 150], [158, 140], [132, 182], [84, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join('')}` };
    case 'gold': return { fill: `url(#gd${u})`, defs: g('gd', [[0, '#fff3bf'], [.35, '#ffd43b'], [.6, K.shell], [1, '#8a5d00']], 1, 1) + `<linearGradient id="gs${u}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
      art: `<rect class="bit-shine" x="-40" y="40" width="40" height="160" fill="url(#gs${u})" transform="skewX(-20)"/>${star(54, 142, 5)}${star(148, 160, 4)}${star(128, 178, 3)}` };
    case 'aurora': return { fill: `url(#au${u})`, defs: g('au', [[0, '#3b5bdb'], [.4, '#4c6ef5'], [.7, '#12b886'], [1, '#7048e8']]),
      art: `<path d="M28 136q30-14 50 0t50 0t50 0" stroke="#63e6be" stroke-width="7" fill="none" opacity=".55"/><path d="M28 156q30-14 50 0t50 0t50 0" stroke="#d0bfff" stroke-width="6" fill="none" opacity=".45"/><path d="M28 174q30-12 50 0t50 0t50 0" stroke="#96f2d7" stroke-width="5" fill="none" opacity=".4"/>${star(60, 128, 3)}${star(140, 128, 3)}` };
  }
  return { fill: K.shell, defs: '', art: '' };
}
// Аксессуары, которые рисуются позади Бита
function accessoryBack(id) {
  if (id === 'cape') return `<path d="M60 90Q4 140 10 188h180q6-48-50-98z" fill="#e03131" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M28 182q6-44 34-80M172 182q-6-44-34-80" stroke="#a51111" stroke-width="3" fill="none"/>`;
  return '';
}

// skin — необязательный { color, acc }: показать Бита в другом скине (для витрины магазина)
export function bit(mood = 'calm', size = 140, cls = '', skin = null) {
  const K = skin ? SKINS.find(x => x.id === skin.color) || SKINS[0] : SKIN;
  const acc = skin ? skin.acc || 'none' : ACC;
  const led = LED[mood] || LED.calm;
  const u = 'b' + (++uidN), A = shellArt(K, u);
  const eyes = {
    happy: `<path d="M76 92q8-9 16 0M108 92q8-9 16 0" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    sleepy: `<path d="M76 94q8 5 16 0M108 94q8 5 16 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    wow: `<circle cx="84" cy="90" r="11" fill="#fff"/><circle cx="116" cy="90" r="11" fill="#fff"/><circle cx="84" cy="91" r="7" fill="${INK}"/><circle cx="116" cy="91" r="7" fill="${INK}"/><circle cx="87" cy="87" r="2.6" fill="#fff"/><circle cx="119" cy="87" r="2.6" fill="#fff"/>`,
    oops: `<path d="M77 84l14 7-14 7M123 84l-14 7 14 7" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M134 70q5 8 0 12q-5-4 0-12z" fill="#7fd4ff"/>`,
    think: `<circle cx="84" cy="90" r="9" fill="#fff"/><circle cx="116" cy="90" r="9" fill="#fff"/><circle cx="88" cy="86" r="5" fill="${INK}"/><circle cx="120" cy="86" r="5" fill="${INK}"/><path d="M106 74l18-4" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
    sad: `<path d="M73 86l16-6M127 86l-16-6" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><circle cx="84" cy="93" r="6" fill="${INK}"/><circle cx="116" cy="93" r="6" fill="${INK}"/><path d="M78 102q-3 6 0 9q3-3 0-9z" fill="#7fd4ff"/>`
  }[mood] || `<circle cx="84" cy="90" r="9" fill="#fff"/><circle cx="116" cy="90" r="9" fill="#fff"/><circle cx="85" cy="91" r="5.5" fill="${INK}"/><circle cx="117" cy="91" r="5.5" fill="${INK}"/><circle cx="87" cy="89" r="1.8" fill="#fff"/><circle cx="119" cy="89" r="1.8" fill="#fff"/>`;
  const mouth = {
    happy: `<path d="M88 106q12 14 24 0z" fill="${INK}"/><path d="M93 111q7 5 14 0" fill="#ff8a7a"/>`,
    wow: `<ellipse cx="100" cy="112" rx="7" ry="8" fill="${INK}"/><ellipse cx="100" cy="115" rx="4" ry="2.5" fill="#ff8a7a"/>`,
    oops: `<path d="M88 112q4-5 8 0t8 0t8 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    think: `<path d="M94 110h14" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
    sleepy: `<ellipse cx="100" cy="110" rx="4" ry="3" fill="${INK}"/>`,
    sad: `<path d="M90 114q10-8 20 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
  }[mood] || `<path d="M91 106q9 8 18 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  const legs = [[40, 128, 22, 138], [38, 148, 20, 160], [46, 166, 32, 180], [160, 128, 178, 138], [162, 148, 180, 160], [154, 166, 168, 180]]
    .map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join('');
  const zz = mood === 'sleepy' ? `<text x="140" y="44" font-size="20" font-weight="900" fill="${INK}" opacity=".55" font-family="Nunito,sans-serif">z</text><text x="154" y="30" font-size="14" font-weight="900" fill="${INK}" opacity=".4" font-family="Nunito,sans-serif">z</text>` : '';
  return `<svg class="bit bit-${mood} ${cls}" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="Бит">
  <defs><clipPath id="cl${u}"><path d="${SHELL}"/></clipPath>${A.defs}</defs>
  <ellipse cx="100" cy="188" rx="58" ry="7" fill="${INK}" opacity=".14"/>
  ${accessoryBack(acc)}
  ${legs}
  <g class="bit-ant">
    <path d="M84 52Q74 26 58 20" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M116 52Q126 26 142 20" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <circle class="bit-led" cx="57" cy="19" r="9" fill="${led}" stroke="${INK}" stroke-width="3"/>
    <circle class="bit-led" cx="143" cy="19" r="9" fill="${led}" stroke="${INK}" stroke-width="3"/>
    <circle cx="54" cy="16" r="2.6" fill="#fff" opacity=".8"/><circle cx="140" cy="16" r="2.6" fill="#fff" opacity=".8"/>
  </g>
  <path d="${SHELL}" fill="${A.fill}" data-shell="${K.shell}"/>
  <g clip-path="url(#cl${u})">${A.art}</g>
  <path d="${SHELL}" fill="none" stroke="${INK}" stroke-width="4.5"/>
  <path d="M100 120v62" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <path d="M46 140q6 22 30 32M154 140q-6 22-30 32" stroke="${K.dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="56" y="146" width="7" height="7" rx="1.5" fill="${K.chip}"/><rect x="66" y="156" width="7" height="7" rx="1.5" fill="${K.chip}" opacity=".6"/>
  <rect x="137" y="146" width="7" height="7" rx="1.5" fill="${K.chip}" opacity=".6"/>
  <path d="M48 104C48 76 72 60 100 60s52 16 52 44c0 18-22 26-52 26s-52-8-52-26z" fill="${K.face}" stroke="${INK}" stroke-width="4"/>
  <path d="M62 82q10-14 30-17" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>
  <ellipse cx="68" cy="108" rx="8" ry="5" fill="#ff8a7a" opacity=".55"/><ellipse cx="132" cy="108" rx="8" ry="5" fill="#ff8a7a" opacity=".55"/>
  <g class="bit-eyes" style="--bd:-${(Math.random() * 4).toFixed(2)}s">${eyes}</g>${mouth}
  <g class="bit-db" transform="translate(128 124)">${held()}</g>
  <ellipse cx="128" cy="152" rx="9" ry="7" fill="${K.face}" stroke="${INK}" stroke-width="3.5"/>
  ${accessory(acc)}
  ${zz}
</svg>`;
}

// ---------- что Бит держит в лапках: у каждой тропы своё ----------
let TOPIC = 'pg';
export function setTopic(id) { TOPIC = id || 'pg'; }
const HELD = {
  scope: `<g transform="rotate(-35 15 25)"><rect x="-4" y="16" width="36" height="13" rx="4" fill="#4f86f7" stroke="${INK}" stroke-width="3.2"/><rect x="30" y="13" width="8" height="19" rx="2" fill="#ffc94a" stroke="${INK}" stroke-width="3"/><rect x="-10" y="19" width="7" height="7" rx="2" fill="#16302c"/></g><path d="M12 32l-6 14M18 32l6 14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M36 0l1.6 3.4 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#ffd43b"/>`,
  web: `<rect x="-2" y="8" width="34" height="32" rx="5" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M-2 16h34" stroke="${INK}" stroke-width="3"/><circle cx="3" cy="12" r="1.6" fill="#ff6a4d"/><circle cx="8" cy="12" r="1.6" fill="#ffc94a"/><path d="M9 23l-5 5 5 5M21 23l5 5-5 5M17 21l-4 14" stroke="#e0742b" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  db: `<path d="M0 6v34c0 4 7 7 15 7s15-3 15-7V6" fill="#4f86f7" stroke="${INK}" stroke-width="3.5"/><path d="M0 18c0 4 7 7 15 7s15-3 15-7M0 30c0 4 7 7 15 7s15-3 15-7" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="15" cy="6" rx="15" ry="6" fill="#8fb4ff" stroke="${INK}" stroke-width="3.5"/><circle cx="23" cy="34" r="2" fill="#b9ffef"/>`,
  term: `<rect x="-2" y="8" width="34" height="34" rx="5" fill="#16302c" stroke="${INK}" stroke-width="3.5"/><path d="M5 19l6 5-6 5" stroke="#7ef0d4" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 31h10" stroke="#ffc94a" stroke-width="3" stroke-linecap="round"/>`,
  branch: `<rect x="-2" y="6" width="34" height="38" rx="6" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M9 14v22M9 28c0-6 12-4 12-10" stroke="#e0742b" stroke-width="3" fill="none"/><circle cx="9" cy="14" r="3.5" fill="#e0742b"/><circle cx="9" cy="36" r="3.5" fill="#e0742b"/><circle cx="21" cy="17" r="3.5" fill="#4f86f7"/>`,
  server: `<rect x="-2" y="8" width="34" height="16" rx="3" fill="#5b6475" stroke="${INK}" stroke-width="3.5"/><rect x="-2" y="26" width="34" height="16" rx="3" fill="#5b6475" stroke="${INK}" stroke-width="3.5"/><circle cx="5" cy="16" r="2.4" fill="#69db7c"/><circle cx="5" cy="34" r="2.4" fill="#ffc94a"/><path d="M12 16h14M12 34h14" stroke="#c1c8d4" stroke-width="2.5" stroke-linecap="round"/>`,
  bulb: `<path d="M15 4a13 13 0 0 0-8 23c2 2 3 4 3 7h10c0-3 1-5 3-7A13 13 0 0 0 15 4z" fill="#ffe066" stroke="${INK}" stroke-width="3.5"/><path d="M10 38h10M11 43h8" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M11 22l4 4 4-4" stroke="#e0a800" stroke-width="2.5" fill="none"/><path d="M8 12q3-4 7-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  gear: `<g transform="translate(15 25)"><path d="M-3-17h6l1 5 4 2 4-3 4 4-3 4 2 4 5 1v6l-5 1-2 4 3 4-4 4-4-3-4 2-1 5h-6l-1-5-4-2-4 3-4-4 3-4-2-4-5-1v-6l5-1 2-4-3-4 4-4 4 3 4-2z" fill="#adb5bd" stroke="${INK}" stroke-width="3"/><circle r="5" fill="#fff" stroke="${INK}" stroke-width="3"/></g>`,
  coin: `<circle cx="15" cy="27" r="15" fill="#ffd43b" stroke="${INK}" stroke-width="3.5"/><circle cx="15" cy="27" r="10" fill="none" stroke="#f08c00" stroke-width="2"/><text x="15" y="33" font-size="15" font-weight="900" fill="#e67700" font-family="Nunito,sans-serif" text-anchor="middle">₽</text>`,
  heart: `<path d="M15 44C-6 30-2 12 7 10c4-1 7 1 8 4 1-3 4-5 8-4 9 2 13 20-8 34z" fill="#ff6b6b" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M6 20q2-5 6-5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  js: `<rect x="-2" y="8" width="34" height="34" rx="4" fill="#f7df1e" stroke="${INK}" stroke-width="3.5"/><text x="27" y="37" font-size="15" font-weight="900" fill="${INK}" font-family="Nunito,sans-serif" text-anchor="end">JS</text>`,
  shield: `<path d="M15 4l15 6v14c0 11-7 17-15 21C7 41 0 35 0 24V10z" fill="#4dabf7" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M8 24l5 5 10-10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  aidkit: `<rect x="-1" y="14" width="32" height="28" rx="5" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M9 14v-5h12v5" fill="none" stroke="${INK}" stroke-width="3"/><path d="M12 20h6v5h5v6h-5v5h-6v-5H7v-6h5z" fill="#e03131"/>`,
  bone: `<g transform="rotate(-30 15 26)"><rect x="0" y="22" width="30" height="8" fill="#fff8ec" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="21" r="5" fill="#fff8ec" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="31" r="5" fill="#fff8ec" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="21" r="5" fill="#fff8ec" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="31" r="5" fill="#fff8ec" stroke="${INK}" stroke-width="3"/><rect x="1" y="23.5" width="28" height="5" fill="#fff8ec"/></g>`,
  bot: `<rect x="1" y="14" width="28" height="24" rx="6" fill="#adb5bd" stroke="${INK}" stroke-width="3.5"/><path d="M15 14V6" stroke="${INK}" stroke-width="3"/><circle cx="15" cy="5" r="3.5" fill="#ff6b6b" stroke="${INK}" stroke-width="2.5"/><circle cx="9" cy="24" r="3" fill="#7ef0d4"/><circle cx="21" cy="24" r="3" fill="#7ef0d4"/><path d="M9 32h12" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,
  box: `<rect x="-3" y="14" width="36" height="26" rx="2" fill="#1c7ed6" stroke="${INK}" stroke-width="3.5"/><path d="M4 18v18M10 18v18M16 18v18M22 18v18M28 18v18" stroke="#a5d8ff" stroke-width="2.4"/><rect x="-3" y="10" width="36" height="5" fill="#ffd43b" stroke="${INK}" stroke-width="3"/>`,
  battery: `<rect x="1" y="10" width="28" height="34" rx="5" fill="#fff" stroke="${INK}" stroke-width="3.5"/><rect x="9" y="5" width="12" height="6" rx="2" fill="${INK}"/><rect x="6" y="30" width="18" height="10" rx="2" fill="#69db7c"/><path d="M17 15l-5 8h6l-4 7" stroke="#e0a800" stroke-width="2.5" fill="none" stroke-linejoin="round"/>`
};
const HELD_OF = { energy: 'battery', pyx: 'term', agents: 'bot', docker: 'box', sec: 'shield', pg: 'db', ora: 'db', py: 'term', git: 'branch', pve: 'server', ai: 'bulb', rb: 'gear', kids: 'battery', think: 'bulb', games: 'term', web: 'web', sky: 'scope', safe: 'shield', js: 'js', linux: 'term', body: 'heart', money: 'coin', dino: 'bone', aid: 'aidkit', crit: 'bulb', en: 'term', learn: 'bulb' };
const held = () => HELD[HELD_OF[TOPIC] || 'db'];

// ---------- реплики Бита ----------
const LINES = {
  right: ['Точно!', 'Есть! Так держать.', 'Чисто, без единой ошибки.', 'Верно! Ещё одна карточка в копилке.', 'Да! Отличный ответ.', 'В точку!'],
  wrong: ['Почти. Это не провал, это опыт.', 'Не беда: ошибка — лучший учитель.', 'Упс. Давай разберём и вернёмся к этому в конце урока.', 'Сейчас запомним — и в следующий раз будет зелёным.'],
  boss: ['Попадание! Глюк шатается.', 'Бах! Минус одна жизнь у глюка.', 'Точный удар!', 'Глюк такого не ожидал!'],
  shield: ['Ай, глюк пробил щит. Держимся!', 'Глюк попал. Соберись, у нас ещё есть щиты.', 'Минус щит. Сейчас отыграемся!'],
  combo: ['Комбо ×{n}! Не останавливайся!', '{n} подряд! Ты в потоке.', 'Серия {n}! Антенны дымятся!'],
  start: ['Поехали! Я рядом.', 'Начинаем! Я подскажу, если что.'],
  done: ['Урок пройден! Батарейка заряжается.', 'Готово! Это теперь твоё.', 'Сделано! Ещё шаг вперёд.'],
  perfect: ['Без единой ошибки! Вот это класс.', 'Ни одной ошибки за урок. Так держать!'],
  query: ['Это настоящий Postgres — пиши запрос смело, база откатится сама.', 'Можно сначала нажать «Выполнить» и посмотреть результат.', 'Не помнишь столбцы? Они в списке таблиц под заданием.']
};
// Фразы, которые подходят только к своей тропе: добавляются к общим
const TOPIC_LINES = {
  energy: { right: ['Частота в норме!', 'Баланс сошёлся!', 'Сеть довольна.'], wrong: ['Не беда: защита сработала, разбираемся.'], done: ['Ещё одна подстанция под контролем.'] },
  pyx: { right: ['Питонично!', 'Идиоматично!', 'Коротко и ясно.'], wrong: ['Привычка из другого языка — бывает. Запомним!'], done: ['Ещё немного — и код будет выглядеть как у питониста со стажем.'] },
  agents: { right: ['Агент понял задачу!', 'Проверено, а не на слово!'], wrong: ['Ничего: проверка для того и нужна.'], done: ['Задача, план, проверка — так и работают с агентами.'] },
  docker: { right: ['Контейнер поднялся!', 'Собралось с первого раза!'], wrong: ['Бывает: docker logs подскажет.'], done: ['Работает не только у меня — работает везде.'] },
  sec: { right: ['Дыра закрыта!', 'Взломщик остался ни с чем.'], wrong: ['Лучше ошибиться здесь, чем на продакшене.'], done: ['Ещё один слой защиты на месте.'] },
  pg: { right: ['Запрос как по учебнику.', 'Postgres доволен.'], wrong: ['Ничего, даже у Postgres бывают ERROR.'], done: ['Postgres пожал бы тебе руку, если бы она у него была.'], perfect: ['Это уровень продакшена.'] },
  ora: { right: ['Запрос как по учебнику.', 'Postgres доволен.'], wrong: ['Ничего, даже у Postgres бывают ERROR.'] },
  sky: { right: ['Звёздный ответ!', 'Прямо в цель, как ракета.', 'Хьюстон, у нас всё отлично!'], wrong: ['Даже астрономы ошибаются. Перепроверим!'], done: ['Ещё немного — и в космонавты.'], perfect: ['Ответы яркие, как Сириус!'] },
  learn: { right: ['Запомнилось!', 'Мозг доволен!', 'Связи крепнут!'], wrong: ['Ошибка — тоже часть учёбы. Разберём!'], done: ['Повтори это через пару дней — и запомнится надолго.'], perfect: ['Без ошибок! Вот что значит учиться с умом.'] },
  en: { right: ['Correct!', 'Well done!', 'Great job!'], wrong: ['Почти! Try again — попробуй ещё.'], done: ['Новые слова в копилке. See you!'], perfect: ['Perfect! Ни одной ошибки.'] },
  crit: { right: ['Не проведёшь!', 'Факты на месте!', 'Отличный вопрос «откуда это известно?»'], wrong: ['Хитрая уловка! Давай разберём.'], done: ['Ещё один фейк не прошёл.'], perfect: ['Ни одна уловка не сработала!'] },
  aid: { right: ['Верно, так и помогают!', 'Спокойно и правильно!', 'Настоящий спасатель!'], wrong: ['Ничего, для этого и тренируемся.'], done: ['Ещё один навык в копилку.'], perfect: ['Без ошибок — можно на курсы инструкторов!'] },
  dino: { right: ['Рр-р-р! Верно!', 'Настоящий палеонтолог!', 'Кость к кости!'], wrong: ['Даже учёные иногда путают кости. Ещё раз!'], done: ['Ещё один скелет собран.'], perfect: ['Ни одной ошибки — хоть в музей!'] },
  money: { right: ['В копилку!', 'Финансист растёт!', 'Посчитано до копейки!'], wrong: ['Не страшно: это учебные деньги. Пересчитаем!'], done: ['Ещё немного — и мечта накопится.'], perfect: ['Ни одной лишней траты!'] },
  body: { right: ['Сердце стучит от радости!', 'Нейроны в восторге!', 'Прямо как у врача!'], wrong: ['Даже врачи учатся всю жизнь. Ещё раз!'], done: ['Ещё немного — и ты знаешь тело как свои пять пальцев.'], perfect: ['Здоровый результат: ни одной ошибки!'] },
  linux: { right: ['Команда выполнена!', 'Терминал доволен.', 'Без ошибок, как у настоящего админа.'], wrong: ['command not found? Бывает. Ещё раз!'], done: ['Ещё немного — и сервер тебе подчинится.'], perfect: ['Ни одного Permission denied!'] },
  js: { right: ['Браузер выполнил без ошибок!', 'console.log одобряет.', 'Код ожил!'], wrong: ['Даже у профи бывает undefined. Разберёмся!'], done: ['Ещё немного — и своя игра в браузере.'], perfect: ['Ни одной ошибки в консоли!'] },
  safe: { right: ['Мошенник ушёл ни с чем!', 'Защита на высоте.', 'Глаз-алмаз: обман не пройдёт.'], wrong: ['Хорошо, что это тренировка. Разберёмся!'], done: ['Теперь тебя так просто не обмануть.'], perfect: ['Ни одной лазейки!'] },
  web: { right: ['Страница стала лучше!', 'Тег закрыт как надо.', 'Браузер понял тебя с первого раза.'], wrong: ['Даже у опытных верстальщиков что-то съезжает. Поправим!'], done: ['Скоро у тебя будет своя страница.'], perfect: ['Чистая вёрстка!'] },
  py: { right: ['Python бы тебя похвалил.', 'Так пишут настоящие программисты!'], wrong: ['Даже у опытных бывает SyntaxError.'], done: ['Ещё немного — и напишешь свою игру.'] },
  git: { right: ['Можно коммитить!', 'Чистая история!'], wrong: ['Не страшно: в git почти всё можно откатить.'] },
  pve: { right: ['Сервер одобряет.', 'Кластер доволен.'], wrong: ['Не страшно: на то и снимки, чтобы откатиться.'] },
  ai: { right: ['Модель бы позавидовала!', 'Нейроны в ударе!'], wrong: ['Даже нейросети ошибаются, а потом учатся.'], done: ['Теперь ты можешь объяснить это друзьям.'] },
  rb: { right: ['Робот поехал бы как надо!', 'Датчики довольны.'], wrong: ['Даже роботы иногда врезаются. Пробуем ещё!'], done: ['Ещё немного — и соберёшь своего робота.'] }
};
export function say(kind, n = 0) {
  const arr = [...(LINES[kind] || LINES.right), ...(TOPIC_LINES[TOPIC]?.[kind] || [])];
  return arr[Math.floor(Math.random() * arr.length)].replace('{n}', n);
}

// ---------- глюк — босс раздела (оригинальный рисунок) ----------
// Угловатый пиксельный монстрик с одним глазом и антенной-молнией. Настроения: idle, hit, down, laugh.
export function glitch(mood = 'idle', size = 120, color = '#d6457a', cls = '') {
  const body = mood === 'down' ? '#9aa6a3' : color;
  const eye = {
    hit: `<path d="M46 50l10 6-10 6M74 50l-10 6 10 6" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    down: `<path d="M50 48l14 14M64 48L50 62M66 48l14 14M80 48L66 62" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
    laugh: `<path d="M48 58q12-14 24 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`
  }[mood] || `<circle cx="60" cy="56" r="15" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="63" cy="58" r="7" fill="${INK}"/><circle cx="65" cy="55" r="2.2" fill="#fff"/><path d="M44 38l12 6M76 38l-12 6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  const mouth = {
    laugh: `<path d="M40 76h40l-6 14h-28z" fill="${INK}"/><path d="M46 76l4 5 4-5 4 5 4-5 4 5 4-5" fill="#fff"/>`,
    down: `<path d="M44 84q16-8 32 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    hit: `<ellipse cx="60" cy="82" rx="8" ry="6" fill="${INK}"/>`
  }[mood] || `<path d="M42 80l6-5 6 5 6-5 6 5 6-5 6 5" stroke="${INK}" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  return `<svg class="glitch glitch-${mood} ${cls}" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="Глюк">
  <ellipse cx="60" cy="113" rx="34" ry="5" fill="${INK}" opacity=".15"/>
  <path d="M60 22l-6-14 12 4 4-10" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M22 40l12-12h52l12 12-4 10 6 8-6 10 4 12-10 14H70l-4 8-6-8-6 8-4-8H34L24 90l4-12-6-10 6-8z" fill="${body}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M30 44h10M80 44h8M26 64h6M88 70h6" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/>
  <rect x="32" y="92" width="7" height="7" fill="${INK}" opacity=".35"/><rect x="82" y="30" width="6" height="6" fill="#fff" opacity=".35"/>
  ${eye}${mouth}
</svg>`;
}
