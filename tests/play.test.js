import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyState } from '../public/js/store.js';
import * as G from '../public/js/game.js';
import { COURSES } from '../public/js/data/courses.js';
import { QUESTS, questFor } from '../public/js/data/quests.js';
import { blitzPool } from '../public/js/views/blitz.js';

const now = new Date('2026-12-01T10:00:00');

test('у каждого раздела каждой тропы есть миссия и глюк-босс', () => {
  for (const c of COURSES) for (const u of c.units) {
    const q = QUESTS[u.id];
    assert.ok(q, `нет сюжета для ${u.id}`);
    for (const k of ['story', 'boss', 'taunt', 'win']) assert.ok(q[k]?.length > 3, `${u.id}.${k}`);
  }
  assert.equal(questFor({ id: 'nope', goal: 'цель' }).story, 'цель');
});

test('комбо: бонус и ступени', () => {
  assert.equal(G.comboBonus(4), 0); assert.equal(G.comboBonus(5), 1); assert.equal(G.comboBonus(12), 2);
  assert.equal(G.comboTier(2), null); assert.equal(G.comboTier(3).mult, 1); assert.equal(G.comboTier(10).mult, 3);
});

test('оценка S/A/B/C по точности', () => {
  assert.equal(G.grade({ answers: 10, correct: 10, mistakes: 0 }).letter, 'S');
  assert.equal(G.grade({ answers: 10, correct: 9, mistakes: 1 }).letter, 'A');
  assert.equal(G.grade({ answers: 10, correct: 7, mistakes: 3 }).letter, 'B');
  assert.equal(G.grade({ answers: 10, correct: 4, mistakes: 6 }).letter, 'C');
});

test('бонус комбо добавляется к опыту урока, победа без ошибок даёт «Оценку S»', () => {
  const s = emptyState();
  const out = G.finishSession(s, 'select-boss', { kind: 'boss', mistakes: 0, answers: 12, correct: 12, queries: 0, bestCombo: 12, bonus: 9 }, now);
  assert.equal(out.xp, G.XP.boss + G.XP.bossPerfect + 9);
  assert.equal(out.grade.letter, 'S');
  assert.ok(s.badges.gradeS);
});

test('поражение в битве: узел не пройден, немного опыта за попытку', () => {
  const s = emptyState();
  const out = G.failBoss(s, { answers: 9, correct: 6, mistakes: 3, bestCombo: 4 }, now);
  assert.equal(out.xp, 6);
  assert.equal(s.done['select-boss'], undefined);
  assert.equal(s.stats.bossLost, 1);
  assert.equal(G.failBoss(s, { answers: 30, correct: 27, mistakes: 3 }, now).xp, 10);
});

test('«Молния»: рекорд по тропе, опыт с потолком, достижение', () => {
  const s = emptyState();
  let out = G.finishBlitz(s, 'pg', { score: 12, answers: 14, correct: 12, bestCombo: 6 }, now);
  assert.equal(out.xp, 6); assert.equal(out.record, true); assert.equal(s.blitz.pg, 12);
  out = G.finishBlitz(s, 'pg', { score: 8, answers: 10, correct: 8 }, now);
  assert.equal(out.record, false); assert.equal(s.blitz.pg, 12);
  out = G.finishBlitz(s, 'git', { score: 80, answers: 50, correct: 45 }, now);
  assert.equal(out.xp, G.XP.blitzMax);
  assert.ok(s.badges.blitz);
});

test('«Молния» берёт команды только открытых разделов', () => {
  const pg = COURSES[0];
  const fresh = blitzPool(pg, {});
  assert.ok(fresh.length >= 4);
  assert.ok(fresh.every(p => p.unit <= 1));
  const done = {};
  for (const u of pg.units.slice(0, 3)) for (const k of ['1', '2', '3', 'boss', 'chest']) done[`${u.id}-${k}`] = 1;
  assert.ok(blitzPool(pg, done).some(p => p.unit === 3));
});
