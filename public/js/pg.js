// Настоящий PostgreSQL прямо в браузере (PGlite — Postgres, собранный в WebAssembly).
// Каждое задание выполняется внутри транзакции, которая потом откатывается:
// учебная база всегда остаётся в исходном виде, а ученик может смело писать UPDATE и DELETE.
// Функции сравнения результатов — чистые, их проверяют тесты.
import { DEMO_SQL } from './data/pg-demo.js';

export const PGLITE_URL = 'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.6.1/dist/index.js';

let dbPromise = null;

// В браузере PGlite берётся с нашего сервера (/vendor/pglite/), а если его там нет — с CDN.
// В тестах конструктор передают явно.
export function openDb(PGliteCtor) {
  if (!dbPromise) dbPromise = (async () => {
    let Ctor = PGliteCtor;
    if (!Ctor) {
      let mod;
      try { mod = await import(/* @vite-ignore */ new URL('../vendor/pglite/index.js', import.meta.url).href); }
      catch { mod = await import(/* @vite-ignore */ PGLITE_URL); }
      Ctor = mod.PGlite;
    }
    const db = new Ctor();
    await db.exec(DEMO_SQL);
    return db;
  })();
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

// Выполнить SQL в транзакции с откатом. Возвращает результат последней команды
// (или запроса check, если он задан — для заданий на INSERT/UPDATE/CREATE).
export async function runSql(db, sql, check = '') {
  await db.exec('BEGIN');
  try {
    const res = await db.exec(sql, { rowMode: 'array' });
    let last = [...res].reverse().find(r => r.fields?.length) || res[res.length - 1] || { rows: [], fields: [] };
    const affected = res[res.length - 1]?.affectedRows;
    if (check) last = await db.query(check, [], { rowMode: 'array' });
    return { ok: true, fields: (last.fields || []).map(f => f.name), rows: last.rows || [], affected };
  } catch (e) {
    return { ok: false, error: e.message, code: e.code, hint: hintFor(e) };
  } finally {
    await db.exec('ROLLBACK').catch(() => {});
  }
}

// Подсказка на русском по коду ошибки Postgres
const HINTS = {
  '42601': 'Синтаксическая ошибка: проверь запятые, кавычки и порядок слов.',
  '42P01': 'Такой таблицы нет. Загляни в список таблиц под заданием.',
  '42703': 'Такого столбца нет. Проверь имя столбца.',
  '42803': 'Столбец должен быть в GROUP BY или внутри агрегатной функции.',
  '42883': 'Такой функции или оператора нет для этих типов. Возможно, нужно привести тип через ::.',
  '22P02': 'Значение не подходит к типу столбца.',
  '23505': 'Такое значение уже есть, а столбец уникальный.',
  '23503': 'На эту строку ссылаются другие таблицы (или ты ссылаешься на несуществующую).',
  '23502': 'Обязательный столбец (NOT NULL) остался пустым.',
  '42P07': 'Такая таблица или индекс уже существует.'
};
export const hintFor = e => HINTS[e?.code] || '';

// ---------- сравнение результатов ----------
const NUM = /^-?\d+(\.\d+)?$/;
export function cell(v) {
  if (v === null || v === undefined) return 'NULL';
  if (v instanceof Date) return isNaN(v) ? String(v) : v.toISOString();
  if (typeof v === 'number') return String(Number(v.toFixed(6)));
  if (typeof v === 'string' && NUM.test(v)) return String(Number(Number(v).toFixed(6)));
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

// Совпадают ли наборы строк. Имена столбцов не важны, важны значения.
// ordered: важен ли порядок строк (только если в задании просят сортировку).
export function sameRows(a, b, ordered = false) {
  if (!a || !b || a.length !== b.length) return false;
  const key = r => r.map(cell).join('␟');
  const ka = a.map(key), kb = b.map(key);
  if (!ordered) { ka.sort(); kb.sort(); }
  return ka.every((k, i) => k === kb[i]);
}

// Проверка задания: запрос ученика и эталон, оба в откатываемых транзакциях
export async function checkQuery(db, task, sql) {
  const mine = await runSql(db, sql, task.check);
  if (!mine.ok) return { ok: false, mine };
  const ref = await runSql(db, task.sol, task.check);
  if (!ref.ok) return { ok: false, mine, ref };
  const ok = sameRows(mine.rows, ref.rows, !!task.ordered) && (!!task.check || mine.fields.length === ref.fields.length);
  return { ok, mine, ref };
}
