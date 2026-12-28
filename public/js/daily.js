// Задание дня: одна загадка в день из уже открытых разделов текущей тропы (у детской тропы — из тропы ИИ,
// там нет кода). Загадка одинаковая весь день, а серия дней подряд открывает редкие скины,
// которые нельзя купить за монеты.
// Чистые функции без DOM — их проверяют тесты.
import { dayKey } from './game.js';

export const DAILY_COINS = 5;
// Редкие награды за серию: id совпадают с SKINS / ACCS в mascot.js
export const DAILY_REWARDS = [
  { days: 3, kind: 'color', id: 'aurora', title: 'цвет «Северное сияние»' },
  { days: 7, kind: 'acc', id: 'medal', title: 'медаль упорства' },
  { days: 14, kind: 'acc', id: 'rocket', title: 'ракетный ранец' }
];

const DAY = 86400000;
const gapDays = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / DAY);
function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

// Какие разделы уже открыты: первый всегда, дальше — если пройден хоть один урок раздела или предыдущего
export function openedUnits(course, done) {
  const out = [0];
  course.units.forEach((u, i) => { if (i > 0 && Object.keys(done).some(k => k.startsWith(course.units[i - 1].id + '-') || k.startsWith(u.id + '-'))) out.push(i); });
  return [...new Set(out)];
}

// Загадка дня: { key, course, unit, task }
export function dailyTask(course, done, key = dayKey()) {
  const pool = openedUnits(course, done).flatMap(ui => course.units[ui].tasks.map(t => ({ ui, t })));
  const pick = pool[hash(key + ':' + course.id) % pool.length];
  return { key, course: course.id, unit: pick.ui, task: pick.t };
}

// Серия, которую показываем сейчас: если вчера и сегодня не решали — сгорела
export function liveDaily(s, now = new Date()) {
  const d = s.daily;
  if (!d?.last) return 0;
  return gapDays(d.last, dayKey(now)) <= 1 ? d.streak : 0;
}
export const doneToday = (s, now = new Date()) => s.daily?.last === dayKey(now);

// Засчитать задание дня. Повторно в тот же день ничего не даёт.
export function finishDaily(s, now = new Date()) {
  const key = dayKey(now);
  const d = s.daily = s.daily || { last: null, streak: 0, best: 0, total: 0 };
  if (d.last === key) return { already: true, streak: d.streak };
  d.streak = d.last && gapDays(d.last, key) === 1 ? d.streak + 1 : 1;
  d.last = key; d.total = (d.total || 0) + 1; d.best = Math.max(d.best || 0, d.streak);
  const coins = DAILY_COINS + Math.min(d.streak, 5) - 1;
  s.coins = (s.coins || 0) + coins;
  s.skin = s.skin || { owned: ['classic', 'none'], color: 'classic', acc: 'none' };
  const unlocked = DAILY_REWARDS.filter(r => d.streak >= r.days && !s.skin.owned.includes(r.id));
  unlocked.forEach(r => s.skin.owned.push(r.id));
  const next = DAILY_REWARDS.find(r => !s.skin.owned.includes(r.id));
  return { streak: d.streak, coins, unlocked, next: next ? { ...next, left: next.days - d.streak } : null };
}
