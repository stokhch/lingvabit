import test from 'node:test';
import assert from 'node:assert/strict';
import { WEB_COURSE } from '../public/js/data/web.js';
import { pageDoc } from '../public/js/views/websandbox.js';
import { cleanProject, decodeProject, encodeProject } from '../public/js/projects.js';
import { itemKind } from '../public/js/lesson.js';

test('страница в песочнице не может грузить ничего из интернета', () => {
  const d = pageDoc('<img src="cat.svg"><script>alert(1)</script>', 'https://app.example/web-img/');
  assert.match(d, /default-src 'none'/);
  assert.match(d, /img-src https:\/\/app\.example data:/);
  assert.match(d, /<base href="https:\/\/app\.example\/web-img\/">/);
  assert.doesNotMatch(d, /script-src/);
});

test('проект «Своя страница»: ссылка туда и обратно, лимит размера', () => {
  const p = { k: 'web', t: 'Мой кот', a: '', d: { code: '<h1>Пиксель</h1>' } };
  assert.deepEqual(decodeProject(encodeProject(p)), cleanProject(p));
  assert.equal(cleanProject({ k: 'web', d: { code: '   ' } }), null);
  assert.equal(cleanProject({ k: 'web', d: { code: 'x'.repeat(9000) } }).d.code.length, 6000);
});

test('теги и правила CSS — это код, а понятия — термины', () => {
  const items = WEB_COURSE.units.flatMap(u => u.items);
  assert.equal(itemKind(items.find(i => i.a === '<h1>Привет!</h1>')), 'code');
  assert.equal(itemKind(items.find(i => i.a === 'браузер')), 'term');
  assert.equal(itemKind(items.find(i => i.a === 'HTML')), 'term');
});

import { setProp, insertLine, lineOf, targets, withPics, nextPicName } from '../public/js/web/edit.js';

const CODE = '<style>\n  body { font-family: sans-serif; background: #fff8e7; color: #1d2b2a; }\n  h1 { color: #1fa37a; }\n  .card {\n    border: 1px solid;\n  }\n</style>\n<h1>Привет</h1>\n<div class="card">Бит</div>\n';

test('палитра меняет нужное свойство нужного правила', () => {
  let r = setProp(CODE, 'body', 'color', 'tomato');
  assert.match(r.code, /body \{ font-family: sans-serif; background: #fff8e7; color: tomato; \}/);
  assert.equal(lineOf(r.code, r.at), 1);
  r = setProp(CODE, 'h1', 'background', 'gold');
  assert.match(r.code, /h1 \{ color: #1fa37a; background: gold; \}/);
  r = setProp(CODE, '.card', 'color', 'navy');
  assert.match(r.code, /\.card \{\n {4}border: 1px solid;\n {4}color: navy;\n {2}\}/);
  assert.equal(r.code.split('\n')[lineOf(r.code, r.at)].trim(), 'color: navy;');
  r = setProp('<style>\n  h1 { background-color: red; }\n</style>', 'h1', 'background', 'gold');
  assert.match(r.code, /h1 \{ background: gold; \}/);
});

test('палитра добавляет правило и тег style, если их нет', () => {
  let r = setProp(CODE, 'p', 'color', 'red');
  assert.match(r.code, /\n {2}p \{ color: red; \}\n<\/style>/);
  r = setProp('<h1>Привет</h1>', 'body', 'background', 'lavender');
  assert.ok(r.code.startsWith('<style>\n  body { background: lavender; }\n</style>'));
  assert.equal(lineOf(r.code, r.at), 1);
});

test('color не путается с background-color, цели берутся из кода', () => {
  const r = setProp('<style>\n  p { background-color: red; }\n</style>', 'p', 'color', 'blue');
  assert.match(r.code, /p \{ background-color: red; color: blue; \}/);
  assert.deepEqual(targets(CODE), ['body', 'h1', '.card']);
});

test('картинка вставляется целой строкой', () => {
  const line = '<img src="cat.svg" alt="Кот" width="100">';
  let r = insertLine(CODE, line);
  assert.equal(r.code.trimEnd().split('\n').pop(), line);
  r = insertLine(CODE, line, CODE.indexOf('<h1>') + 2);
  const lines = r.code.split('\n');
  assert.equal(lines[lineOf(r.code, r.at)], line);
  assert.equal(lines[lineOf(r.code, r.at) - 1], '<h1>Привет</h1>');
});

test('свои картинки подставляются только по имени photoN.jpg и только data:image', () => {
  const pics = { 'photo1.jpg': 'data:image/jpeg;base64,AAA', 'photo2.jpg': 'javascript:alert(1)' };
  const out = withPics('<img src="photo1.jpg"><img src="photo2.jpg"><img src="cat.svg">', pics);
  assert.match(out, /src="data:image\/jpeg;base64,AAA"/);
  assert.match(out, /src="photo2\.jpg"/);
  assert.equal(nextPicName(pics), 'photo3.jpg');
  assert.match(pageDoc('<img src="photo1.jpg">', 'https://a.b/web-img/', pics), /data:image\/jpeg/);
});
