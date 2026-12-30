import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../public/js/en/glossary.js';
import { EN_COURSE } from '../public/js/data/en.js';
import { itemKind } from '../public/js/lesson.js';
import { ALL_ART_IDS } from '../public/js/art/index.js';
import { QUESTS } from '../public/js/data/quests.js';

test('каждое слово в сообщениях программ есть в словарике', () => {
  for (const m of E.MESSAGES) {
    const t = E.tokens(m.text);
    assert.equal(t.map(x => x.w).join(''), m.text, m.text);
    for (const x of t) if (x.ru !== undefined && !/^\d+$/.test(x.w) && x.w !== 'score') assert.ok(x.ru, `нет перевода: «${x.w}» в «${m.text}»`);
    assert.equal(new Set([m.meaning, ...m.no]).size, 3);
  }
});

test('фразы из нескольких слов распознаются целиком', () => {
  const t = E.tokens('Access denied');
  assert.equal(t.length, 1); assert.equal(t[0].ru, 'доступ запрещён');
});

test('английские ответы считаются словами, а не кодом; у разделов есть рисунки и сюжет', () => {
  for (const u of EN_COURSE.units) {
    assert.ok(QUESTS[u.id], u.id);
    for (const it of u.items) assert.equal(itemKind(it), 'term', it.a);
    for (const id of [...u.gallery, ...u.items.map(i => i.pic)]) assert.ok(ALL_ART_IDS.includes(id), `${u.id}: ${id}`);
  }
});
