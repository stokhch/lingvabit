import test from 'node:test';
import assert from 'node:assert/strict';
import { BODY_COURSE } from '../public/js/data/body.js';
import { ORGANS, dayStats, vitals } from '../public/js/body/organs.js';
import { ALL_ART_IDS } from '../public/js/art/index.js';
import { QUESTS } from '../public/js/data/quests.js';
import { animFor } from '../public/js/views/anim.js';

test('тело: у каждого раздела анимация, галерея, необычный факт и квест', () => {
  for (const u of BODY_COURSE.units) {
    assert.match(animFor(u.id), /an-scene/, u.id);
    assert.ok(u.theory.some(t => t.includes('Необычн')), u.id);
    assert.ok(QUESTS[u.id]?.boss, u.id);
    for (const id of u.gallery) assert.ok(ALL_ART_IDS.includes(id), id);
    for (const i of u.items) assert.ok(ALL_ART_IDS.includes(i.pic), `${u.id}: ${i.q}`);
  }
});

test('органы схемы: у каждого рисунок и не меньше трёх фактов', () => {
  for (const o of ORGANS) { assert.ok(ALL_ART_IDS.includes(o.pic), o.id); assert.ok(o.facts.length >= 3, o.id); }
});

test('организм за день: правдоподобные числа', () => {
  const kid = dayStats(10), adult = dayStats(30);
  assert.ok(kid.beats > 100000 && kid.beats < 150000);
  assert.ok(adult.beats < kid.beats, 'у взрослых пульс реже');
  assert.ok(adult.blood > 6000 && adult.blood < 8000, 'около 7200 литров в сутки');
  assert.equal(dayStats('абв').age, 10, 'непонятный возраст → 10');
  assert.equal(dayStats(500).age, 100);
  assert.deepEqual(vitals(16), { pulse: 72, breath: 15, flow: 5 });
});
