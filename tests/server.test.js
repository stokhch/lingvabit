import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveFile } from '../server.js';

test('сервер не выпускает за пределы public и vendor', () => {
  assert.ok(resolveFile('/').endsWith('public/index.html'));
  assert.ok(resolveFile('/vendor/pglite/pglite.wasm').includes('@electric-sql/pglite/dist'));
  assert.equal(resolveFile('/../package.json'), null);
  assert.equal(resolveFile('/vendor/pglite/../../../server.js'), null);
});
