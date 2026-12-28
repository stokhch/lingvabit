// Хранилище аккаунтов и прогресса Лингвабита (устроено как в Лингве).
// Если задан DATABASE_URL — всё лежит в PostgreSQL (например, бесплатный Neon) одной JSON-записью
// в своей таблице lingvabit_store. Можно указать ту же базу, что у Лингвы: её таблицы не трогаются.
// Иначе — файл db.json в папке LINGVABIT_DATA (по умолчанию ./data). На бесплатном Render диск временный,
// поэтому для настоящего сайта нужен DATABASE_URL.
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';

const EMPTY = () => ({ users: {}, sessions: {} });
const normalize = db => (!db || typeof db !== 'object') ? EMPTY() : { ...db, users: db.users || {}, sessions: db.sessions || {} };

export function memoryStore() {
  let data = EMPTY();
  return { kind: 'memory', async load() { return normalize(structuredClone(data)); }, async save(json) { data = JSON.parse(json); }, async close() {} };
}

export async function fileStore(dataDir) {
  const file = path.join(dataDir, 'db.json');
  fs.mkdirSync(dataDir, { recursive: true });
  return {
    kind: 'file',
    async load() {
      try { return normalize(JSON.parse(await fsp.readFile(file, 'utf8'))); }
      catch (e) { if (e.code === 'ENOENT') return EMPTY(); throw e; }
    },
    async save(json) { const tmp = file + '.tmp'; await fsp.writeFile(tmp, json); await fsp.rename(tmp, file); },
    async close() {}
  };
}

export async function pgStore(url) {
  const pg = (await import('pg')).default;
  const pool = new pg.Pool({ connectionString: url, max: 2, idleTimeoutMillis: 10_000 });
  pool.on('error', e => console.error('PostgreSQL:', e.message));
  await pool.query(`CREATE TABLE IF NOT EXISTS lingvabit_store (
    id text PRIMARY KEY,
    data jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`);
  return {
    kind: 'postgres',
    async load() { const r = await pool.query(`SELECT data FROM lingvabit_store WHERE id = 'main'`); return normalize(r.rows[0]?.data); },
    async save(json) {
      await pool.query(`INSERT INTO lingvabit_store (id, data, updated_at) VALUES ('main', $1, now())
        ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`, [json]);
    },
    async close() { await pool.end(); }
  };
}

export const openStore = ({ databaseUrl, dataDir }) => databaseUrl ? pgStore(databaseUrl) : fileStore(dataDir);
