import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../public/js/aid/scenes.js';
import { AID_COURSE } from '../public/js/data/aid.js';
import { ALL_ART_IDS } from '../public/js/art/index.js';
import { QUESTS } from '../public/js/data/quests.js';

test('случаи тренажёра: шаги по порядку, вредные советы с объяснением', () => {
  for (const s of A.SCENES) {
    assert.ok(s.steps.length >= 3 && s.harm.length >= 2, s.id);
    assert.ok(ALL_ART_IDS.includes(s.pic), s.pic);
    for (const h of s.harm) assert.ok(h.why.length > 10, h.t);
    const all = [...s.steps, ...s.harm.map(h => h.t)];
    assert.equal(new Set(all).size, all.length, s.id);
  }
});

test('шаги засчитываются только по порядку, вредный совет — ошибка', () => {
  const st = A.newScene('burn');
  const sc = A.sceneOf(st);
  assert.ok(A.tapStep(st, sc.harm[0].t).harm);
  assert.ok(A.tapStep(st, sc.steps[1]).early);
  for (const s of sc.steps) assert.ok(A.tapStep(st, s).ok);
  assert.ok(A.sceneDone(st));
  assert.equal(st.mistakes, 2); assert.equal(A.sceneStars(st), 2);
  assert.equal(A.tapStep(st, sc.steps[0]), null);
});

test('звонок 112: у каждого вопроса один верный ответ среди вариантов', () => {
  A.CALL.steps.forEach((s, i) => {
    const o = A.callOptions(i);
    assert.equal(o.length, 1 + s.no.length);
    assert.equal(o.filter(t => A.callRight(i, t)).length, 1);
  });
});

test('у тропы «Первая помощь» есть рисунки и сюжет для каждого раздела', () => {
  for (const u of AID_COURSE.units) {
    assert.ok(QUESTS[u.id], u.id);
    for (const id of [...u.gallery, ...u.items.map(i => i.pic)]) assert.ok(ALL_ART_IDS.includes(id), `${u.id}: ${id}`);
  }
});
