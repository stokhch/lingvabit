import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../public/js/learn/memory.js';
import { LEARN_COURSE } from '../public/js/data/learn.js';
import { ALL_ART_IDS } from '../public/js/art/index.js';
import { QUESTS } from '../public/js/data/quests.js';

test('дворец памяти: цели и ловушки не повторяются, игра кончается после n выборов', () => {
  const st = M.newMemory(6);
  assert.equal(st.grid.length, 12); assert.equal(new Set(st.grid).size, 12);
  for (const t of st.targets) assert.ok(st.grid.includes(t));
  for (const t of st.targets) assert.ok(M.pick(st, t).hit);
  assert.ok(st.done); assert.equal(M.score(st), 6);
  const st2 = M.newMemory(4);
  const wrong = st2.grid.filter(t => !st2.targets.includes(t));
  wrong.forEach(t => M.pick(st2, t));
  assert.ok(st2.done); assert.equal(M.score(st2), 0);
});

test('таймер показывает минуты и секунды', () => {
  assert.equal(M.fmt(25 * 60), '25:00'); assert.equal(M.fmt(65), '01:05'); assert.equal(M.fmt(-3), '00:00');
});

test('у тропы «Как учиться» есть рисунки и сюжет для каждого раздела', () => {
  for (const u of LEARN_COURSE.units) {
    assert.ok(QUESTS[u.id], u.id);
    for (const id of [...u.gallery, ...u.items.map(i => i.pic)]) assert.ok(ALL_ART_IDS.includes(id), `${u.id}: ${id}`);
  }
});
