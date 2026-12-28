// Бит — жучок-программист, маскот Лингвабита (рисунок оригинальный).
// Круглый бирюзовый жучок с антеннами-светодиодами: огоньки на концах меняют цвет вместе с настроением.
// В лапках — маленький цилиндр базы данных. Настроения: calm, happy, wow, oops, think, sleepy, sad.
const INK = '#16302c';
const LED = { calm: '#ffc94a', happy: '#ffc94a', wow: '#ffe066', oops: '#ff6a4d', think: '#7fd4ff', sleepy: '#8a9a96', sad: '#7fa7ff' };

export function bit(mood = 'calm', size = 140, cls = '') {
  const led = LED[mood] || LED.calm;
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
  <ellipse cx="100" cy="188" rx="58" ry="7" fill="${INK}" opacity=".14"/>
  ${legs}
  <g class="bit-ant">
    <path d="M84 52Q74 26 58 20" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M116 52Q126 26 142 20" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <circle class="bit-led" cx="57" cy="19" r="9" fill="${led}" stroke="${INK}" stroke-width="3"/>
    <circle class="bit-led" cx="143" cy="19" r="9" fill="${led}" stroke="${INK}" stroke-width="3"/>
    <circle cx="54" cy="16" r="2.6" fill="#fff" opacity=".8"/><circle cx="140" cy="16" r="2.6" fill="#fff" opacity=".8"/>
  </g>
  <path d="M30 128C30 84 62 54 100 54s70 30 70 74c0 34-30 56-70 56S30 162 30 128z" fill="#0f8f7a" stroke="${INK}" stroke-width="4.5"/>
  <path d="M100 120v62" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <path d="M46 140q6 22 30 32M154 140q-6 22-30 32" stroke="#0a6b5b" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="56" y="146" width="7" height="7" rx="1.5" fill="#7ef0d4"/><rect x="66" y="156" width="7" height="7" rx="1.5" fill="#7ef0d4" opacity=".6"/>
  <rect x="137" y="146" width="7" height="7" rx="1.5" fill="#7ef0d4" opacity=".6"/>
  <path d="M48 104C48 76 72 60 100 60s52 16 52 44c0 18-22 26-52 26s-52-8-52-26z" fill="#3cc7a8" stroke="${INK}" stroke-width="4"/>
  <path d="M62 82q10-14 30-17" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>
  <ellipse cx="68" cy="108" rx="8" ry="5" fill="#ff8a7a" opacity=".55"/><ellipse cx="132" cy="108" rx="8" ry="5" fill="#ff8a7a" opacity=".55"/>
  ${eyes}${mouth}
  <g class="bit-db" transform="translate(128 124)">
    <path d="M0 6v34c0 4 7 7 15 7s15-3 15-7V6" fill="#4f86f7" stroke="${INK}" stroke-width="3.5"/>
    <path d="M0 18c0 4 7 7 15 7s15-3 15-7M0 30c0 4 7 7 15 7s15-3 15-7" fill="none" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="15" cy="6" rx="15" ry="6" fill="#8fb4ff" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="23" cy="34" r="2" fill="#b9ffef"/>
  </g>
  <ellipse cx="128" cy="152" rx="9" ry="7" fill="#3cc7a8" stroke="${INK}" stroke-width="3.5"/>
  ${zz}
</svg>`;
}

// ---------- реплики Бита ----------
const LINES = {
  right: ['Точно! Запрос как по учебнику.', 'Есть! Postgres доволен.', 'Чисто. Ни одного бага.', 'Да! Так и пишут сеньоры.', 'Верно! Ещё одна команда в копилке.', 'Компилируется! В смысле, выполняется. Отлично!'],
  wrong: ['Почти. Это не баг, это опыт.', 'Не беда: ошибка — лучший учитель.', 'Упс. Давай разберём и вернёмся к этому в конце урока.', 'Ничего, даже у Postgres бывают ERROR.', 'Сейчас запомним — и в следующий раз будет зелёным.'],
  boss: ['Попадание! Глюк шатается.', 'Бах! Минус одна жизнь у глюка.', 'Точный удар!', 'Глюк такого не ожидал!'],
  shield: ['Ай, глюк пробил щит. Держимся!', 'Глюк попал. Соберись, у нас ещё есть щиты.', 'Минус щит. Сейчас отыграемся!'],
  combo: ['Комбо ×{n}! Не останавливайся!', '{n} подряд! Ты в потоке.', 'Серия {n}! Антенны дымятся!'],
  start: ['Поехали! Я рядом.', 'Включаю Postgres. Начинаем!', 'Кофе налит, база запущена. Вперёд!'],
  done: ['Урок пройден! Батарейка заряжается.', 'Готово! Эти команды теперь твои.', 'Сделано! Postgres пожал бы тебе руку, если бы она у него была.'],
  perfect: ['Без единой ошибки! Это уровень продакшена.', 'Ни одного бага за урок. Так держать!'],
  query: ['Это настоящий Postgres — пиши запрос смело, база откатится сама.', 'Можно сначала нажать «Выполнить» и посмотреть результат.', 'Не помнишь столбцы? Они в списке таблиц под заданием.']
};
export function say(kind, n = 0) {
  const arr = LINES[kind] || LINES.right;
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
