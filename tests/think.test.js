import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THINK_PUZZLES, METHODS } from '../public/js/think/puzzles.js';
import * as E from '../public/js/think/engine.js';

test('у каждой головоломки есть подсказки, метод и объяснение', () => {
  const ids = new Set();
  for (const p of THINK_PUZZLES) {
    assert.ok(!ids.has(p.id), p.id); ids.add(p.id);
    assert.ok(p.hints.length >= 2, p.id);
    assert.ok(METHODS[p.method], p.id);
    assert.ok(p.explain && p.text && p.title, p.id);
    if (p.type === 'choice') { assert.ok(p.options.includes(p.a), p.id); assert.equal(new Set(p.options).size, p.options.length, p.id); }
  }
});

test('ряды чисел подчиняются своему правилу, а ответ — следующее число', () => {
  for (const p of THINK_PUZZLES.filter(p => p.seq)) {
    p.seq.forEach((v, i) => assert.equal(p.gen(i), v, p.id));
    assert.equal(String(p.gen(p.seq.length)), p.a, p.id);
  }
});

test('рыцари и лжецы: решение единственное и совпадает с ответом', () => {
  for (const p of THINK_PUZZLES.filter(p => p.verify)) {
    const sols = E.knightsSolutions(p.verify.people, p.verify.says);
    assert.equal(sols.length, 1, p.id);
    assert.deepEqual(sols[0], p.verify.answer, p.id);
  }
});

test('переливания и переправа решаются', () => {
  for (const p of THINK_PUZZLES.filter(p => p.type === 'pour')) assert.ok(E.pourSolve(p) > 0, p.id);
  for (const p of THINK_PUZZLES.filter(p => p.type === 'river')) assert.equal(E.riverSolve(p), 7, p.id);
  const r = THINK_PUZZLES.find(p => p.type === 'river');
  assert.equal(E.riverStep(r, { left: [...r.items], right: [], bit: 'L' }, ['cat']).ok, false);
  assert.equal(E.riverStep(r, { left: [...r.items], right: [], bit: 'L' }, ['mouse']).ok, true);
});

test('весы: за k взвешиваний можно, за меньше — нельзя, угадать нельзя', () => {
  for (const p of THINK_PUZZLES.filter(p => p.type === 'scales')) assert.equal(E.scalesNeed(p.n), p.k, p.id);
  let s = E.newScales(9);
  s = E.weigh(s, [0, 1, 2], [3, 4, 5]).state;
  assert.equal(s.cand.length, 3);
  s = E.weigh(s, [s.cand[0]], [s.cand[1]]).state;
  assert.equal(s.cand.length, 1);
  // плохой ход: 4 на 4 — противник оставит больше
  const bad = E.weigh(E.newScales(9), [0, 1, 2, 3], [4, 5, 6, 7]).state;
  assert.equal(bad.cand.length, 4);
  assert.equal(E.weigh(E.newScales(3), [0], [1, 2]).ok, false);
});

test('стратегия: первый игрок может выиграть, а бот играет идеально', () => {
  for (const p of THINK_PUZZLES.filter(p => p.type === 'nim')) assert.ok(E.nimWinning(p.n, p.max), p.id);
  assert.equal(E.nimBot(7, 3), 3); assert.equal(E.nimBot(10, 2), 1);
  assert.equal(E.nimWinning(8, 3), false);
});
