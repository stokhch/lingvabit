import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../public/js/money/game.js';
import { MONEY_COURSE } from '../public/js/data/money.js';
import { ALL_ART_IDS } from '../public/js/art/index.js';
import { QUESTS } from '../public/js/data/quests.js';

const playAll = (mode, share, seed) => {
  const g = M.newGame('bike', mode, seed);
  while (!g.over) { const e = M.currentEvent(g); const i = e.opts.findIndex((o, k) => M.canChoose(g, k) && o.cost <= 0); M.choose(g, i >= 0 ? i : 0); M.endWeek(g, share); }
  return g;
};

test('бережливый игрок копит на велосипед, а вклад приносит проценты', () => {
  const a = playAll('piggy', 1, 5), b = playAll('deposit', 1, 5);
  assert.equal(a.over, 'win'); assert.equal(b.over, 'win');
  assert.equal(a.interest, 0); assert.ok(b.interest > 0);
  assert.ok(b.week <= a.week);
});

test('если ничего не откладывать, время кончается', () => {
  const g = M.newGame('tablet', 'piggy', 3);
  while (!g.over) { const e = M.currentEvent(g); const i = e.opts.findIndex((o, k) => M.canChoose(g, k) && o.cost > 0); M.choose(g, i >= 0 ? i : 0); M.endWeek(g, 0); }
  assert.equal(g.over, 'time'); assert.equal(g.week, M.MAX_WEEKS);
});

test('на желаемое нельзя потратить больше, чем в кошельке; обязательное берётся из накоплений', () => {
  const g = M.newGame('lego', 'piggy', 1);
  g.wallet = 100; g.piggy = 1000; g.chose = false; g.ev = 'cinema';
  assert.equal(M.canChoose(g, 0), false);
  g.ev = 'broken';
  assert.ok(M.choose(g, 0).ok);
  assert.equal(g.wallet, 0); assert.equal(g.piggy, 800);
});

test('одна и та же игра при одном зерне', () => {
  assert.deepEqual(playAll('piggy', 0.5, 42).log, playAll('piggy', 0.5, 42).log);
});

test('финансы: рисунки и квесты на месте', () => {
  for (const u of MONEY_COURSE.units) {
    assert.ok(QUESTS[u.id]?.boss, u.id);
    for (const id of u.gallery) assert.ok(ALL_ART_IDS.includes(id), id);
    for (const i of u.items) assert.ok(ALL_ART_IDS.includes(i.pic), `${u.id}: ${i.q}`);
  }
});
