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
    kidsCode: {},      // последняя программа на каждом уровне лабиринта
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
