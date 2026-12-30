import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../public/js/data/courses.js';
import { FACTS } from '../public/js/data/facts.js';

test('в старых тропах в каждом разделе есть необычный факт', () => {
  for (const c of COURSES) for (const u of c.units) {
    const n = u.theory.filter(t => t.includes('Необычный факт')).length;
    assert.ok(n >= 1 || !['pg', 'ora', 'git', 'pve', 'py', 'ai', 'rb', 'web'].includes(c.id), `${c.id}/${u.id}: нет факта`);
    assert.ok(n <= 1 || !FACTS[u.id], `${u.id}: факт добавлен дважды`);
  }
});
