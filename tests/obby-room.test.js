import test from 'node:test';
import assert from 'node:assert/strict';
import * as O from '../public/js/obby.js';
import * as R from '../public/js/room.js';
import { COURSES } from '../public/js/data/courses.js';
import { pathState } from '../public/js/lesson.js';
import { mergeStates, emptyState } from '../public/js/store.js';

test('обби: верный ответ — прыжок, ошибка — назад к последнему флажку', () => {
  const run = O.newRun();
  for (let i = 0; i < 5; i++) assert.ok(O.answer(run, true).jump);
  assert.equal(run.pos, 5);
  const f = O.answer(run, false);
  assert.equal(f.to, 4); assert.equal(run.pos, 4); assert.equal(run.falls, 1);
  const r2 = O.newRun(); O.answer(r2, true); O.answer(r2, false); assert.equal(r2.pos, 0);
  while (run.pos < O.PLATFORMS) var last = O.answer(run, true);
  assert.ok(last.finish);
  assert.equal(O.LAYOUT.length, O.PLATFORMS + 1);
  assert.equal(O.LAYOUT[O.PLATFORMS].kind, 'finish');
});

test('обби: звёзды и награда только за новые звёзды больше', () => {
  assert.equal(O.starsFor(0), 3); assert.equal(O.starsFor(3), 2); assert.equal(O.starsFor(9), 1);
  assert.ok(O.rewardObby(0, 3).xp > O.rewardObby(3, 3).xp);
  assert.ok(O.rewardObby(3, 3).coins > 0);
});

test('комната: покупка, расстановка по типу места, переезд вещи', () => {
  const s = { coins: 50, done: {} };
  assert.equal(R.buyItem(s, 'telescope').need, 50);
  assert.ok(R.buyItem(s, 'plant').bought); assert.equal(s.coins, 35);
  assert.ok(!R.placeItem(s, 'plant', 'w1'), 'цветок не вешают на стену');
  assert.ok(R.placeItem(s, 'plant', 'f1'));
  assert.ok(R.placeItem(s, 'plant', 'f3'));
  assert.deepEqual(s.room.slots, { f3: 'plant' });
  assert.ok(!R.placeItem(s, 'globe', 'f0'), 'некупленное не ставится');
  assert.ok(R.buyItem(s, 'sky').bought); assert.equal(s.room.wall, 'sky');
  assert.equal(new Set(R.ROOM_ITEMS.map(x => x.id)).size, R.ROOM_ITEMS.length);
});

test('трофеи: бронза за первого глюка, золото за всю тропу', () => {
  const c = COURSES.find(x => x.id === 'dino');
  const nodes = pathState(c, {});
  const s = { done: {} };
  assert.equal(R.trophies(s, [c]).length, 0);
  for (const n of nodes) { s.done[n.id] = 1; if (n.kind === 'boss') break; }
  assert.deepEqual(R.trophies(s, [c]).map(t => t.gold), [false]);
  for (const n of nodes) s.done[n.id] = 1;
  assert.deepEqual(R.trophies(s, [c]).map(t => t.gold), [true]);
});

test('слияние прогресса сохраняет комнату и звёзды обби', () => {
  const a = { ...emptyState(), xp: 10, obby: { web: 2 }, room: { owned: ['plant'], walls: ['mint'], slots: { f0: 'plant' }, wall: 'mint' } };
  const b = { ...emptyState(), xp: 5, obby: { web: 3 }, room: { owned: ['globe'], walls: ['mint', 'sky'], slots: {}, wall: 'sky' } };
  const m = mergeStates(a, b);
  assert.equal(m.obby.web, 3);
  assert.deepEqual(m.room.owned.sort(), ['globe', 'plant']);
  assert.ok(m.room.walls.includes('sky')); assert.equal(m.room.slots.f0, 'plant');
});
