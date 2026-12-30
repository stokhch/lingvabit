import test from 'node:test';
import assert from 'node:assert/strict';
import { addLoopGuards, guardHtml, jsDoc, explainError } from '../public/js/jsrun/guard.js';
import { JS_COURSE } from '../public/js/data/js.js';
import { ALL_ART_IDS } from '../public/js/art/index.js';
import { cleanData, KINDS } from '../public/js/projects.js';
import { QUESTS } from '../public/js/data/quests.js';

test('в каждый цикл вставляется защита от зависания', () => {
  assert.equal(addLoopGuards('for (let i = 0; i < 3; i++) { x++ }'), 'for (let i = 0; i < 3; i++) { __lg(); x++ }');
  assert.match(addLoopGuards('while (true) x++;'), /while \(true\) \{ __lg\(\);\s+x\+\+; \}/);
  assert.equal(addLoopGuards('do { a() } while (b);'), 'do { __lg(); a() } while (b);');
  assert.equal(addLoopGuards('do { a() } while (b)\nfoo()'), 'do { __lg(); a() } while (b)\nfoo()');
  assert.equal(addLoopGuards("const s = 'while (x) {';"), "const s = 'while (x) {';", 'строки не трогаем');
  assert.equal(addLoopGuards('// for (;;) {\nlet a'), '// for (;;) {\nlet a', 'комментарии не трогаем');
  assert.equal(addLoopGuards('const forward = 1; whileX()'), 'const forward = 1; whileX()', 'похожие слова не трогаем');
  assert.match(addLoopGuards('while (f(1, (2))) {go()}'), /^while \(f\(1, \(2\)\)\) \{ __lg\(\);go\(\)\}$/);
});

test('защищается только код внутри <script>', () => {
  assert.equal(guardHtml('<p>for (x) {</p><script>for (;;) {}</script>'), '<p>for (x) {</p><script>for (;;) { __lg();}</script>');
});

test('документ песочницы: никакой сети, только встроенные скрипты', () => {
  const d = jsDoc('<script>console.log(1)</script>', 'https://lingvabit.example');
  assert.match(d, /default-src 'none'/);
  assert.match(d, /connect-src 'none'/);
  assert.match(d, /script-src 'unsafe-inline'/);
  assert.match(d, /img-src https:\/\/lingvabit\.example data:/);
  assert.ok(!/script-src[^;]*https?:/.test(d), 'внешние скрипты запрещены');
});

test('понятные подсказки к ошибкам', () => {
  assert.match(explainError('score is not defined'), /Такого имени нет/);
  assert.match(explainError("Cannot read properties of null (reading 'addEventListener')"), /querySelector/);
  assert.equal(explainError('что-то странное'), '');
});

test('проект на JavaScript: только код и ограничение длины', () => {
  assert.equal(KINDS.js.course, 'js');
  assert.deepEqual(cleanData('js', { code: 'console.log(1)', evil: 1 }), { code: 'console.log(1)' });
  assert.equal(cleanData('js', { code: '   ' }), null);
  assert.equal(cleanData('js', { code: 'x'.repeat(10000) }).code.length, 6000);
});

test('у каждой карточки JavaScript есть рисунок и квест', () => {
  for (const u of JS_COURSE.units) {
    assert.ok(QUESTS[u.id]?.boss, u.id);
    for (const id of u.gallery) assert.ok(ALL_ART_IDS.includes(id), id);
    for (const i of u.items) assert.ok(ALL_ART_IDS.includes(i.pic), `${u.id}: ${i.q}`);
  }
});
