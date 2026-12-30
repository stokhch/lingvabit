import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLDS, GROWNUP, worldOf } from '../public/js/data/worlds.js';
import { COURSES } from '../public/js/data/courses.js';

test('каждая тропа живёт ровно в одном мире или в разделе для взрослых', () => {
  for (const c of COURSES) {
    const n = WORLDS.filter(w => w.items.includes(c.id)).length + (GROWNUP.items.includes(c.id) ? 1 : 0);
    assert.equal(n, 1, c.id);
  }
  assert.equal(worldOf('sky'), 'space');
  assert.equal(worldOf('pg'), 'grownup');
});

test('восемь миров, ссылки только на существующие тропы', () => {
  assert.equal(WORLDS.length, 8);
  const ids = new Set([...COURSES.map(c => c.id), 'kids', 'games', 'think']);
  for (const w of WORLDS) for (const it of w.items) {
    if (typeof it === 'string') assert.ok(ids.has(it), it);
    else assert.ok(it.soon && it.about, w.id);
  }
});
