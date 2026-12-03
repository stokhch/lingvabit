// Каждый запрос курса выполняется на настоящем Postgres (PGlite) на учебной базе.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { COURSES } from '../public/js/data/courses.js';
import { openDb, runSql, checkQuery, cell } from '../public/js/pg.js';

const db = await openDb(PGlite);

for (const C of COURSES) for (const u of C.units) {
  test(`${C.id}: раздел «${u.title}»: запросы items выполняются`, async () => {
    for (const it of u.items) {
      if (it.norun || C.sql === false) continue;
      const r = await runSql(db, it.a);
      assert.ok(r.ok, `${it.a}\n→ ${r.error}`);
    }
  });
  test(`${C.id}: раздел «${u.title}»: задания корректны`, async () => {
    for (const t of u.tasks) {
      if (t.type === 'query') {
        const r = await checkQuery(db, t, t.sol);
        assert.ok(r.ok, `${t.sol}\n→ ${r.mine?.error || r.ref?.error}`);
        assert.ok(r.mine.rows.length > 0, `пустой результат: ${t.sol}`);
      }
      if (t.type === 'output' && C.sql === false) assert.ok(t.no.length >= 2 && !t.no.includes(t.a));
      if (t.type === 'output' && C.sql !== false) {
        const r = await runSql(db, t.code);
        assert.ok(r.ok, t.code + ' → ' + r.error);
        assert.equal(cell(r.rows[0][0]), t.a, t.code);
        assert.ok(!t.no.includes(t.a));
      }
      if (t.type === 'choice') assert.ok(t.no.length >= 2 && !t.no.includes(t.a));
      if (t.type === 'bug') assert.ok(t.bad >= 0 && t.bad < t.lines.length);
      if (t.type === 'order') assert.ok(t.parts.length >= 3);
    }
  });
}

test('у каждого раздела достаточно материала, id разделов не повторяются', () => {
  const ids = COURSES.flatMap(c => c.units.map(u => u.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const u of COURSES.flatMap(c => c.units)) {
    assert.ok(u.items.length >= 8, u.id);
    assert.ok(u.tasks.length >= 4, u.id);
    assert.ok(u.theory.length >= 2, u.id);
    const answers = u.items.map(i => i.a);
    assert.equal(new Set(answers).size, answers.length, 'повторы ответов в ' + u.id);
  }
});

test('у каждой тропы есть история: рассказ, лента событий и корректная викторина', async () => {
  const { HISTORY } = await import('../public/js/data/history.js');
  for (const C of COURSES) {
    const h = HISTORY[C.id];
    assert.ok(h, 'нет истории для ' + C.id);
    assert.ok(h.intro.length >= 2 && h.events.length >= 6 && h.quiz.length >= 5, C.id);
    for (const q of h.quiz) assert.ok(q.no.length >= 3 && !q.no.includes(q.a) && new Set(q.no).size === q.no.length, q.q);
  }
});

test('после задания с UPDATE база не меняется', async () => {
  await runSql(db, "UPDATE products SET price = 1");
  const r = await runSql(db, 'SELECT min(price) FROM products');
  assert.equal(cell(r.rows[0][0]), '120');
});

test('неверный запрос не засчитывается, верный в другой записи — засчитывается', async () => {
  const t = COURSES[0].units.find(u => u.id === 'where').tasks[0];
  assert.equal((await checkQuery(db, t, "SELECT * FROM customers WHERE city = 'Москва'")).ok, false);
  assert.equal((await checkQuery(db, t, "select * from customers where city in ('Казань');")).ok, true);
  const bad = await checkQuery(db, t, 'SELECT * FROM customer');
  assert.equal(bad.ok, false); assert.equal(bad.mine.code, '42P01'); assert.ok(bad.mine.hint);
});
