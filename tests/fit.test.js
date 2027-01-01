import test from 'node:test';
import assert from 'node:assert/strict';
import { ageRange, fitScore, recommend } from '../public/js/fit.js';
import { AUDIENCE } from '../public/js/data/audience.js';

const all = Object.keys(AUDIENCE);

test('возраст из подписи курса', () => {
  assert.deepEqual(ageRange('10–12 лет'), { min: 10, max: 12 });
  assert.deepEqual(ageRange('9+ лет'), { min: 9, max: null });
  assert.equal(ageRange('Взрослым').min, 18);
});

test('опытному взрослому — быстрый Python, а не курс для начинающих', () => {
  const r = recommend(all, { age: 'adult', level: 3 });
  assert.ok(r.includes('pyx')); assert.ok(!r.includes('py')); assert.ok(!r.includes('kids'));
  assert.ok(r.indexOf('pyx') < r.indexOf('dino'), 'профессиональные тропы выше энциклопедии');
  assert.ok(r.includes('dino'), 'темы энциклопедии остаются');
});

test('ребёнку 9–12 лет с нуля — детские тропы, без Docker и быстрого Python', () => {
  const r = recommend(all, { age: 'a9', level: 0 });
  for (const id of ['kids', 'py', 'dino', 'web']) assert.ok(r.includes(id), id);
  for (const id of ['pyx', 'docker', 'ora', 'pve']) assert.ok(!r.includes(id), id);
});

test('без настроек подбора ничего не отсекается', () => {
  assert.equal(fitScore('py', null), null);
  assert.deepEqual(recommend(all, null), []);
});
