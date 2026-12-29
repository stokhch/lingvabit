import test from 'node:test';
import assert from 'node:assert/strict';
import { BODIES, PLANETS, body, lightMinutes, weightOn, ageOn, planetSvg } from '../public/js/astro/planets.js';
import { ASTRO_COURSE } from '../public/js/data/astro.js';
import { animFor } from '../public/js/views/anim.js';

test('восемь планет по порядку от Солнца, у каждого тела есть факты', () => {
  assert.deepEqual(PLANETS.map(p => p.id), ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']);
  for (let i = 1; i < PLANETS.length; i++) assert.ok(PLANETS[i].dist > PLANETS[i - 1].dist);
  for (const b of BODIES) { assert.ok(b.facts.length >= 2, b.id); assert.match(planetSvg(b.id), /<svg/); }
});

test('числа планетария похожи на правду', () => {
  assert.ok(Math.abs(lightMinutes(body('earth').dist) - 8.3) < 0.2, 'свет до Земли около 8 минут');
  assert.equal(weightOn(40, body('moon')), 6.6);
  assert.equal(weightOn(40, body('earth')), 40);
  assert.equal(ageOn(12, body('jupiter')), 1);
  assert.ok(ageOn(10, body('mercury')) > 40);
});

test('у каждого раздела астрономии есть анимированная сцена и необычный факт', () => {
  for (const u of ASTRO_COURSE.units) {
    assert.match(animFor(u.id), /an-scene/, u.id);
    assert.ok(u.theory.some(t => t.includes('Необычн')), u.id);
  }
});

import { ART_IDS, artFor, galleryHtml } from '../public/js/astro/art.js';

test('у каждой карточки астрономии есть иллюстрация, у каждого раздела — галерея', () => {
  for (const u of ASTRO_COURSE.units) {
    assert.ok(u.gallery?.length >= 4, u.id);
    for (const id of u.gallery) assert.ok(ART_IDS.includes(id), id);
    for (const it of u.items) assert.ok(ART_IDS.includes(it.pic), `${u.id}: ${it.a}`);
  }
  for (const id of ART_IDS) {
    const svg = artFor(id);
    assert.match(svg, /^<svg[\s\S]*<\/svg>$/, id);
    assert.doesNotMatch(svg, /undefined|NaN/, id);
  }
  assert.match(galleryHtml(['sun', 'comet']), /figcaption>Комета</);
});
