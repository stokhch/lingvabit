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
