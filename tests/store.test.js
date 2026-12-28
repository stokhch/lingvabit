import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../public/js/store.js';

test('новый ученик начинает с «Бит в лабиринте»', () => {
  store.reset();
  assert.equal(store.load().home, 'kids');
});

test('у кого уже есть прогресс, тот остаётся на своей тропе PostgreSQL', () => {
  store.state = { xp: 40, done: { 'psql-1': 1 }, course: 'pg' };
  store.save();
  const s = store.load();
  assert.equal(s.home, 'course');
  assert.equal(s.course, 'pg');
  assert.equal(s.done['psql-1'], 1);
  store.state = { xp: 0, done: {} }; store.save();
  assert.equal(store.load().home, 'kids');
  store.reset();
});

import { mergeStates, emptyState } from '../public/js/store.js';
test('при входе прогресс браузера и аккаунта объединяется без потерь', () => {
  const server = { ...emptyState(), xp: 100, done: { 'psql-1': 5 }, kids: { k1: 2 }, coins: 30, skin: { owned: ['classic', 'none', 'cap'], color: 'classic', acc: 'cap' } };
  const local = { ...emptyState(), xp: 20, done: { 'py-print-1': 7 }, kids: { k1: 3, k2: 1 }, coins: 50, skin: { owned: ['classic', 'none', 'lava'], color: 'lava', acc: 'none' } };
  const m = mergeStates(server, local);
  assert.equal(m.xp, 100);
  assert.deepEqual(Object.keys(m.done).sort(), ['psql-1', 'py-print-1']);
  assert.equal(m.kids.k1, 3); assert.equal(m.kids.k2, 1);
  assert.equal(m.coins, 50);
  assert.deepEqual(m.skin.owned.sort(), ['cap', 'classic', 'lava', 'none']);
  assert.equal(m.skin.acc, 'cap');
});
