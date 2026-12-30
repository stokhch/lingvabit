import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createAccounts, leaderboard } from '../accounts.js';
import { memoryStore } from '../storage.js';
import { validNick, autoNick, nickText } from '../public/js/data/nicks.js';

const NOW = new Date('2026-12-30T12:00:00').getTime();
const users = {
  'local:a': { id: 'local:a', email: 'a@x.ru', name: 'Аня Иванова', state: { xp: 500, xpLog: { '2026-12-30': 10 }, streak: 4, rankNick: [0, 0], skin: { color: 'lava', acc: 'cap' } } },
  'local:b': { id: 'local:b', email: 'b@x.ru', name: 'Боря', state: { xp: 100, xpLog: { '2026-12-29': 90, '2026-12-01': 50 } } },
  'local:c': { id: 'local:c', email: 'c@x.ru', name: 'Скрытый', state: { xp: 900, hideRank: true } },
  'local:d': { id: 'local:d', email: 'd@x.ru', name: 'Новичок', state: { xp: 0 } }
};

test('рейтинг: неделя и всё время, скрытые и новички не попадают', () => {
  const w = leaderboard(users, { by: 'week', now: NOW, meId: 'local:b' });
  assert.deepEqual(w.top.map(r => r.week), [90, 10]);
  assert.equal(w.total, 2); assert.equal(w.me.rank, 1);
  const all = leaderboard(users, { by: 'all', now: NOW });
  assert.deepEqual(all.top.map(r => r.xp), [500, 100]);
  assert.equal(all.top[0].nick, nickText([0, 0]));
  assert.equal(all.top[0].skin.color, 'lava');
});

test('в рейтинге нет почты, имени из регистрации и id', () => {
  const json = JSON.stringify(leaderboard(users, { by: 'all', now: NOW, meId: 'local:a' }));
  for (const bad of ['a@x.ru', 'Аня', 'Боря', 'local:']) assert.ok(!json.includes(bad), bad);
});

test('ник только из готовых слов; чужой текст вместо ника не проходит', () => {
  assert.ok(validNick([3, 5])); assert.ok(!validNick(['<b>', 1])); assert.ok(!validNick([999, 0])); assert.ok(!validNick('Вася'));
  const u = { x: { id: 'local:x', state: { xp: 5, rankNick: 'Настоящее Имя' } } };
  assert.equal(leaderboard(u).top[0].nick, nickText(autoNick('local:x')));
});

test('адрес /api/leaderboard отвечает и без входа', async () => {
  const acc = await createAccounts({ store: memoryStore() });
  const srv = http.createServer((req, res) => acc.handle(req, res, new URL(req.url, 'http://x')));
  await new Promise(r => srv.listen(0, r));
  const r = await fetch(`http://127.0.0.1:${srv.address().port}/api/leaderboard?by=all`);
  assert.equal(r.status, 200); assert.deepEqual((await r.json()).top, []);
  srv.close();
});
