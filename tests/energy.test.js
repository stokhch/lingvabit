import test from 'node:test';
import assert from 'node:assert/strict';
import { specificFuel, fuelUse, airExcess, fluegasLoss, boilerEff } from '../public/js/energy/calc.js';
import { COURSES } from '../public/js/data/courses.js';
import { recommend } from '../public/js/fit.js';
import { AUDIENCE } from '../public/js/data/audience.js';

test('удельный расход: 123 / КПД', () => {
  assert.ok(Math.abs(specificFuel(1) - 122.9) < 0.1);
  assert.ok(Math.abs(specificFuel(0.38) - 323) < 1);
});

test('расход топлива блока 300 МВт', () => {
  const r = fuelUse({ P: 300, eff: 0.38, hours: 6000 });
  assert.ok(Math.abs(r.ut - 300 * 6000 * 0.3234) < 2000); // т у.т. ≈ МВт·ч · b / 1000
  assert.ok(r.natural > 400000 && r.natural < 560000, 'тыс. м³ газа');
  const oil = fuelUse({ P: 300, eff: 0.38, hours: 6000, fuel: 'oil' });
  assert.ok(oil.natural < r.natural);
});

test('избыток воздуха и потеря с уходящими газами', () => {
  assert.ok(Math.abs(airExcess(3) - 21 / 18) < 1e-9);
  const q2 = fluegasLoss({ tFlue: 140, o2: 3 });
  assert.ok(q2 > 4.5 && q2 < 6.5, String(q2));
  assert.ok(fluegasLoss({ tFlue: 140, o2: 7 }) > q2, 'лишний воздух увеличивает потерю');
  assert.ok(fluegasLoss({ tFlue: 180, o2: 3 }) > q2, 'горячий дым увеличивает потерю');
  assert.ok(boilerEff({ q2 }) > 92 && boilerEff({ q2 }) < 95);
});

test('курс ТЭС: быстрый, для взрослых, подбирается без учёта программирования', () => {
  const c = COURSES.find(x => x.id === 'energy');
  assert.ok(c.fast); assert.equal(c.units.length, 9);
  assert.ok(c.units.every(u => u.id.startsWith('nrg-')));
  assert.ok(recommend(Object.keys(AUDIENCE), { age: 'adult', level: 0 }).includes('energy'));
  assert.ok(!recommend(Object.keys(AUDIENCE), { age: 'a13', level: 3 }).includes('energy'));
});

test("энергетику видно при любом опыте программирования и она в числе первых", () => {
  const ids = Object.keys(AUDIENCE);
  for (const level of [0, 1, 2, 3]) assert.ok(recommend(ids, { age: "adult", level }).slice(0, 6).includes("energy"), "level " + level);
});

test("норматив по графику: интерполяция и выход за пределы", async () => {
  const { interp, TRAIN_CHART } = await import("../public/js/energy/calc.js");
  assert.equal(interp(TRAIN_CHART, 220).value, 334);
  assert.equal(interp(TRAIN_CHART, 230).value, 326);
  assert.equal(interp(TRAIN_CHART, 200).value, 350);
  assert.equal(interp(TRAIN_CHART, 220).out, false);
  assert.equal(interp(TRAIN_CHART, 300).out, true);
  assert.equal(interp(TRAIN_CHART, 100).out, true);
});
