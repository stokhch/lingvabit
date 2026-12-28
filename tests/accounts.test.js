import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createAccounts, hashPassword, checkPassword } from '../accounts.js';
import { memoryStore } from '../storage.js';

async function serve(opts) {
  const acc = await createAccounts({ store: memoryStore(), ...opts });
  const srv = http.createServer((req, res) => acc.handle(req, res, new URL(req.url, 'http://x')));
  await new Promise(r => srv.listen(0, r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const call = async (method, path, body, token) => {
    const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, data: await r.json() };
  };
  return { call, close: () => srv.close(), acc };
}

test('пароль хранится как scrypt-хеш', () => {
  const h = hashPassword('secret1');
  assert.ok(!h.includes('secret1'));
  assert.ok(checkPassword('secret1', h)); assert.ok(!checkPassword('nope', h)); assert.ok(!checkPassword('x', 'bad'));
});

test('свои аккаунты: регистрация, вход, прогресс на сервере, выход', async () => {
  const { call, close } = await serve({});
  assert.equal((await call('GET', '/api/config')).data.lingva, false);
  const reg = await call('POST', '/api/register', { email: 'Kid@Example.com', name: 'Тим', password: 'qwerty1' });
  assert.equal(reg.status, 201); assert.equal(reg.data.user.email, 'kid@example.com');
  assert.equal((await call('POST', '/api/register', { email: 'kid@example.com', password: 'qwerty1' })).status, 409);
  assert.equal((await call('POST', '/api/login', { email: 'kid@example.com', password: 'wrong' })).status, 401);
  const { token } = (await call('POST', '/api/login', { email: 'kid@example.com', password: 'qwerty1' })).data;
  assert.equal((await call('GET', '/api/state', null, token)).data.state, null);
  assert.equal((await call('PUT', '/api/state', { state: { xp: 42, coins: 7 } }, token)).status, 200);
  assert.equal((await call('GET', '/api/state', null, token)).data.state.xp, 42);
  assert.equal((await call('GET', '/api/state')).status, 401);
  await call('POST', '/api/logout', null, token);
  assert.equal((await call('GET', '/api/me', null, token)).status, 401);
  close();
});

test('вход через Лингву: тот же e-mail и пароль, Лингва не меняется', async () => {
  const calls = [];
  const fakeLingva = async (url, init) => {
    calls.push([url, JSON.parse(init.body)]);
    const b = JSON.parse(init.body);
    if (url.endsWith('/api/login') && b.password === 'lingva-pass') return { ok: true, status: 200, json: async () => ({ token: 'lingva-token', user: { id: 'u1', email: b.email, name: 'Аня' } }) };
    if (url.endsWith('/api/register')) return { ok: false, status: 409, json: async () => ({ error: 'Такой e-mail уже зарегистрирован' }) };
    return { ok: false, status: 401, json: async () => ({ error: 'Неверный e-mail или пароль' }) };
  };
  const { call, close, acc } = await serve({ lingvaUrl: 'https://lingva.example/', fetchImpl: fakeLingva });
  assert.equal((await call('GET', '/api/config')).data.lingva, true);
  const ok = await call('POST', '/api/login', { email: 'anya@example.com', password: 'lingva-pass' });
  assert.equal(ok.status, 200); assert.equal(ok.data.user.name, 'Аня'); assert.equal(ok.data.user.via, 'lingva');
  assert.notEqual(ok.data.token, 'lingva-token'); // свой токен, токен Лингвы не хранится и не отдаётся
  assert.equal(calls[0][0], 'https://lingva.example/api/login');
  const bad = await call('POST', '/api/login', { email: 'anya@example.com', password: 'x' });
  assert.equal(bad.status, 401); assert.match(bad.data.error, /Неверный/);
  assert.equal((await call('POST', '/api/register', { email: 'anya@example.com', password: 'lingva-pass' })).status, 409);
  await call('PUT', '/api/state', { state: { xp: 5 } }, ok.data.token);
  const again = await call('POST', '/api/login', { email: 'anya@example.com', password: 'lingva-pass' });
  assert.equal((await call('GET', '/api/state', null, again.data.token)).data.state.xp, 5);
  assert.ok(!JSON.stringify(acc.db).includes('lingva-pass'));
  close();
});

test('Лингва не отвечает — понятная ошибка', async () => {
  const { call, close } = await serve({ lingvaUrl: 'https://lingva.example', fetchImpl: async () => { throw new Error('down'); } });
  const r = await call('POST', '/api/login', { email: 'a@b.cd', password: 'pppppp' });
  assert.equal(r.status, 502); assert.match(r.data.error, /не отвечает/);
  close();
});
