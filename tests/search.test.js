import test from 'node:test';
import assert from 'node:assert/strict';
import { searchIndex, searchCourses } from '../public/js/search.js';
import { COURSES } from '../public/js/data/courses.js';
import { KEYWORDS } from '../public/js/data/keywords.js';

const idx = searchIndex(COURSES);
const first = q => searchCourses(idx, q)[0];

test('поиск находит тропы по ключевым словам и карточкам', () => {
  assert.equal(first('мазут'), 'energy');
  assert.equal(first('КПД'), 'energy');
  assert.equal(first('котёл'), 'energy');
  assert.equal(first('контейнеры'), 'docker');
  assert.equal(first('космос'), 'sky');
  assert.equal(first('головоломки'), 'think');
  assert.ok(searchCourses(idx, 'питон').includes('pyx'));
  assert.deepEqual(searchCourses(idx, 'абырвалг'), []);
  assert.deepEqual(searchCourses(idx, ' '), []);
});

test('у каждой тропы есть ключевые слова', () => {
  for (const c of COURSES) assert.ok(KEYWORDS[c.id]?.length >= 3, c.id);
});
