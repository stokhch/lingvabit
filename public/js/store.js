// Прогресс ученика хранится в браузере (localStorage, а если он недоступен — в памяти).
const KEY = 'lingvabit.v1';
const mem = {};
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { mem[k] = v; } },
  del(k) { try { localStorage.removeItem(k); } catch { delete mem[k]; } }
};

export function emptyState() {
  return {
    v: 1, name: 'Ученик', home: 'kids', course: 'py', goal: 30, mute: false, createdAt: Date.now(),
    xp: 0, xpLog: {}, streak: 0, bestStreak: 0, lastActive: null, freezes: 0,
    done: {},          // пройденные узлы тропы: { nodeId: время }
    cards: {},         // интервальные повторения: { itemUid: карточка SM-2 }
    badges: {},        // { badgeId: время }
    blitz: {},         // рекорды «Молнии»: { courseId: очки }
    kids: {},          // детская тропа: { levelId: звёзды }
    kidsCode: {},
    think: {},         // тропа «Думай и решай»: { puzzleId: звёзды }      // последняя программа на каждом уровне лабиринта
    gameSteps: {},     // мастерская игр: { шаблон: сколько правил собрано }
    gameDraft: {},     // черновик игры: { шаблон: { rules, set } }
    projects: [],      // свои проекты (projects.js)
    projectKinds: {},  // виды проектов, которые уже делал: { kind: время }
    daily: { last: null, streak: 0, best: 0, total: 0 }, // задание дня
    coins: 0,          // монеты: зарабатываются только учёбой, тратятся в магазине
    skin: { owned: ['classic', 'none'], color: 'classic', acc: 'none' }, // скины Бита
    stats: { lessons: 0, perfect: 0, answers: 0, correct: 0, queries: 0, reviews: 0, sandbox: 0, bestCombo: 0, bosses: 0, flawless: 0, bossLost: 0, blitz: 0 }
  };
}

export const store = {
  state: null,
  load() {
    let s = null;
    try { s = JSON.parse(ls.get(KEY)); } catch { s = null; }
    const base = emptyState();
    this.state = s ? { ...base, ...s, stats: { ...base.stats, ...(s.stats || {}) } } : base;
    // Раньше все начинали с PostgreSQL. У кого уже есть прогресс, тот остаётся на своей тропе.
    if (s && !s.home) this.state.home = (s.xp > 0 || Object.keys(s.done || {}).length) ? 'course' : 'kids';
    if (s && !s.course) this.state.course = 'pg';
    return this.state;
  },
  save() { ls.set(KEY, JSON.stringify(this.state)); },
  reset() { ls.del(KEY); this.state = emptyState(); this.save(); }
};

// Объединить прогресс из браузера и с сервера (при входе в аккаунт): ничего не теряется.
// Основа — состояние с большим опытом; пройденное, звёзды, покупки и рекорды складываются.
export function mergeStates(a, b) {
  if (!a) return b; if (!b) return a;
  const [main, other] = (a.xp || 0) >= (b.xp || 0) ? [a, b] : [b, a];
  const out = structuredClone(main);
  const maxMap = k => { out[k] = { ...(other[k] || {}), ...(main[k] || {}) }; for (const [id, v] of Object.entries(other[k] || {})) if (typeof v === 'number') out[k][id] = Math.max(v, main[k]?.[id] ?? 0); };
  for (const k of ['done', 'badges', 'kids', 'think', 'gameSteps', 'blitz', 'xpLog', 'obby']) maxMap(k);
  out.gameDraft = { ...(other.gameDraft || {}), ...(main.gameDraft || {}) };
  out.cards = { ...(other.cards || {}), ...(main.cards || {}) };
  out.kidsCode = { ...(other.kidsCode || {}), ...(main.kidsCode || {}) };
  out.stats = { ...(other.stats || {}), ...(main.stats || {}) };
  for (const [k, v] of Object.entries(other.stats || {})) out.stats[k] = Math.max(v || 0, main.stats?.[k] || 0);
  const pj = new Map([...(other.projects || []), ...(main.projects || [])].map(p => [p.id, p]));
  out.projects = [...pj.values()].sort((x, y) => (y.at || 0) - (x.at || 0)).slice(0, 20);
  out.projectKinds = { ...(other.projectKinds || {}), ...(main.projectKinds || {}) };
  const da = main.daily || {}, db = other.daily || {};
  out.daily = (db.last || '') > (da.last || '') ? { ...db } : { ...da };
  out.daily.best = Math.max(da.best || 0, db.best || 0); out.daily.total = Math.max(da.total || 0, db.total || 0);
  out.bestStreak = Math.max(main.bestStreak || 0, other.bestStreak || 0);
  out.coins = Math.max(main.coins || 0, other.coins || 0);
  const owned = new Set([...(main.skin?.owned || []), ...(other.skin?.owned || [])]);
  out.skin = { ...(other.skin || {}), ...(main.skin || {}), owned: [...owned] };
  if (main.room || other.room) {
    const ra = main.room || {}, rb = other.room || {};
    out.room = { ...rb, ...ra, owned: [...new Set([...(ra.owned || []), ...(rb.owned || [])])], walls: [...new Set([...(ra.walls || []), ...(rb.walls || [])])], slots: { ...(rb.slots || {}), ...(ra.slots || {}) } };
  }
  return out;
}
