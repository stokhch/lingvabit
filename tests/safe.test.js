import test from 'node:test';
import assert from 'node:assert/strict';
import { SAFE_COURSE } from '../public/js/data/safe.js';
import { LETTERS, clueCount, passwordScore } from '../public/js/safe/letters.js';
import { ALL_ART_IDS, artFor } from '../public/js/art/index.js';
import { PICS as SAFE_PICS } from '../public/js/safe/art.js';
import { QUESTS } from '../public/js/data/quests.js';
import { HISTORY } from '../public/js/data/history.js';
import { AUDIENCE } from '../public/js/data/audience.js';

test('у каждой карточки безопасности есть рисунок, у раздела — галерея', () => {
  for (const u of SAFE_COURSE.units) {
    assert.ok(u.gallery?.length >= 4, u.id);
    for (const id of u.gallery) assert.ok(ALL_ART_IDS.includes(id), `${u.id}: ${id}`);
    for (const i of u.items) { assert.ok(i.pic, `${u.id}: ${i.q}`); assert.match(artFor(i.pic), /<svg/, i.pic); }
  }
});

test('рисунки безопасности не пересекаются по id с другими наборами', () => {
  assert.equal(new Set(ALL_ART_IDS).size, ALL_ART_IDS.length);
  for (const [id, p] of Object.entries(SAFE_PICS)) { assert.ok(p.t, id); assert.ok(!/undefined|NaN/.test(p.svg()), id); }
});

test('тропа безопасности зарегистрирована: квесты, история, возраст', () => {
  for (const u of SAFE_COURSE.units) assert.ok(QUESTS[u.id]?.boss, u.id);
  assert.ok(HISTORY.safe.quiz.length >= 4);
  assert.equal(AUDIENCE.safe.age, '10+ лет');
});

test('письма: в обманных есть улики с объяснением, в честных — нет', () => {
  assert.ok(LETTERS.filter(l => l.fake).length >= 5 && LETTERS.filter(l => !l.fake).length >= 2);
  for (const l of LETTERS) {
    if (l.fake) assert.ok(clueCount(l) >= 1, l.subject); else assert.equal(clueCount(l), 0, l.subject);
    for (const x of [...(l.head || []), ...l.body]) if (typeof x === 'object') assert.ok(x.t && x.why, l.subject);
  }
});

test('проверка пароля: популярные слабые, длинная фраза стойкая', () => {
  assert.equal(passwordScore('123456').score, 1);
  assert.equal(passwordScore('qwerty123').score, 1);
  assert.equal(passwordScore('').score, 0);
  assert.equal(passwordScore('ЖукЕстСемьАрбузов!').score, 4);
  assert.ok(passwordScore('аааааааа').score <= 2);
  assert.equal(passwordScore('Маша2014').score, 1);
});
