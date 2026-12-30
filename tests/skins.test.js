import test from 'node:test';
import assert from 'node:assert/strict';
import { SKINS, ACCS, bit } from '../public/js/mascot.js';

test('у каждого скина, кроме классики, свой узор на панцире', () => {
  const plain = bit('calm', 100, '', { color: 'classic' }).replace(/b\d+/g, '');
  const seen = new Set();
  for (const s of SKINS) {
    assert.equal(new Set(SKINS.map(x => x.id)).size, SKINS.length);
    const svg = bit('calm', 100, '', { color: s.id }).replace(/b\d+/g, '');
    if (s.id !== 'classic') assert.notEqual(svg, plain, s.id);
    assert.ok(!seen.has(svg), s.id); seen.add(svg);
  }
});

test('у двух Битов на одной странице разные id градиентов', () => {
  const a = bit('calm', 50, '', { color: 'gold' }), b = bit('calm', 50, '', { color: 'gold' });
  const id = s => s.match(/clipPath id="([^"]+)"/)[1];
  assert.notEqual(id(a), id(b));
});

test('новые аксессуары рисуются', () => {
  for (const id of ['scarf', 'cape', 'halo']) {
    assert.ok(ACCS.some(a => a.id === id));
    assert.notEqual(bit('calm', 50, '', { color: 'classic', acc: id }).replace(/b\d+/g, ''), bit('calm', 50, '', { color: 'classic' }).replace(/b\d+/g, ''));
  }
});
