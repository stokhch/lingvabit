import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../public/js/dino/dig.js';
import { DINO_COURSE } from '../public/js/data/dino.js';
import { ALL_ART_IDS } from '../public/js/art/index.js';
import { QUESTS } from '../public/js/data/quests.js';

test('каждое место раскопок — сетка 8×5 с костями и особыми находками', () => {
  for (const s of D.SITES) {
    assert.equal(s.mask.length, D.ROWS, s.id);
    for (const row of s.mask) assert.equal(row.length, D.COLS, s.id);
    const letters = new Set(s.mask.join('').replace(/[.X]/g, ''));
    assert.ok(letters.size >= 1, `${s.id}: нет особых находок`);
    for (const l of letters) assert.ok(s.clues[l], `${s.id}: нет подсказки для ${l}`);
    assert.ok(ALL_ART_IDS.includes(s.pic), s.pic);
    const bones = s.mask.join('').replace(/\./g, '').length;
    assert.ok(bones >= 10 && bones < D.BRUSHES, `${s.id}: ${bones} костей`);
  }
});

test('кисточка открывает клетку один раз и кончается', () => {
  const st = D.newDig(() => 0, 'trex');
  const r = D.brush(st, 7);
  assert.deepEqual(r, { hit: true, clue: D.SITES[0].clues.T });
  assert.equal(D.brush(st, 7), null);
  for (let i = 8; i < D.COLS * D.ROWS; i++) D.brush(st, i);
  assert.equal(st.brushes, 0);
  assert.equal(D.brush(st, 0), null);
});

test('варианты ответа: четыре разных, среди них правильный; звёзды за малое число костей', () => {
  const st = D.newDig(Math.random, 'stego');
  const o = D.options(st);
  assert.equal(o.length, 4); assert.equal(new Set(o.map(x => x.id)).size, 4);
  assert.ok(o.some(x => x.id === 'stego'));
  D.brush(st, 2);
  assert.equal(D.guess(st, 'stego'), true);
  assert.equal(D.stars(st), 3);
  assert.equal(D.brush(st, 3), null);
  const st2 = D.newDig(Math.random, 'stego');
  assert.equal(D.guess(st2, 'trex'), false); assert.equal(D.stars(st2), 0);
});

test('у тропы «Динозавры» есть рисунки и сюжет для каждого раздела', () => {
  for (const u of DINO_COURSE.units) {
    assert.ok(QUESTS[u.id], u.id);
    for (const id of [...u.gallery, ...u.items.map(i => i.pic)]) assert.ok(ALL_ART_IDS.includes(id), `${u.id}: ${id}`);
  }
  const sizes = D.SIZES.filter(s => !s.emoji);
  for (const s of sizes) assert.ok(ALL_ART_IDS.includes(s.id), s.id);
});
