// Игровая логика: опыт, уровни, звания, ударный режим (стрик) с заморозками, заряд Бита, достижения.
// Чистые функции над объектом состояния (state из store.js) и временем now — их проверяют тесты.
import { GAMES } from './games/steps.js';
import { newCard, review } from './srs.js';

const DAY = 86400000;
export const dayKey = (d = new Date()) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / DAY);

// ---------- опыт и уровни ----------
export const XP = { lesson: 10, perfect: 5, boss: 20, bossPerfect: 10, query: 2, reviewAnswer: 1, chest: 15, blitzMax: 25 };

// ---------- игровые механики урока ----------
// Комбо: с 5 верных подряд каждый ответ даёт +1 XP сверху, с 10 подряд — +2
export const comboBonus = combo => combo >= 10 ? 2 : combo >= 5 ? 1 : 0;
export const comboTier = combo => combo >= 10 ? { mult: 3, title: 'Огонь' } : combo >= 5 ? { mult: 2, title: 'В ударе' } : combo >= 3 ? { mult: 1, title: 'Разогрев' } : null;
// Оценка в конце урока (как в башенных играх-тренажёрах): по точности
export function grade(result) {
  const acc = result.answers ? result.correct / result.answers : 1;
  if (result.mistakes === 0) return { letter: 'S', title: 'Без единой ошибки' };
  if (acc >= 0.85) return { letter: 'A', title: 'Отлично' };
  if (acc >= 0.65) return { letter: 'B', title: 'Хорошо' };
  return { letter: 'C', title: 'Пройдено' };
}
// Битва с глюком: щиты игрока. Каждые 5 верных подряд возвращают один щит.
export const SHIELDS = 3;

// ---------- монеты ----------
// Монеты даются только за учёбу (никаких покупок за деньги) и тратятся в магазине скинов Бита.
export const COINS = { project: 10, lesson: 5, perfect: 3, boss: 15, review: 2, chest: 10, kidsStar: 4, blitzMax: 10 };
export function addCoins(s, n) { if (n > 0) s.coins = (s.coins || 0) + n; return n > 0 ? n : 0; }
export const LEVEL_STEP = 15;
export const levelOf = xp => Math.floor(Math.sqrt(Math.max(0, xp) / LEVEL_STEP)) + 1;
export const levelStart = lvl => LEVEL_STEP * (lvl - 1) ** 2;
export function levelInfo(xp) {
  const level = levelOf(xp), from = levelStart(level), to = levelStart(level + 1);
  return { level, from, to, pct: Math.round(((xp - from) / (to - from)) * 100), left: to - xp };
}

// Звания — лестница айтишника (придуманы для Лингвабита)
export const RANKS = [
  { from: 1, title: 'Стажёр' },
  { from: 2, title: 'Практикант' },
  { from: 3, title: 'Джун' },
  { from: 4, title: 'Уверенный джун' },
  { from: 5, title: 'Мидл' },
  { from: 7, title: 'Крепкий мидл' },
  { from: 9, title: 'Сеньор' },
  { from: 12, title: 'Тимлид' },
  { from: 15, title: 'Архитектор' },
  { from: 20, title: 'Гуру технологий' }
];
export function rankFor(level) {
  let i = 0;
  while (i + 1 < RANKS.length && level >= RANKS[i + 1].from) i++;
  return { ...RANKS[i], index: i, next: RANKS[i + 1] || null };
}

// ---------- стрик ----------
// Вызывается при каждом начислении опыта. Пропущенные дни закрываются заморозками, если их хватает.
export function touchStreak(s, now = new Date()) {
  const today = dayKey(now);
  if (s.lastActive === today) return { changed: false };
  let used = 0;
  if (!s.lastActive) s.streak = 1;
  else {
    const gap = daysBetween(s.lastActive, today);
    if (gap === 1) s.streak += 1;
    else if (gap > 1 && gap - 1 <= (s.freezes || 0)) { used = gap - 1; s.freezes -= used; s.streak += 1; }
    else s.streak = 1;
  }
  s.lastActive = today;
  s.bestStreak = Math.max(s.bestStreak || 0, s.streak);
  return { changed: true, used };
}
// Стрик, который показываем сейчас: если вчера и сегодня занятий не было (и заморозок не хватает) — он сгорел
export function liveStreak(s, now = new Date()) {
  if (!s.lastActive) return 0;
  const gap = daysBetween(s.lastActive, dayKey(now));
  return gap <= 1 || gap - 1 <= (s.freezes || 0) ? s.streak : 0;
}
export const MAX_FREEZES = 2;

export function addXp(s, amount, now = new Date()) {
  if (amount <= 0) return { level: false };
  const before = levelOf(s.xp);
  s.xp += amount;
  const k = dayKey(now);
  s.xpLog[k] = (s.xpLog[k] || 0) + amount;
  const streak = touchStreak(s, now);
  return { level: levelOf(s.xp) > before ? levelOf(s.xp) : false, streak };
}

// ---------- заряд Бита ----------
// Дневная цель — полная батарейка из 5 делений. Каждые goal/5 опыта — одно деление.
export const CELLS = 5;
export function charge(s, now = new Date()) {
  const xp = s.xpLog?.[dayKey(now)] || 0, goal = s.goal || 30;
  const cells = Math.min(CELLS, Math.floor((xp / goal) * CELLS + 1e-9));
  const state = xp >= goal * 2 ? 'turbo' : xp >= goal ? 'full' : xp >= goal / 2 ? 'half' : xp > 0 ? 'low' : 'empty';
  return { xp, goal, cells, pct: Math.min(100, Math.round((xp / goal) * 100)), left: Math.max(0, goal - xp), state, ...CHARGE_TEXT[state] };
}
const CHARGE_TEXT = {
  empty: { title: 'Бит на нуле', mood: 'sleepy', hint: 'Новый день — пустая батарейка. Пройди урок, и Бит проснётся.' },
  low: { title: 'Бит подзарядился', mood: 'calm', hint: 'Первые деления есть. Ещё немного — и цель дня выполнена.' },
  half: { title: 'Больше половины заряда', mood: 'happy', hint: 'Осталось чуть-чуть до полной батарейки.' },
  full: { title: 'Бит заряжен на 100%', mood: 'happy', hint: 'Цель дня выполнена. Завтра батарейка снова сядет.' },
  turbo: { title: 'Турборежим!', mood: 'wow', hint: 'Двойная цель! Бит светится всеми антеннами.' }
};
export const chargeWeek = (s, now = new Date()) => Array.from({ length: 7 }, (_, i) => {
  const d = new Date(now.getTime() - (6 - i) * DAY), k = dayKey(d);
  return { key: k, day: d.toLocaleDateString('ru-RU', { weekday: 'short' }), xp: s.xpLog?.[k] || 0, fill: Math.min(1, (s.xpLog?.[k] || 0) / (s.goal || 30)) };
});

// ---------- интервальные повторения ----------
export function practiced(s, uid, correct, now = Date.now()) {
  const card = s.cards[uid];
  if (!card) { s.cards[uid] = newCard(now); return; }
  if (card.due <= now) s.cards[uid] = review(card, correct ? 2 : 0, now);
  else if (!correct) s.cards[uid] = { ...card, due: now + 10 * 60 * 1000, reps: 0 };
}
export const dueCards = (s, now = Date.now()) => Object.entries(s.cards).filter(([, c]) => c.due <= now).sort((a, b) => a[1].due - b[1].due).map(([uid]) => uid);
// Прочность памяти 0..4 для шпаргалки
export const strength = c => !c ? 0 : c.ivl >= 21 ? 4 : c.ivl >= 7 ? 3 : c.ivl >= 3 ? 2 : 1;

// ---------- достижения ----------
export const BADGES = [
  { id: 'first', title: 'Первый шаг', about: 'Пройти первый урок', test: s => s.stats.lessons >= 1 },
  { id: 'perfect', title: 'Без единой ошибки', about: 'Пройти урок без ошибок', test: s => s.stats.perfect >= 1 },
  { id: 'streak3', title: 'Три дня подряд', about: 'Стрик 3 дня', test: s => s.bestStreak >= 3 },
  { id: 'streak7', title: 'Неделя в продакшене', about: 'Стрик 7 дней', test: s => s.bestStreak >= 7 },
  { id: 'streak30', title: 'Аптайм 30 дней', about: 'Стрик 30 дней', test: s => s.bestStreak >= 30 },
  { id: 'lessons10', title: 'Десять уроков', about: 'Пройти 10 уроков', test: s => s.stats.lessons >= 10 },
  { id: 'boss', title: 'Ревью пройдено', about: 'Сдать первую проверку раздела', test: s => s.stats.bosses >= 1 },
  { id: 'queries10', title: 'Пишу SQL сам', about: 'Решить 10 заданий на настоящей базе', test: s => s.stats.queries >= 10 },
  { id: 'combo10', title: 'Комбо ×10', about: '10 верных ответов подряд', test: s => s.stats.bestCombo >= 10 },
  { id: 'review20', title: 'Память как у сервера', about: '20 ответов в повторении', test: s => s.stats.reviews >= 20 },
  { id: 'sandbox', title: 'Исследователь', about: '5 раз запустить что-нибудь в песочнице', test: s => s.stats.sandbox >= 5 },
  { id: 'half', title: 'Половина пути', about: 'Открыть 6 сундуков', test: s => Object.keys(s.done).filter(k => k.endsWith('-chest')).length >= 6 },
  { id: 'course', title: 'Магистр PostgreSQL', about: 'Пройти весь курс PostgreSQL', test: s => Object.keys(s.done).filter(k => k.endsWith('-chest') && /^(psql|select|where|order|agg|ddl|dml|join|sub|pgfeat|tx)-/.test(k)).length >= 11 },
  { id: 'oracle', title: 'Переехал с Oracle', about: 'Пройти тропу для знатоков Oracle', test: s => Object.keys(s.done).filter(k => k.endsWith('-chest') && k.startsWith('o-')).length >= 6 },
  { id: 'git', title: 'Мастер веток', about: 'Пройти тропу «Git и GitHub»', test: s => Object.keys(s.done).filter(k => k.endsWith('-chest') && k.startsWith('g-')).length >= 7 },
  { id: 'pve', title: 'Повелитель гипервизора', about: 'Пройти тропу «Proxmox VE»', test: s => Object.keys(s.done).filter(k => k.endsWith('-chest') && k.startsWith('px-')).length >= 7 },
  { id: 'slayer', title: 'Охотник на глюки', about: 'Победить 5 глюков-боссов', test: s => s.stats.bosses >= 5 },
  { id: 'blitz', title: 'Молниеносный', about: 'Набрать 20 очков в «Молнии»', test: s => Object.values(s.blitz || {}).some(v => v >= 20) },
  { id: 'gradeS', title: 'Оценка S', about: 'Победить глюка, не потеряв ни одного щита', test: s => s.stats.flawless >= 1 },
  { id: 'python', title: 'Питонист', about: 'Пройти тропу «Python для начинающих»', test: s => Object.keys(s.done).filter(k => k.endsWith('-chest') && k.startsWith('py-')).length >= 7 },
  { id: 'ai', title: 'Друг машин', about: 'Пройти тропу «ИИ для начинающих»', test: s => Object.keys(s.done).filter(k => k.endsWith('-chest') && k.startsWith('ai-')).length >= 6 },
  { id: 'robo', title: 'Робототехник', about: 'Пройти тропу «Робототехника для начинающих»', test: s => Object.keys(s.done).filter(k => k.endsWith('-chest') && k.startsWith('rb-')).length >= 5 },
  { id: 'think5', title: 'Сообразительный', about: 'Решить 5 головоломок', test: s => Object.keys(s.think || {}).length >= 5 },
  { id: 'thinker', title: 'Мастер головоломок', about: 'Пройти всю тропу «Думай и решай»', test: s => Object.keys(s.think || {}).length >= 23 },
  { id: 'daily', title: 'Каждый день', about: 'Решить задание дня', test: s => (s.daily?.total || 0) >= 1 },
  { id: 'daily7', title: 'Упорство', about: 'Решать задание дня 7 дней подряд', test: s => (s.daily?.best || 0) >= 7 },
  { id: 'maker', title: 'Создатель', about: 'Сохранить свой первый проект', test: s => (s.projects || []).length >= 1 },
  { id: 'gamedev', title: 'Геймдизайнер', about: 'Собрать все правила одной игры в мастерской', test: s => Object.entries(s.gameSteps || {}).some(([k, n]) => GAMES[k] && n >= GAMES[k].steps.length) },
  { id: 'gamedev2', title: 'Две игры', about: 'Собрать все правила обеих игр', test: s => Object.keys(GAMES).every(k => (s.gameSteps?.[k] || 0) >= GAMES[k].steps.length) },
  { id: 'maker4', title: 'Мастер на все руки', about: 'Сделать проекты четырёх разных видов', test: s => Object.keys(s.projectKinds || {}).length >= 4 },
  { id: 'kids', title: 'Юный программист', about: 'Пройти детскую тропу «Бит в лабиринте»', test: s => Object.keys(s.kids || {}).length >= 12 },
  { id: 'kids3', title: 'Три звезды', about: 'Пройти уровень лабиринта на три звезды', test: s => Object.values(s.kids || {}).some(v => v >= 3) },
  { id: 'shop', title: 'Модник', about: 'Купить первый скин для Бита', test: s => (s.skin?.owned || []).length > 2 },
  { id: 'history', title: 'Знаток истории', about: 'Пройти викторину по истории технологии', test: s => Object.keys(s.done).some(k => k.endsWith('-history')) }
];
// Новые достижения (и сразу отмечает их в состоянии)
export function checkBadges(s, now = Date.now()) {
  const fresh = BADGES.filter(b => !s.badges[b.id] && b.test(s));
  for (const b of fresh) s.badges[b.id] = now;
  return fresh;
}

// ---------- итоги урока ----------
// result: { kind: 'lesson'|'boss'|'review', mistakes, answers, correct, queries, bestCombo }
export function finishSession(s, nodeId, result, now = new Date()) {
  const st = s.stats;
  const perfect = result.mistakes === 0;
  let xp = 0;
  if (result.kind === 'review') xp = Math.max(5, result.correct * XP.reviewAnswer);
  else if (result.kind === 'boss') xp = XP.boss + (perfect ? XP.bossPerfect : 0);
  else xp = XP.lesson + (perfect ? XP.perfect : 0);
  xp += (result.queries || 0) * XP.query;
  xp += result.bonus || 0;
  const first = nodeId && !s.done[nodeId];
  if (nodeId && first) s.done[nodeId] = now.getTime();
  if (nodeId && !first) xp = Math.ceil(xp / 2); // повтор пройденного урока — половина опыта
  let coins = result.kind === 'review' ? COINS.review : result.kind === 'boss' ? COINS.boss : COINS.lesson;
  if (perfect && result.kind !== 'review') coins += COINS.perfect;
  if (nodeId && !first) coins = Math.ceil(coins / 2);
  addCoins(s, coins);
  if (result.kind === 'lesson') st.lessons++;
  if (result.kind === 'boss') { st.bosses++; if (perfect) st.flawless = (st.flawless || 0) + 1; }
  if (result.kind === 'review') st.reviews += result.answers;
  if (perfect && result.kind !== 'review') st.perfect++;
  st.answers += result.answers; st.correct += result.correct; st.queries += result.queries || 0;
  st.bestCombo = Math.max(st.bestCombo, result.bestCombo || 0);
  const gain = addXp(s, xp, now);
  return { xp, coins, perfect, grade: grade(result), bonus: result.bonus || 0, ...gain, badges: checkBadges(s, now.getTime()) };
}

// Глюк победил: узел не пройден, но за верные ответы — немного опыта, чтобы попытка не пропала
export function failBoss(s, result, now = new Date()) {
  const st = s.stats;
  st.answers += result.answers; st.correct += result.correct; st.queries += result.queries || 0;
  st.bossLost = (st.bossLost || 0) + 1;
  st.bestCombo = Math.max(st.bestCombo, result.bestCombo || 0);
  const xp = Math.min(10, result.correct);
  const gain = addXp(s, xp, now);
  return { xp, ...gain, badges: checkBadges(s, now.getTime()) };
}

// «Молния»: 60 секунд на скорость. Опыт — половина очков (не больше XP.blitzMax), рекорд — свой у каждой тропы.
export function finishBlitz(s, courseId, result, now = new Date()) {
  s.blitz = s.blitz || {};
  const prev = s.blitz[courseId] || 0;
  const record = result.score > prev;
  if (record) s.blitz[courseId] = result.score;
  const st = s.stats;
  st.blitz = (st.blitz || 0) + 1;
  st.answers += result.answers; st.correct += result.correct;
  st.bestCombo = Math.max(st.bestCombo, result.bestCombo || 0);
  const xp = Math.min(XP.blitzMax, Math.ceil(result.score / 2));
  const coins = addCoins(s, Math.min(COINS.blitzMax, Math.floor(result.score / 4)));
  const gain = addXp(s, xp, now);
  return { xp, coins, record, prev, ...gain, badges: checkBadges(s, now.getTime()) };
}

// Детская тропа: уровень лабиринта пройден на stars звёзд (1–3).
// Опыт: 10 за первое прохождение и по 3 за каждую новую звезду сверх прежнего рекорда.
// Тропа «Думай и решай»: звёзды за головоломку, награда — только за новые звёзды
export function finishThink(s, id, stars, now = new Date()) {
  s.think = s.think || {};
  const prev = s.think[id] || 0;
  if (stars <= prev) return { xp: 0, coins: 0, prev, first: false, level: false, badges: [] };
  s.think[id] = stars;
  const xp = (prev ? 0 : 12) + (stars - Math.max(prev, 1)) * 3;
  const coins = addCoins(s, (stars - prev) * COINS.kidsStar);
  const gain = addXp(s, xp, now);
  return { xp, coins, prev, first: !prev, ...gain, badges: checkBadges(s, now.getTime()) };
}

// Мастерская игр: правило заработало в игре. Последнее правило открывает мастерскую.
export function finishGameStep(s, tpl, idx, total, now = new Date()) {
  s.gameSteps = s.gameSteps || {};
  if ((s.gameSteps[tpl] || 0) > idx) return { xp: 0, coins: 0, last: false, badges: [] };
  s.gameSteps[tpl] = idx + 1;
  const last = idx + 1 >= total, xp = last ? 25 : 8;
  const coins = addCoins(s, last ? 15 : 3);
  const gain = addXp(s, xp, now);
  return { xp, coins, last, ...gain, badges: checkBadges(s, now.getTime()) };
}

export function finishKids(s, levelId, stars, now = new Date()) {
  s.kids = s.kids || {};
  const prev = s.kids[levelId] || 0;
  if (stars <= prev) return { xp: 0, coins: 0, prev, first: false, level: false, badges: [] };
  s.kids[levelId] = stars;
  const xp = (prev ? 0 : 10) + (stars - Math.max(prev, 1)) * 3;
  const coins = addCoins(s, (stars - prev) * COINS.kidsStar);
  const gain = addXp(s, xp, now);
  return { xp, coins, prev, first: !prev, ...gain, badges: checkBadges(s, now.getTime()) };
}

export function openChest(s, nodeId, now = new Date()) {
  if (s.done[nodeId]) return null;
  s.done[nodeId] = now.getTime();
  const freeze = (s.freezes || 0) < MAX_FREEZES;
  if (freeze) s.freezes = (s.freezes || 0) + 1;
  const coins = addCoins(s, COINS.chest);
  const gain = addXp(s, XP.chest, now);
  return { xp: XP.chest, coins, freeze, ...gain, badges: checkBadges(s, now.getTime()) };
}

// ---------- магазин скинов ----------
// kind: 'color' | 'acc'. Купленное остаётся навсегда; надеть можно любой купленный скин.
export function buySkin(s, kind, item) {
  s.skin = s.skin || { owned: ['classic', 'none'], color: 'classic', acc: 'none' };
  if (s.skin.owned.includes(item.id)) { s.skin[kind] = item.id; return { ok: true, equipped: true }; }
  if (item.rare) return { ok: false, rare: item.rare }; // редкое не купить, только заработать
  if ((s.coins || 0) < item.price) return { ok: false, need: item.price - (s.coins || 0) };
  s.coins -= item.price;
  s.skin.owned.push(item.id);
  s.skin[kind] = item.id;
  return { ok: true, bought: true, badges: checkBadges(s) };
}
