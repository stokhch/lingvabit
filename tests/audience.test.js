import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDIENCE, LEVELS } from '../public/js/data/audience.js';
import { COURSES } from '../public/js/data/courses.js';

test('у каждой тропы указаны возраст, уровень и что нужно знать', () => {
  for (const id of [...COURSES.map(c => c.id), 'kids', 'think']) {
    const a = AUDIENCE[id];
    assert.ok(a, id);
    assert.ok(a.age && a.need, id);
    assert.ok(LEVELS[a.level], id);
  }
});
