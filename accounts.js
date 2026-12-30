// Аккаунты Лингвабита и прогресс на сервере.
// Если задан LINGVA_URL (адрес сайта Лингвы), вход и регистрация идут через Лингву: тот же e-mail и пароль
// подходят в обоих приложениях. Лингвабит спрашивает Лингву через её обычный API (/api/login, /api/register)
// и ничего не меняет в её коде и данных; свой прогресс он хранит в своём хранилище.
// Без LINGVA_URL работают собственные аккаунты (e-mail и пароль, пароль хранится как scrypt-хеш).
//   GET  /api/config                         -> { accounts, lingva }
//   POST /api/register {email, name, password} -> { token, user }
//   POST /api/login    {email, password}       -> { token, user }
//   POST /api/logout
//   GET  /api/me                              -> { user }
//   GET  /api/state / PUT /api/state {state}  -> прогресс
import crypto from 'node:crypto';

const SESSION_TTL = 90 * 86400000;
const MAX_BODY = 512 * 1024;

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`;
}
export function checkPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const probe = crypto.scryptSync(password, salt, 64);
  return probe.length === Buffer.from(hash, 'hex').length && crypto.timingSafeEqual(probe, Buffer.from(hash, 'hex'));
}

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(data));
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { reject(Object.assign(new Error('too large'), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch { reject(Object.assign(new Error('bad json'), { status: 400 })); } });
    req.on('error', reject);
  });
}

import { validNick, autoNick, nickText } from './public/js/data/nicks.js';

// Рейтинг: только ник из готовых слов, скин Бита и очки. Ни почты, ни имени, ни id наружу не уходит.
const dayKey = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function leaderboard(users, { by = 'week', meId = null, now = Date.now(), limit = 50 } = {}) {
  const week = new Set(Array.from({ length: 7 }, (_, i) => dayKey(now - i * 86400000)));
  const rows = [];
  for (const u of Object.values(users)) {
    const s = u.state && typeof u.state === 'object' ? u.state : {};
    if (s.hideRank) continue;
    const xp = Math.max(0, Math.floor(+s.xp || 0));
    const wk = Object.entries(s.xpLog || {}).reduce((a, [k, v]) => a + (week.has(k) ? Math.max(0, +v || 0) : 0), 0);
    const nick = validNick(s.rankNick) ? s.rankNick : autoNick(u.id);
    const skin = { color: String(s.skin?.color || 'classic').slice(0, 20), acc: String(s.skin?.acc || 'none').slice(0, 20) };
    rows.push({ nick: nickText(nick), skin, xp, week: Math.floor(wk), streak: Math.max(0, Math.floor(+s.streak || 0)), lingva: u.via === 'lingva', me: u.id === meId });
  }
  const key = by === 'all' ? 'xp' : 'week';
  rows.sort((a, b) => b[key] - a[key] || b.xp - a.xp);
  const meIdx = rows.findIndex(r => r.me);
  return { by: key === 'xp' ? 'all' : 'week', total: rows.length, top: rows.slice(0, limit).map((r, i) => ({ rank: i + 1, ...r })), me: meIdx >= 0 ? { rank: meIdx + 1, ...rows[meIdx] } : null };
}

export async function createAccounts({ store, lingvaUrl = '', fetchImpl = globalThis.fetch, now = () => Date.now() }) {
  const db = await store.load();
  let saving = Promise.resolve();
  const persist = () => { saving = saving.then(() => store.save(JSON.stringify(db))).catch(e => console.error('Сохранение:', e.message)); return saving; };
  const base = lingvaUrl.replace(/\/+$/, '');

  const attempts = new Map();
  const limited = ip => {
    const t = now(), list = (attempts.get(ip) || []).filter(x => t - x < 60_000);
    list.push(t); attempts.set(ip, list);
    if (attempts.size > 10000) attempts.clear();
    return list.length > 20;
  };
  const publicUser = u => ({ id: u.id, email: u.email, name: u.name, via: u.via });
  function newSession(userId) {
    const token = crypto.randomBytes(32).toString('base64url');
    db.sessions[token] = { userId, expires: now() + SESSION_TTL };
    for (const [k, s] of Object.entries(db.sessions)) if (s.expires < now()) delete db.sessions[k];
    persist();
    return token;
  }
  function auth(req) {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : '';
    const s = token && db.sessions[token];
    if (!s || s.expires < now() || !db.users[s.userId]) return null;
    return { token, user: db.users[s.userId] };
  }

  // Вход через Лингву: её ответ { token, user } превращаем в свой аккаунт lingva:<id>
  async function viaLingva(path, body) {
    let r;
    try {
      r = await fetchImpl(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(70_000) });
    } catch { return { status: 502, data: { error: 'Лингва сейчас не отвечает. Если она спала, подождите минуту и попробуйте ещё раз.' } }; }
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.user?.id) return { status: r.status === 200 ? 502 : r.status, data: { error: data.error || 'Лингва не пустила. Проверьте e-mail и пароль.' } };
    const id = 'lingva:' + data.user.id;
    const u = db.users[id] || (db.users[id] = { id, via: 'lingva', createdAt: now(), state: null });
    u.email = data.user.email; u.name = data.user.name || u.name || data.user.email;
    return { status: path.endsWith('register') ? 201 : 200, data: { token: newSession(id), user: publicUser(u) } };
  }

  async function handle(req, res, url) {
    const route = `${req.method} ${url.pathname}`;
    const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
    try {
      if (route === 'GET /api/config') return send(res, 200, { accounts: true, lingva: !!base, storage: store.kind });

      if (route === 'POST /api/register' || route === 'POST /api/login') {
        if (limited(ip)) return send(res, 429, { error: 'Слишком много попыток, подождите минуту' });
        const { email = '', name = '', password = '' } = await readJson(req);
        const em = String(email).trim().toLowerCase(), pw = String(password);
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return send(res, 400, { error: 'Введите корректный e-mail' });
        const register = route.endsWith('register');
        if (register && pw.length < 6) return send(res, 400, { error: 'Пароль должен быть не короче 6 символов' });
        if (base) {
          const r = await viaLingva(register ? '/api/register' : '/api/login', register ? { email: em, name: String(name).trim().slice(0, 40), password: pw } : { email: em, password: pw });
          return send(res, r.status, r.data);
        }
        const found = Object.values(db.users).find(u => u.via === 'local' && u.email === em);
        if (register) {
          if (found) return send(res, 409, { error: 'Такой e-mail уже зарегистрирован' });
          const id = 'local:' + crypto.randomUUID();
          db.users[id] = { id, via: 'local', email: em, name: String(name).trim().slice(0, 40) || em.split('@')[0], password: hashPassword(pw), createdAt: now(), state: null };
          return send(res, 201, { token: newSession(id), user: publicUser(db.users[id]) });
        }
        if (!found || !checkPassword(pw, found.password)) return send(res, 401, { error: 'Неверный e-mail или пароль' });
        return send(res, 200, { token: newSession(found.id), user: publicUser(found) });
      }

      const me = auth(req);
      if (route === 'GET /api/leaderboard') return send(res, 200, leaderboard(db.users, { by: url.searchParams.get('by') || 'week', meId: me?.user.id, now: now() }));
      if (route === 'POST /api/logout') { if (me) { delete db.sessions[me.token]; persist(); } return send(res, 200, { ok: true }); }
      if (!me) return send(res, 401, { error: 'Нужно войти' });
      if (route === 'GET /api/me') return send(res, 200, { user: publicUser(me.user) });
      if (route === 'GET /api/state') return send(res, 200, { state: me.user.state || null, updatedAt: me.user.updatedAt || 0 });
      if (route === 'PUT /api/state') {
        const { state } = await readJson(req);
        if (!state || typeof state !== 'object' || Array.isArray(state)) return send(res, 400, { error: 'Нет прогресса' });
        me.user.state = state; me.user.updatedAt = now(); persist();
        return send(res, 200, { ok: true, updatedAt: me.user.updatedAt });
      }
      return send(res, 404, { error: 'Нет такого адреса' });
    } catch (e) {
      return send(res, e.status || 500, { error: e.status ? 'Неверный запрос' : 'Ошибка сервера' });
    }
  }
  return { handle, flush: () => saving, db };
}
