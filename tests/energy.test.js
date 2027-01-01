import test from 'node:test';
import assert from 'node:assert/strict';
import { powerTriangle, compensation, lcoe, PLANTS } from '../public/js/energy/calc.js';
import { COURSES } from '../public/js/data/courses.js';
import { recommend } from '../public/js/fit.js';
import { AUDIENCE } from '../public/js/data/audience.js';

test('треугольник мощностей и ток', () => {
  const r = powerTriangle({ P: 80, cos: 0.8, U: 0.4 });
  assert.ok(Math.abs(r.S - 100) < 1e-9); assert.ok(Math.abs(r.Q - 60) < 1e-9);
  assert.ok(Math.abs(r.I - 144.34) < 0.01); // 100 / (√3 · 0,4)
});

test('компенсация: 100 кВт с 0,8 до 1,0 — 75 квар', () => {
  assert.ok(Math.abs(compensation(100, 0.8, 1) - 75) < 1e-9);
  assert.equal(compensation(100, 0.97, 0.95), 0);
});

test('LCOE: высокая ставка бьёт по дорогим в стройке станциям', () => {
  const npp = PLANTS.find(p => p.id === 'npp'), gas = PLANTS.find(p => p.id === 'ccgt');
  assert.ok(lcoe({ ...npp, rate: 15 }) > lcoe({ ...npp, rate: 5 }) * 1.8);
  assert.ok(lcoe({ ...gas, rate: 15 }) < lcoe({ ...gas, rate: 5 }) * 1.5);
  assert.ok(lcoe({ ...gas, rate: 10 }) > 2.5, 'топливо входит в цену');
});

test('курс энергетики: быстрый, для взрослых, подбирается без учёта программирования', () => {
  const c = COURSES.find(x => x.id === 'energy');
  assert.ok(c.fast); assert.equal(c.units.length, 6);
  assert.ok(recommend(Object.keys(AUDIENCE), { age: 'adult', level: 0 }).includes('energy'));
  assert.ok(!recommend(Object.keys(AUDIENCE), { age: 'a13', level: 3 }).includes('energy'));
});
