import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../public/js/games/engine.js';
import { GAMES, goalMet } from '../public/js/games/steps.js';
import { cleanProject, encodeProject, decodeProject } from '../public/js/projects.js';
import { emptyState } from '../public/js/store.js';
import * as G from '../public/js/game.js';

const SNAKE_ALL = { tick: 'move', key: 'turn', food: 'random', eat: 'grow', wall: 'lose', self: 'lose', goal: 'win' };
const set = (tpl, x = {}) => ({ ...E.DEFAULT_SET[tpl], ...x });

test('шаги ссылаются на настоящие правила и объясняют каждый вариант', () => {
  for (const [tpl, g] of Object.entries(GAMES)) {
    for (const s of g.steps) {
      const r = E.RULES[tpl].find(r => r.id === s.rule);
      assert.ok(r, `${tpl}.${s.rule}`);
      for (const n of s.need) assert.ok(r.opts[n], `${tpl}.${s.rule}.${n}`);
      for (const o of Object.keys(r.opts)) assert.ok(s.why[o], `why ${tpl}.${s.rule}.${o}`);
    }
    assert.equal(new Set(g.steps.map(s => s.rule)).size, g.steps.length, 'правило не повторяется');
  }
});

test('змейка: без правила такта стоит, с правилом ползёт', () => {
  const g = E.newGame('snake', set('snake'), {}, 1);
  const head = g.snake[0].join();
  E.tick(g, {}, set('snake'));
  assert.equal(g.snake[0].join(), head);
  E.tick(g, { tick: 'move' }, set('snake'));
  assert.equal(g.snake[0][0], 4);
});

test('змейка: поворот, назад нельзя', () => {
  const r = { tick: 'move', key: 'turn' }, g = E.newGame('snake', set('snake'), r, 1);
  assert.equal(E.input(g, r, [-1, 0]), false);
  assert.equal(E.input(g, r, [0, -1]), true);
  E.tick(g, r, set('snake'));
  assert.deepEqual(g.dir, [0, -1]);
  assert.equal(E.input(g, {}, [1, 0]), false, 'без правила стрелки не работают');
});

test('змейка: яблоко, рост и очки', () => {
  const s = set('snake'), r = { tick: 'move', food: 'fixed', eat: 'grow' }, g = E.newGame('snake', s, r, 1);
  assert.deepEqual(g.food, [s.size - 3, s.size / 2]);
  let ev = [];
  for (let i = 0; i < s.size - 6; i++) ev = ev.concat(E.tick(g, r, s));
  assert.ok(ev.includes('eat'));
  assert.equal(g.score, 1);
  assert.equal(g.snake.length, 4);
  const g2 = E.newGame('snake', s, { ...r, eat: 'score' }, 1);
  for (let i = 0; i < s.size - 6; i++) E.tick(g2, { ...r, eat: 'score' }, s);
  assert.equal(g2.score, 1); assert.equal(g2.snake.length, 3);
});

test('змейка: стена — проигрыш, проход насквозь или упор', () => {
  const s = set('snake', { size: 10 });
  for (const [wall, expect] of [['lose', 'lose'], ['wrap', null], [undefined, null]]) {
    const r = { tick: 'move', ...(wall ? { wall } : {}) }, g = E.newGame('snake', s, r, 1);
    for (let i = 0; i < 8; i++) E.tick(g, r, s);
    assert.equal(g.over, expect, String(wall));
    assert.ok(g.stats.wall >= 1);
    if (wall === 'wrap') assert.ok(g.snake[0][0] < 3);
    if (!wall) assert.equal(g.snake[0][0], 9);
  }
});

test('змейка: врезаться в себя', () => {
  const s = set('snake'), g = E.newGame('snake', s, {}, 1);
  g.snake = [[5, 5], [6, 5], [6, 6], [5, 6], [4, 6]]; g.dir = g.next = [1, 0];
  const g2 = structuredClone({ ...g, rand: undefined }); g2.rand = g.rand;
  E.tick(g, { tick: 'move', self: 'lose' }, s);
  assert.equal(g.over, 'lose');
  E.tick(g2, { tick: 'move', self: 'none' }, s);
  assert.equal(g2.over, null);
});

test('змейка: победа при достижении цели', () => {
  const s = set('snake', { goal: 3 }), g = E.newGame('snake', s, SNAKE_ALL, 1);
  g.score = 2; g.food = [4, g.snake[0][1]];
  E.tick(g, SNAKE_ALL, s);
  assert.equal(g.over, 'win');
});

test('звездопад: ловим, пропускаем, жизни, ускорение', () => {
  const s = set('catch', { lives: 2 }), r = { tick: 'fall', key: 'move', catch: 'score', miss: 'life', zero: 'lose', five: 'faster' };
  const g = E.newGame('catch', s, r, 3);
  g.items = [{ x: g.x, y: g.h - 2, t: 'star' }]; g.gap = 9;
  E.tick(g, r, s);
  assert.equal(g.score, 1);
  g.items = [{ x: (g.x + 2) % g.w, y: g.h - 1, t: 'star' }];
  E.tick(g, r, s);
  assert.equal(g.lives, 1);
  g.score = 4; g.items = [{ x: g.x, y: g.h - 2, t: 'star' }];
  E.tick(g, r, s);
  assert.equal(g.faster, 1);
  assert.ok(E.interval('catch', 2, 1) < E.interval('catch', 2, 0));
  g.items = [{ x: (g.x + 1) % g.w, y: g.h - 1, t: 'star' }];
  E.tick(g, r, s);
  assert.equal(g.over, 'lose');
});

test('звездопад: Глюки появляются только с правилом', () => {
  const s = set('catch');
  for (const [r, want] of [[{ tick: 'fall' }, false], [{ tick: 'fall', glitch: 'life' }, true]]) {
    const g = E.newGame('catch', s, r, 5);
    let seen = false;
    for (let i = 0; i < 200 && !g.over; i++) { E.tick(g, r, s); if (g.items.some(it => it.t === 'glitch')) seen = true; }
    assert.equal(seen, want);
  }
});

test('звездопад: Бит не уходит за край и без правила стоит', () => {
  const s = set('catch'), g = E.newGame('catch', s, {}, 1);
  assert.equal(E.input(g, {}, [1, 0]), false);
  for (let i = 0; i < 10; i++) E.input(g, { key: 'move' }, [1, 0]);
  assert.equal(g.x, g.w - 1);
});

test('цели шагов: по статистике партии', () => {
  const g = E.newGame('snake', set('snake'), {}, 1);
  assert.equal(goalMet({ ticks: 2 }, g), false);
  g.stats.ticks = 2;
  assert.equal(goalMet({ ticks: 2 }, g), true);
  assert.equal(goalMet({ win: 1 }, g), false);
  g.over = 'win';
  assert.equal(goalMet({ win: 1 }, g), true);
});

test('проект-игра: ссылка туда и обратно, мусор отбрасывается', () => {
  const p = { k: 'game', t: 'Моя змейка', a: 'Жук', d: { tpl: 'snake', rules: { ...SNAKE_ALL, hack: 'x', wall: 'boom' }, set: { speed: 9, size: 12, theme: 'space', color: 99, goal: 20, lives: 3, evil: 1 } } };
  const c = cleanProject(p);
  assert.equal(c.d.rules.hack, undefined);
  assert.equal(c.d.rules.wall, undefined);
  assert.equal(c.d.set.speed, 2);
  assert.equal(c.d.set.color, 0);
  assert.equal(c.d.set.theme, 'space');
  assert.equal(c.d.set.evil, undefined);
  assert.deepEqual(decodeProject(encodeProject(p)), c);
  assert.equal(cleanProject({ k: 'game', d: { tpl: 'doom' } }), null);
});

test('шаги мастерской дают награды один раз и открывают достижение', () => {
  const s = emptyState(), n = GAMES.snake.steps.length;
  const r = G.finishGameStep(s, 'snake', 0, n);
  assert.ok(r.coins > 0 && r.xp > 0);
  assert.equal(G.finishGameStep(s, 'snake', 0, n).coins, 0);
  for (let i = 1; i < n; i++) G.finishGameStep(s, 'snake', i, n);
  assert.ok(s.badges.gamedev);
});
