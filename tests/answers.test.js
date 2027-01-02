import test from 'node:test';
import assert from 'node:assert/strict';
import { checkWords, abbreviations } from '../public/js/answers.js';
import { COURSES } from '../public/js/data/courses.js';

const energy = COURSES.find(c => c.id === 'energy');
const items = energy.units.flatMap(u => u.items);
const all = items.map(i => i.a);
const it = a => items.find(i => i.a === a);
const ok = (ans, a) => checkWords(ans, it(a), all).ok;

test('сокращения: у.т., ут, ПГУ, КПД', () => {
  assert.ok(ok('ут', 'условное топливо'));
  assert.ok(ok('у.т.', 'условное топливо'));
  assert.ok(ok('У. Т.', 'условное топливо'));
  assert.ok(ok('ПГУ', 'парогазовая установка'));
  assert.ok(ok('пгу', 'парогазовая установка'));
  assert.ok(ok('ГТУ', 'газовая турбина'));
  assert.ok(abbreviations(it('конденсационная электростанция')).includes('грэс'));
});

test('е/ё, дефис, порядок слов и окончания', () => {
  assert.ok(ok('котел', 'котёл'));
  assert.ok(ok('котел утилизатор', 'котёл-утилизатор'));
  assert.ok(ok('топливо условное', 'условное топливо'));
  assert.ok(ok('паровые турбины', 'паровая турбина'));
});

test('мелкая опечатка засчитывается с подсказкой, но не превращает ответ в другой термин', () => {
  const r = checkWords('конденстор', it('конденсатор'), all);
  assert.ok(r.ok); assert.match(r.note, /правильно пишется/);
  assert.ok(!ok('турбина', 'котёл'));
  assert.ok(!ok('газ', 'мазут'));
  assert.ok(!ok('', 'котёл'));
  assert.ok(!ok('энтропия', 'энтальпия'), 'энтропия — другой термин');
  assert.ok(!ok('энтальпия', 'энтропия'));
});
