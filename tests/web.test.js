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
