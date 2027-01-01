import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../public/js/data/courses.js';
import { buildLesson, lessonCount, pathNodes, seeded } from '../public/js/lesson.js';

const PYX = COURSES.find(c => c.id === 'pyx'), PY = COURSES.find(c => c.id === 'py');

test('быстрый курс: один урок на раздел', () => {
  assert.ok(PYX.fast);
  for (const u of PYX.units) assert.equal(lessonCount(u), 1, u.id);
  assert.equal(pathNodes(PYX).length, PYX.units.length * 3);
});

test('быстрый урок заметно короче обычного на карточку', () => {
  const fast = buildLesson(PYX, 1, 0, seeded(3));
  const perCardFast = fast.length / PYX.units[1].items.length;
  const slow = buildLesson(PY, 1, 0, seeded(3));
  const perCardSlow = slow.length / 4;
  assert.ok(perCardFast < perCardSlow * 0.75, `${perCardFast} vs ${perCardSlow}`);
  assert.ok(fast.every(s => s), 'шаги собраны');
});

test('курс для начинающих не изменился', () => {
  assert.ok(!PY.fast);
  for (const u of PY.units) assert.ok(!u.fast);
});
