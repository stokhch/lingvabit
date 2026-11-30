// Лингвабит — простой сервер без внешних зависимостей (Node.js 18+).
// Раздаёт ./public и Postgres для браузера (PGlite) из node_modules по адресу /vendor/pglite/.
//   GET /api/health — проверка для Render.
// Прогресс пока хранится в браузере ученика; аккаунты и рейтинг можно перенести из Лингвы.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const PGLITE = path.join(ROOT, 'node_modules', '@electric-sql', 'pglite', 'dist');
const PORT = Number(process.env.PORT || 3000);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.data': 'application/octet-stream', '.map': 'application/json' };

// Путь запроса → файл внутри разрешённой папки (или null)
export function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  let base = PUBLIC;
  if (p.startsWith('/vendor/pglite/')) { base = PGLITE; p = p.slice('/vendor/pglite'.length); }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(base, p));
  return file.startsWith(base + path.sep) ? file : null;
}

const server = http.createServer((req, res) => {
  if (req.url === '/api/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"ok":true}'); }
  const file = resolveFile(req.url);
  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('Не найдено'); }
  const ext = path.extname(file);
  res.writeHead(200, { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': file.startsWith(PGLITE) ? 'public, max-age=604800' : 'no-cache' });
  fs.createReadStream(file).pipe(res);
});

if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(PORT, () => console.log(`Лингвабит: http://localhost:${PORT}`));
