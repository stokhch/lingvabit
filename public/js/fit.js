// Подбор курсов по возрасту и уровню ученика (указывается в профиле, хранится только в браузере и аккаунте).
// Для тем энциклопедии (космос, динозавры…) важен только возраст. Для программирования и профессиональных троп —
// ещё и уровень: новичку не советуем курс для опытных, а опытному — курс для начинающих.
import { AUDIENCE } from './data/audience.js';
import { WORLDS, GROWNUP } from './data/worlds.js';

export const AGE_GROUPS = [
  { id: 'a7', title: '7–8 лет', v: 8 },
  { id: 'a9', title: '9–12 лет', v: 11 },
  { id: 'a13', title: '13–15 лет', v: 14 },
  { id: 'a16', title: '16–17 лет', v: 16 },
  { id: 'adult', title: 'Взрослый', v: 25 }
];
export const FIT_LEVELS = [
  { v: 0, title: 'Ещё не программирую', short: 'С нуля' },
  { v: 1, title: 'Немного пробую', short: 'Начальный' },
  { v: 2, title: 'Уверенно пишу программы', short: 'Средний' },
  { v: 3, title: 'Работаю в IT', short: 'Опытный' }
];

// «10–12 лет» → {min:10,max:12}, «9+ лет» → {min:9}, «Взрослым» → {min:18}
export function ageRange(text) {
  const t = String(text || '');
  if (/взросл/i.test(t)) return { min: 18, max: null };
  const m = t.match(/(\d+)\s*[–-]\s*(\d+)/);
  if (m) return { min: +m[1], max: +m[2] };
  const p = t.match(/(\d+)/);
  return { min: p ? +p[1] : 0, max: null };
}

const TECH = new Set([...(WORLDS.find(w => w.id === 'tech')?.items || []), ...GROWNUP.items].filter(x => typeof x === 'string'));
export const isTech = id => TECH.has(id);

// Подходит ли курс и насколько: null — не подходит, иначе очки (больше — ближе)
export function fitScore(id, fit) {
  const a = AUDIENCE[id];
  if (!a || !fit) return null;
  const age = AGE_GROUPS.find(g => g.id === fit.age)?.v ?? 25, lvl = fit.level ?? 0;
  const r = ageRange(a.age);
  if (age + 1 < r.min) return null;                       // рано по возрасту
  if (r.max !== null && age > r.max + 3) return null;      // детский курс для тех, кто заметно старше
  if (a.anyLevel) return 3.6;                              // профессия без программирования: опыт в коде не важен, только возраст
  if (!isTech(id)) return 1.5;                              // темы энциклопедии — только по возрасту
  if (a.level > lvl + 1) return null;                       // слишком сложно
  if (lvl >= 2 && a.level < lvl - 1) return null;           // слишком просто для опытного
  return 3 - Math.abs(a.level - lvl) + (a.level >= lvl ? 0.5 : 0);
}

export function recommend(ids, fit) {
  return ids.map(id => ({ id, score: fitScore(id, fit) })).filter(x => x.score !== null).sort((x, y) => y.score - x.score).map(x => x.id);
}
