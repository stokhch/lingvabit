// Поиск троп: по названию, описанию, ключевым словам, разделам и карточкам.
// Находит и тропы, спрятанные подбором по профилю.
import { KEYWORDS, SPECIAL_TEXT } from './data/keywords.js';

export const norm = t => String(t || '').toLowerCase().replace(/ё/g, 'е');

// Текст тропы для поиска с весами: ключевые слова и название важнее карточек
export function searchIndex(courses) {
  const idx = courses.map(c => ({
    id: c.id,
    head: norm([c.title, c.short, c.hero, ...(KEYWORDS[c.id] || [])].join(' | ')),
    body: norm([c.about, ...c.units.flatMap(u => [u.title, u.goal, ...u.items.map(i => i.a + ' ' + i.q)])].join(' | '))
  }));
  for (const [id, text] of Object.entries(SPECIAL_TEXT)) idx.push({ id, head: norm(text + ' ' + (KEYWORDS[id] || []).join(' ')), body: '' });
  return idx;
}

// Слова запроса ищем по началу слова, чтобы «котл» находил «котёл», а «контейнеры» — «контейнер»
const stem = w => w.length > 5 ? w.slice(0, w.length - 2) : w.length > 3 ? w.slice(0, w.length - 1) : w;

export function searchCourses(idx, query) {
  const words = norm(query).split(/[\s,.;:!?«»"]+/).filter(w => w.length >= 2).map(stem);
  if (!words.length) return [];
  return idx.map(e => {
    let score = 0;
    for (const w of words) {
      const h = e.head.includes(w), b = e.body.includes(w);
      if (!h && !b) return null;   // каждое слово запроса должно найтись
      score += h ? 3 : 1;
    }
    return { id: e.id, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score).map(x => x.id);
}
