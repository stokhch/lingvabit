// Комната Бита: мебель и украшения за монеты, трофеи за тропы, ученик сам расставляет вещи.
// Здесь только данные и правила (без DOM): покупка, расстановка, какие трофеи заработаны.
import { pathState } from './lesson.js';

// place: wall — на стену (5 мест), floor — на пол (5 мест)
export const ROOM_ITEMS = [
  { id: 'plant', title: 'Цветок в горшке', emoji: '🪴', price: 15, place: 'floor' },
  { id: 'lamp', title: 'Лампа', emoji: '💡', price: 15, place: 'wall' },
  { id: 'clock', title: 'Часы', emoji: '🕰️', price: 20, place: 'wall' },
  { id: 'books', title: 'Стопка книг', emoji: '📚', price: 20, place: 'floor' },
  { id: 'ball', title: 'Мяч', emoji: '⚽', price: 20, place: 'floor' },
  { id: 'window', title: 'Окно с видом', emoji: '🪟', price: 30, place: 'wall' },
  { id: 'map', title: 'Карта мира', emoji: '🗺️', price: 30, place: 'wall' },
  { id: 'chair', title: 'Кресло', emoji: '🪑', price: 30, place: 'floor' },
  { id: 'guitar', title: 'Гитара', emoji: '🎸', price: 40, place: 'floor' },
  { id: 'art', title: 'Картина', emoji: '🖼️', price: 40, place: 'wall' },
  { id: 'globe', title: 'Глобус', emoji: '🌍', price: 45, place: 'floor' },
  { id: 'computer', title: 'Компьютер', emoji: '🖥️', price: 60, place: 'floor' },
  { id: 'robot', title: 'Робот-игрушка', emoji: '🤖', price: 60, place: 'floor' },
  { id: 'tank', title: 'Аквариум', emoji: '🐠', price: 70, place: 'floor' },
  { id: 'rocket', title: 'Модель ракеты', emoji: '🚀', price: 80, place: 'floor' },
  { id: 'dino', title: 'Скелет динозавра', emoji: '🦕', price: 90, place: 'floor' },
  { id: 'telescope', title: 'Телескоп', emoji: '🔭', price: 100, place: 'floor' },
  { id: 'disco', title: 'Диско-шар', emoji: '🪩', price: 120, place: 'wall' }
];
export const WALLS = [
  { id: 'mint', title: 'Мятные обои', price: 0, a: '#d8f3ec', b: '#c3eadf' },
  { id: 'sky', title: 'Небесные обои', price: 25, a: '#dbeafe', b: '#c7dcfb' },
  { id: 'peach', title: 'Персиковые обои', price: 25, a: '#ffe8d6', b: '#ffd8bd' },
  { id: 'night', title: 'Звёздная ночь', price: 60, a: '#25205a', b: '#1a1645', stars: true },
  { id: 'code', title: 'Обои с кодом', price: 80, a: '#0e2a24', b: '#0a1f1b', code: true }
];
export const SLOTS = { wall: ['w0', 'w1', 'w2', 'w3', 'w4'], floor: ['f0', 'f1', 'f3', 'f4'] };

export function roomState(s) {
  s.room = s.room || {};
  s.room.owned = s.room.owned || [];
  s.room.slots = s.room.slots || {};
  s.room.walls = s.room.walls || ['mint'];
  s.room.wall = s.room.wall || 'mint';
  return s.room;
}
export const itemById = id => ROOM_ITEMS.find(x => x.id === id);

export function buyItem(s, id) {
  const r = roomState(s), it = itemById(id) || WALLS.find(w => w.id === id);
  if (!it) return { ok: false };
  const isWall = WALLS.includes(it), owned = isWall ? r.walls : r.owned;
  if (owned.includes(id)) { if (isWall) r.wall = id; return { ok: true, owned: true }; }
  if ((s.coins || 0) < it.price) return { ok: false, need: it.price - (s.coins || 0) };
  s.coins -= it.price; owned.push(id);
  if (isWall) r.wall = id;
  return { ok: true, bought: true };
}

// Поставить купленную вещь на место нужного типа. Если вещь уже где-то стоит — переезжает.
export function placeItem(s, id, slot) {
  const r = roomState(s), it = itemById(id);
  if (!it || !r.owned.includes(id) || !SLOTS[it.place].includes(slot)) return false;
  for (const [k, v] of Object.entries(r.slots)) if (v === id) delete r.slots[k];
  r.slots[slot] = id;
  return true;
}
export function removeFromSlot(s, slot) { delete roomState(s).slots[slot]; }

// Трофеи: бронзовый — за первую победу над глюком на тропе, золотой — за всю тропу целиком
export function trophies(s, courses) {
  const out = [];
  for (const c of courses) {
    const st = pathState(c, s.done || {});
    const bosses = st.filter(n => n.kind === 'boss');
    if (!bosses.some(n => n.state === 'done')) continue;
    const all = st.every(n => n.state === 'done');
    out.push({ id: c.id, title: c.title, icon: c.icon, gold: all });
  }
  return out;
}
