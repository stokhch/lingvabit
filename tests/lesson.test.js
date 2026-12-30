import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../public/js/data/courses.js';
const COURSE = COURSES[0];
import { buildLesson, buildBoss, buildReview, pathState, pathNodes, normalize, isCorrect, tokenize, seeded, lessonCount, coursePool } from '../public/js/lesson.js';

test('нормализация: регистр, пробелы и ; не важны, текст в кавычках — важен', () => {
  assert.equal(normalize('select  *  from products;'), normalize('SELECT * FROM products'));
  assert.equal(normalize('SELECT min(price),max(price) FROM products'), normalize('SELECT min( price ), max(price) FROM products;'));
  assert.notEqual(normalize("WHERE city = 'Казань'"), normalize("WHERE city = 'казань'"));
  assert.ok(isCorrect("select * from products where category='кофе'", { a: "SELECT * FROM products WHERE category = 'кофе';" }));
  assert.ok(isCorrect('exit', { a: '\\q', alt: ['exit'] }));
  assert.ok(!isCorrect('SELECT title FROM products', { a: 'SELECT title, price FROM products;' }));
});

test('git: регистр важен, вид кавычек — нет', () => {
  const it = { a: 'git commit -m "Первый коммит"' };
  assert.ok(isCorrect("git commit -m 'Первый коммит'", it, false));
  assert.ok(isCorrect('git  commit -m "Первый коммит"', it, false));
  assert.ok(!isCorrect('git switch Main', { a: 'git switch main' }, false));
});

test('плитки: строки в кавычках не режутся', () => {
  assert.deepEqual(tokenize("SELECT title || ' — ' || category FROM products;"), ['SELECT', 'title', '||', "' — '", '||', 'category', 'FROM', 'products']);
});

test('каждый урок каждого раздела собирается, сборка из плиток решаема', () => {
  const rng = seeded(42);
  for (const COURSE of COURSES) COURSE.units.forEach((u, ui) => {
    for (let k = 0; k < lessonCount(u); k++) {
      const steps = buildLesson(COURSE, ui, k, rng);
      assert.ok(steps.length >= 6, `${u.id}-${k}: ${steps.length}`);
      assert.equal(steps[0].type, 'learn');
      for (const s of steps) {
        if (s.type === 'build') assert.ok(isCorrect(tokenize(s.item.a).join(' '), s.item), s.item.a);
        if (s.type === 'choose') { assert.equal(s.options.length, 4); assert.ok(s.options.includes(s.item.a)); assert.equal(new Set(s.options).size, 4); }
        if (s.type === 'meaning') assert.ok(s.options.includes(s.item.q));
      }
    }
    const boss = buildBoss(COURSE, ui, rng);
    assert.equal(boss.length, u.items.length + u.tasks.length);
  });
});

test('все особые задания раздела попадают в уроки', () => {
  for (const COURSE of COURSES) COURSE.units.forEach((u, ui) => {
    const seen = new Set();
    for (let k = 0; k < lessonCount(u); k++) buildLesson(COURSE, ui, k, seeded(k + 1)).filter(s => s.special).forEach(s => seen.add(s.q || s.task || s.code));
    assert.equal(seen.size, u.tasks.length, u.id);
  });
});

test('тропа: узлы открываются по порядку, сундук в конце раздела', () => {
  const nodes = pathNodes(COURSE);
  assert.equal(nodes.filter(n => n.kind === 'chest').length, COURSE.units.length);
  let st = pathState(COURSE, {});
  assert.equal(st[0].state, 'current'); assert.equal(st[1].state, 'locked');
  st = pathState(COURSE, { [nodes[0].id]: 1 });
  assert.equal(st[0].state, 'done'); assert.equal(st[1].state, 'current');
});

test('повторение: свежие карточки — с вариантами, прочные — трудные', () => {
  const pool = coursePool(COURSE);
  const uids = pool.slice(10, 14).map(p => p.uid);
  const steps = buildReview(COURSE, uids, { [uids[0]]: { reps: 3 } }, seeded(1));
  assert.equal(steps.length, 4);
  assert.ok(['type', 'build'].includes(steps.find(s => s.item.uid === uids[0]).type));
  assert.equal(steps.find(s => s.item.uid === uids[1]).type, 'choose');
});

test('понятия, фразы и ответы не выдаются за команды', async () => {
  const { itemKind, cardNoun, makeExercise, coursePool } = await import('../public/js/lesson.js');
  const { COURSES } = await import('../public/js/data/courses.js');
  assert.equal(itemKind({ a: 'робот' }), 'term');
  assert.equal(itemKind({ a: 'переобучение (overfitting)' }), 'term');
  assert.equal(itemKind({ a: 'Объясни проще', kind: 'phrase' }), 'phrase');
  assert.equal(itemKind({ a: 'ДНК' }), 'term');
  assert.equal(itemKind({ a: 'pinMode(13, OUTPUT);' }), 'code');
  assert.equal(itemKind({ a: 'git commit -m "Первый коммит"' }), 'code');
  assert.equal(itemKind({ a: 'Arduino', kind: 'term' }), 'term');
  const by = id => COURSES.find(c => c.id === id);
  assert.deepEqual(cardNoun(by('py')), ['команда', 'команды', 'команд']);
  assert.deepEqual(cardNoun(by('ai')), ['слово', 'слова', 'слов']);
  assert.deepEqual(cardNoun(by('rb')), ['карточка', 'карточки', 'карточек']);
  const pool = coursePool(by('ai')), ans = pool.find(p => p.kind === 'answer');
  assert.ok(ans, 'в тропе ИИ есть карточки-ответы');
  assert.equal(makeExercise('meaning', ans, { pool }, Math.random).type, 'choose');
});

test('«что такое X?» только для карточек с определением, без вопросов среди вариантов', async () => {
  const { makeExercise, coursePool, isDefinition } = await import('../public/js/lesson.js');
  const { COURSES } = await import('../public/js/data/courses.js');
  assert.equal(isDefinition('Молекула-инструкция, похожая на скрученную лесенку'), true);
  assert.equal(isDefinition('Сердце, желудок, лёгкие — это…'), false);
  assert.equal(isDefinition('Куда наклонить голову при кровотечении из носа'), false);
  for (const c of COURSES) {
    const pool = coursePool(c);
    for (const it of pool) {
      const ex = makeExercise('meaning', it, { pool }, Math.random);
      if (ex.type !== 'meaning') continue;
      assert.ok(isDefinition(it.q), `${c.id}: ${it.q}`);
      for (const o of ex.options) assert.ok(isDefinition(o), `${c.id}: вариант-вопрос «${o}»`);
    }
  }
});
