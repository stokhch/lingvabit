// Логика песочницы «Раскопки». Под песком (сетка 8×5) спрятан скелет. Кисточкой расчищаешь клетки:
// X — обычная кость, буква — особая находка с подсказкой. Ходов меньше, чем клеток, поэтому думай, где копать.
// Потом угадай, чей скелет. Чистые функции, без DOM: их проверяют тесты.

export const COLS = 8, ROWS = 5, BRUSHES = 22;

export const SITES = [
  { id: 'trex', name: 'Тираннозавр', pic: 'trex', mask: ['.....XXT', 'X..XXXX.', '.XXXXXA.', '...X.X..', '...X.X..'],
    clues: { T: 'Зубы размером с банан! Это хищник.', A: 'Крошечная передняя лапка.' } },
  { id: 'trice', name: 'Трицератопс', pic: 'trice', mask: ['......H.', '.....FXH', 'XXXXXXX.', '.X.X.X..', '.X.X.X..'],
    clues: { H: 'Длинный рог над глазом!', F: 'Широкий костяной воротник.' } },
  { id: 'stego', name: 'Стегозавр', pic: 'stego', mask: ['..P.P...', '.PXXXP..', 'XXXXXXXX', 'S.X..X..', '..X..X..'],
    clues: { P: 'Плоская треугольная пластина со спины.', S: 'Шип на конце хвоста.' } },
  { id: 'brachio', name: 'Брахиозавр', pic: 'brachio', mask: ['......NX', '.....N..', '..XXXN..', 'XXXXXX..', '..L..L..'],
    clues: { N: 'Позвонок очень длинной шеи.', L: 'Передняя нога длиннее задней.' } },
  { id: 'ankylo', name: 'Анкилозавр', pic: 'ankylo', mask: ['........', '..BBBB..', 'XXXXXXXX', 'M.X..X..', '..X..X..'],
    clues: { B: 'Костяная пластина брони.', M: 'Тяжёлая костяная булава на хвосте.' } },
  { id: 'raptor', name: 'Велоцираптор', pic: 'raptor', mask: ['......XX', 'XXXXXXX.', '....XX..', '....X.X.', '....C.X.'],
    clues: { C: 'Большой изогнутый коготь на ноге.' } },
  { id: 'spino', name: 'Спинозавр', pic: 'spino', mask: ['..SSS...', '..SSS.XX', 'XXXXXXX.', '...X.X..', '...X.X..'],
    clues: { S: 'Длинный шип со спины — часть «паруса».' } }
];

export const SIZES = [
  { id: 'kid', name: 'Ты', emoji: '🧒', m: 1.4, note: 'для сравнения' },
  { id: 'raptor', name: 'Велоцираптор', m: 2, note: 'ростом с индюка' },
  { id: 'ankylo', name: 'Анкилозавр', m: 7, note: 'как легковая машина с прицепом' },
  { id: 'stego', name: 'Стегозавр', m: 9, note: 'а мозг со сливу' },
  { id: 'trice', name: 'Трицератопс', m: 9, note: 'голова — треть длины' },
  { id: 'bus', name: 'Автобус', emoji: '🚌', m: 12, note: 'для сравнения' },
  { id: 'trex', name: 'Тираннозавр', m: 12, note: 'тяжелее слона' },
  { id: 'spino', name: 'Спинозавр', m: 15, note: 'самый длинный хищник' },
  { id: 'brachio', name: 'Брахиозавр', m: 22, note: 'высотой с пятиэтажный дом' },
  { id: 'diplo', name: 'Диплодок', m: 26, note: 'длиннее двух автобусов' }
];

const cellOf = (site, i) => site.mask[Math.floor(i / COLS)][i % COLS];

export function newDig(rnd = Math.random, siteId) {
  const site = SITES.find(s => s.id === siteId) || SITES[Math.floor(rnd() * SITES.length)];
  return { site: site.id, open: [], brushes: BRUSHES, guessed: null, found: [] };
}

export const siteOf = st => SITES.find(s => s.id === st.site);
export const isBone = (st, i) => cellOf(siteOf(st), i) !== '.';
export const bonesTotal = st => siteOf(st).mask.join('').replace(/\./g, '').length;
export const bonesFound = st => st.open.filter(i => isBone(st, i)).length;

// Расчистить клетку. Возвращает { hit, clue } или null, если клетка уже открыта или кисточки кончились.
export function brush(st, i) {
  if (st.guessed || st.open.includes(i) || st.brushes <= 0 || i < 0 || i >= COLS * ROWS) return null;
  st.open.push(i); st.brushes--;
  const c = cellOf(siteOf(st), i);
  const clue = c !== '.' && c !== 'X' ? siteOf(st).clues[c] || '' : '';
  if (clue && !st.found.includes(clue)) st.found.push(clue);
  return { hit: c !== '.', clue };
}

// Четыре варианта ответа: правильный и три других скелета.
export function options(st, rnd = Math.random) {
  const others = SITES.filter(s => s.id !== st.site).map(s => [rnd(), s]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
  return [siteOf(st), ...others].map(s => [rnd(), s]).sort((a, b) => a[0] - b[0]).map(x => ({ id: x[1].id, name: x[1].name }));
}

export function guess(st, id) {
  if (st.guessed) return st.guessed === st.site;
  st.guessed = id;
  return id === st.site;
}

// Сколько звёзд: угадал по немногим костям — настоящий палеонтолог.
export function stars(st) {
  if (st.guessed !== st.site) return 0;
  const share = bonesFound(st) / bonesTotal(st);
  return share <= 0.4 ? 3 : share <= 0.7 ? 2 : 1;
}
