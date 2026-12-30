// Логика песочницы «Как учиться»: тренажёр «Дворец памяти» и таймер «Помидор». Чистые функции без DOM.

export const THINGS = [
  ['🍎', 'яблоко'], ['🐱', 'кот'], ['⚽', 'мяч'], ['🚲', 'велосипед'], ['🎸', 'гитара'], ['🌵', 'кактус'], ['🍕', 'пицца'], ['🚀', 'ракета'],
  ['🐢', 'черепаха'], ['☂️', 'зонт'], ['🎂', 'торт'], ['🔑', 'ключ'], ['🦒', 'жираф'], ['📚', 'книги'], ['🧦', 'носок'], ['🍌', 'банан'],
  ['🐙', 'осьминог'], ['⏰', 'будильник'], ['🎩', 'шляпа'], ['🦆', 'утка'], ['🍦', 'мороженое'], ['🔦', 'фонарик'], ['🐘', 'слон'], ['🥕', 'морковка']
];

// Места «дворца» — знакомый маршрут по квартире.
export const PLACES = ['у входной двери', 'на коврике', 'в прихожей на вешалке', 'на кухонном столе', 'в холодильнике', 'на диване', 'на телевизоре', 'на подоконнике', 'на кровати', 'в ванной'];

const mix = (arr, rnd) => arr.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

export function newMemory(n = 6, rnd = Math.random) {
  const all = mix(THINGS.map((_, i) => i), rnd);
  const targets = all.slice(0, n), decoys = all.slice(n, n * 2);
  return { n, targets, grid: mix([...targets, ...decoys], rnd), picked: [], done: false };
}

export function pick(st, idx) {
  if (st.done || st.picked.includes(idx)) return null;
  st.picked.push(idx);
  const hit = st.targets.includes(idx);
  if (st.picked.filter(i => st.targets.includes(i)).length === st.n || st.picked.length >= st.n) st.done = true;
  return { hit };
}

export const score = st => st.picked.filter(i => st.targets.includes(i)).length;
export const placeOf = (st, k) => PLACES[k % PLACES.length];

// Таймер: сколько осталось и как показать
export const POMODORO = { work: 25 * 60, rest: 5 * 60 };
export const fmt = sec => `${String(Math.floor(Math.max(0, sec) / 60)).padStart(2, '0')}:${String(Math.max(0, sec) % 60).padStart(2, '0')}`;
