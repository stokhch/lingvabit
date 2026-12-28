import test from 'node:test';
import assert from 'node:assert/strict';
import { KIDS_LEVELS } from '../public/js/kids/levels.js';
import { run, parse, stars, countBlocks, toPython, parseLevel } from '../public/js/kids/maze.js';
import { emptyState } from '../public/js/store.js';
import * as G from '../public/js/game.js';

test('каждый уровень лабиринта решаем на три звезды в рамках доступных блоков', () => {
  assert.equal(KIDS_LEVELS.length, 12);
  for (const l of KIDS_LEVELS) {
    const m = parseLevel(l);
    assert.ok(m.start && m.goal, `${l.id}: нет старта или цели`);
    const prog = parse(l.sol), out = run(l, prog);
    assert.equal(out.result, 'win', `${l.id}: решение не доходит`);
    assert.ok(countBlocks(prog) <= l.par && l.par <= l.max, `${l.id}: блоки`);
    assert.equal(stars(l, out), 3, `${l.id}: не три звезды`);
    const used = new Set(JSON.stringify(prog).match(/"t":"(\w+)"/g).map(x => x.slice(5, -1)));
    for (const t of used) assert.ok(l.tools.includes(t), `${l.id}: блок ${t} не доступен`);
  }
});

test('лабиринт: стена, нехватка шагов и вечный цикл', () => {
  const l = KIDS_LEVELS[1];
  assert.equal(run(l, parse('F F F')).result, 'wall');
  assert.equal(run(l, parse('F')).result, 'short');
  assert.equal(run(l, parse('{U: L}')).result, 'loop');
  assert.equal(stars(l, run(l, parse('F F R F F L F'))), 3);
});

test('на уровнях с условиями простой список команд не помещается в лимит', () => {
  for (const l of KIDS_LEVELS.filter(l => l.tools.includes('if'))) {
    const out = run(l, parse(l.sol));
    const moves = out.trace.filter(t => t.ev !== 'check').length;
    assert.ok(moves > l.max, `${l.id}: можно пройти без условий`);
  }
});

test('блоки превращаются в Python', () => {
  assert.equal(toPython(parse('[3: F R]')), 'for i in range(3):\n    forward()\n    turn_right()');
  assert.equal(toPython(parse('{U: (?ahead: F | L)}')), 'while not at_charger():\n    if path_ahead():\n        forward()\n    else:\n        turn_left()');
  assert.equal(toPython([]), 'pass');
});

test('звёзды и опыт детской тропы', () => {
  const s = emptyState();
  assert.equal(G.finishKids(s, 'k1', 1).xp, 10);
  assert.equal(G.finishKids(s, 'k1', 1).xp, 0);
  assert.equal(G.finishKids(s, 'k1', 3).xp, 6);
  assert.ok(s.badges.kids3);
  for (const l of KIDS_LEVELS) G.finishKids(s, l.id, 2);
  assert.ok(s.badges.kids);
});
