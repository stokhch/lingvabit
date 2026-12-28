import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as robo from '../public/js/sim/robosim.js';
import { predict, accuracy, DATASETS } from '../public/js/sim/knn.js';

test('робот с хорошим правилом не врезается и убирает пол', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const room = robo.newRoom(seed);
    const r = robo.run(room, { near: 10, close: 'random', far: 'forward' }, 90, seed);
    assert.equal(r.bumps, 0);
    assert.ok(r.cleaned > 10, `seed ${seed}: ${r.cleaned}`);
  }
});

test('робот без порога врезается', () => {
  const r = robo.run(robo.newRoom(3), { near: 0, close: 'left', far: 'forward' }, 40);
  assert.ok(r.bumps > 0);
});

test('датчик меряет в сантиметрах, код Arduino собирается', () => {
  const room = robo.newRoom(1);
  assert.equal(robo.distance(room.grid, 1, 1, 3), 0);
  assert.match(robo.toArduino({ near: 20, close: 'left', far: 'forward' }), /if \(d < 20\)[\s\S]*turnLeft\(\);[\s\S]*forward\(\);/);
});

test('ближайшие соседи учатся на примерах', () => {
  for (const d of Object.values(DATASETS)) {
    const pts = d.points.map(([x, y, c]) => ({ x, y, c }));
    assert.ok(accuracy(pts, pts, 1) === 1);
  }
  const pts = [{ x: 0, y: 0, c: 0 }, { x: 1, y: 1, c: 1 }];
  assert.equal(predict(pts, .1, .1, 1), 0);
  assert.equal(predict(pts, .9, .8, 1), 1);
  assert.equal(predict([], .5, .5), null);
});
