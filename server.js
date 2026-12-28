// Лингвабит — простой сервер без внешних зависимостей (Node.js 18+).
// Раздаёт ./public, Postgres для браузера (PGlite) по адресу /vendor/pglite/ и Python для браузера (Pyodide) по /vendor/pyodide/.
//   GET /api/health — проверка для Render.
//   /api/config, /api/register, /api/login, /api/logout, /api/me, /api/state — аккаунты (accounts.js).
// Переменные окружения: DATABASE_URL — PostgreSQL для аккаунтов (Neon и т. п.), LINGVA_URL — адрес Лингвы,
// чтобы входить тем же аккаунтом. Без входа всё работает как раньше: прогресс хранится в браузере.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openStore } from './storage.js';
import { createAccounts } from './accounts.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const PGLITE = path.join(ROOT, 'node_modules', '@electric-sql', 'pglite', 'dist');
const PYODIDE = path.join(ROOT, 'node_modules', 'pyodide');
const PORT = Number(process.env.PORT || 3000);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.data': 'application/octet-stream', '.map': 'application/json', '.mjs': 'text/javascript; charset=utf-8', '.zip': 'application/zip' };

// Путь запроса → файл внутри разрешённой папки (или null)
export function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  let base = PUBLIC;
  if (p.startsWith('/vendor/pglite/')) { base = PGLITE; p = p.slice('/vendor/pglite'.length); }
  else if (p.startsWith('/vendor/pyodide/')) { base = PYODIDE; p = p.slice('/vendor/pyodide'.length); }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(base, p));
  return file.startsWith(base + path.sep) ? file : null;
}

let accounts = null;
const server = http.createServer((req, res) => {
  if (req.url === '/api/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"ok":true}'); }
  if (req.url.startsWith('/api/')) {
    if (!accounts) { res.writeHead(503, { 'content-type': 'application/json' }); return res.end('{"error":"Сервер запускается"}'); }
    return accounts.handle(req, res, new URL(req.url, 'http://x'));
  }
  const file = resolveFile(req.url);
  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('Не найдено'); }
  const ext = path.extname(file);
  res.writeHead(200, { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': file.startsWith(PGLITE) || file.startsWith(PYODIDE) ? 'public, max-age=604800' : 'no-cache' });
  fs.createReadStream(file).pipe(res);
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const store = await openStore({ databaseUrl: process.env.DATABASE_URL, dataDir: process.env.LINGVABIT_DATA || path.join(ROOT, 'data') });
  accounts = await createAccounts({ store, lingvaUrl: process.env.LINGVA_URL || '' });
  console.log(`Хранилище: ${store.kind === 'postgres' ? 'PostgreSQL (DATABASE_URL)' : 'файл data/db.json (на Render пропадёт при перезапуске!)'}; вход ${process.env.LINGVA_URL ? 'через Лингву: ' + process.env.LINGVA_URL : 'по своим аккаунтам'}`);
  server.listen(PORT, () => console.log(`Лингвабит: http://localhost:${PORT}`));
}
