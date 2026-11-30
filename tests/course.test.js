// Каждый запрос курса выполняется на настоящем Postgres (PGlite) на учебной базе.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { COURSE } from '../public/js/data/postgres.js';
import { openDb, runSql, checkQuery, cell } from '../public/js/pg.js';

const db = await openDb(PGlite);

for (const u of COURSE.units) {
  test(`раздел «${u.title}»: запросы items выполняются`, async () => {
    for (const it of u.items) {
      if (it.norun) continue;
      const r = await runSql(db, it.a);
      assert.ok(r.ok, `${it.a}\n→ ${r.error}`);
    }
  });
  test(`раздел «${u.title}»: задания корректны`, async () => {
    for (const t of u.tasks) {
      if (t.type === 'query') {
        const r = await checkQuery(db, t, t.sol);
        assert.ok(r.ok, `${t.sol}\n→ ${r.mine?.error || r.ref?.error}`);
        assert.ok(r.mine.rows.length > 0, `пустой результат: ${t.sol}`);
      }
      if (t.type === 'output') {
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

test('у каждого раздела достаточно материала', () => {
  for (const u of COURSE.units) {
    assert.ok(u.items.length >= 8, u.id);
    assert.ok(u.tasks.length >= 4, u.id);
    assert.ok(u.theory.length >= 2, u.id);
    const answers = u.items.map(i => i.a);
    assert.equal(new Set(answers).size, answers.length, 'повторы ответов в ' + u.id);
  }
});

test('после задания с UPDATE база не меняется', async () => {
  await runSql(db, "UPDATE products SET price = 1");
  const r = await runSql(db, 'SELECT min(price) FROM products');
  assert.equal(cell(r.rows[0][0]), '120');
});

test('неверный запрос не засчитывается, верный в другой записи — засчитывается', async () => {
  const t = COURSE.units.find(u => u.id === 'where').tasks[0];
  assert.equal((await checkQuery(db, t, "SELECT * FROM customers WHERE city = 'Москва'")).ok, false);
  assert.equal((await checkQuery(db, t, "select * from customers where city in ('Казань');")).ok, true);
  const bad = await checkQuery(db, t, 'SELECT * FROM customer');
  assert.equal(bad.ok, false); assert.equal(bad.mine.code, '42P01'); assert.ok(bad.mine.hint);
});
