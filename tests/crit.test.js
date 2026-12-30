import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../public/js/crit/detector.js';
import { CRIT_COURSE } from '../public/js/data/crit.js';
import { ALL_ART_IDS } from '../public/js/art/index.js';
import { QUESTS } from '../public/js/data/quests.js';

test('детектор фейков: у каждой новости вердикт и объяснение, раунд считается', () => {
  for (const c of D.CARDS) { assert.ok(D.VERDICTS[c.verdict], c.t); assert.ok(c.why.length > 10); }
  const kinds = new Set(D.CARDS.map(c => c.verdict)); assert.equal(kinds.size, 3);
  const st = D.newRound(Math.random, 6);
  assert.equal(new Set(st.cards).size, 6);
  let right = 0;
  while (!D.roundOver(st)) { const c = D.current(st); const r = D.answer(st, right % 2 ? c.verdict : 'zzz'); if (r.ok) right++; else right++; }
  assert.equal(st.right, 3); assert.equal(D.answer(st, 'fact'), null);
});

test('кривой график: обрезанная ось раздувает разницу', () => {
  const [a0, b0] = D.barHeights([98, 96], 0, 100);
  assert.ok(Math.abs(a0 / b0 - 98 / 96) < 1e-9);
  assert.equal(D.looksTimes(98, 96, 95), 3);
  assert.ok(D.looksTimes(98, 96, 0) < 1.03);
});

test('у тропы «Критическое мышление» есть рисунки и сюжет для каждого раздела', () => {
  for (const u of CRIT_COURSE.units) {
    assert.ok(QUESTS[u.id], u.id);
    for (const id of [...u.gallery, ...u.items.map(i => i.pic)]) assert.ok(ALL_ART_IDS.includes(id), `${u.id}: ${id}`);
  }
});
