// Проверка ответа, написанного словами. Засчитываем другие верные варианты:
// сокращения (у.т., ут, ПГУ), е/ё, дефис или пробел, другой порядок слов, другое окончание и мелкую опечатку.
// Опечатку засчитываем с показом правильного написания, но только если она не ближе к ответу другой карточки.
// Команды и код так не проверяются: там опечатка — ошибка (см. isCorrect в lesson.js).

const clean = s => String(s ?? '').toLowerCase().replace(/ё/g, 'е')
  .replace(/[«»"'“”()]/g, ' ').replace(/[.,;:!?]/g, ' ').replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim();
const compact = s => clean(s).replace(/\s+/g, '');
const words = s => clean(s).split(' ').filter(Boolean);
const stem = w => w.length <= 4 ? w : w.slice(0, Math.max(4, w.length - 2));

// Сокращения карточки: из первых букв слов («условное топливо» → «ут») и из пояснения («Сокращённо ПГУ», «Обозначают α»)
export function abbreviations(item) {
  const out = new Set();
  const ws = words(item.a).filter(w => w.length > 2);
  if (ws.length >= 2) out.add(ws.map(w => w[0]).join(''));
  const re = /(?:Сокращ[её]нно|сокращ[её]нно|Обозначают|обозначают|её ещё называют|его ещё называют|Её ещё называют|Его ещё называют)\s+([^\s.,;:]+(?:\s+или\s+[^\s.,;:]+)?)/g;
  for (const m of String(item.h || '').matchAll(re)) for (const v of m[1].split(/\s+или\s+/)) out.add(compact(v));
  return [...out].filter(Boolean);
}

function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const typoLimit = n => n >= 9 ? 2 : n >= 5 ? 1 : 0;

// Совпадает ли по смыслу (без опечаток): точное, сокращение, порядок слов, окончания
function sameWords(answer, variant) {
  if (compact(answer) === compact(variant)) return true;
  const a = words(answer), v = words(variant);
  if (!a.length || a.length !== v.length) return false;
  const sa = a.map(stem).sort(), sv = v.map(stem).sort();
  return sa.every((x, i) => x === sv[i]);
}

// others — ответы других карточек тропы, чтобы опечатка не превратила ответ в другой термин
export function checkWords(answer, item, others = []) {
  const variants = [item.a, ...(item.alt || [])];
  const ans = compact(answer);
  if (!ans) return { ok: false };
  if (variants.some(v => sameWords(answer, v))) return { ok: true };
  if (abbreviations(item).includes(ans)) return { ok: true, note: `Засчитано сокращение. Полностью: ${item.a}` };
  // мелкая опечатка
  for (const v of variants) {
    const d = lev(ans, compact(v));
    if (d > 0 && d <= typoLimit(compact(v).length)) {
      const closer = others.some(o => o !== item.a && lev(ans, compact(o)) <= d);
      if (!closer) return { ok: true, note: `Засчитано, но правильно пишется: ${v}` };
    }
  }
  return { ok: false };
}
