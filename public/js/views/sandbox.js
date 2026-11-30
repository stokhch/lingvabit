// Песочница: свободная SQL-консоль к настоящему Postgres с учебной базой «Кофейня Бита».
// Здесь изменения сохраняются до перезагрузки страницы (в отличие от заданий, где всё откатывается).
import { esc, icon, $, $$, resultTable } from '../ui.js';
import { bit } from '../mascot.js';
import { openDb } from '../pg.js';
import { DEMO_TABLES } from '../data/pg-demo.js';
import { store } from '../store.js';
import { checkBadges } from '../game.js';
import { toast } from '../ui.js';

const EXAMPLES = [
  ['Всё меню', 'SELECT * FROM products;'],
  ['Гости по городам', 'SELECT city, count(*) FROM customers GROUP BY city ORDER BY count(*) DESC;'],
  ['Выручка по дням', "SELECT date_trunc('day', o.created_at)::date AS day, sum(oi.qty * p.price) AS revenue\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nJOIN products p ON p.id = oi.product_id\nGROUP BY 1 ORDER BY 1;"],
  ['Хиты продаж', 'SELECT p.title, sum(oi.qty) AS sold\nFROM order_items oi JOIN products p ON p.id = oi.product_id\nGROUP BY p.title ORDER BY sold DESC LIMIT 5;'],
  ['JSONB', "SELECT title, info->>'volume' AS ml FROM products WHERE info ? 'volume';"],
  ['План запроса', "EXPLAIN SELECT * FROM customers WHERE city = 'Казань';"]
];
const history = [];

export function renderSandbox(root) {
  root.innerHTML = `<section class="band">
    <div class="sb-head">${bit('think', 90)}<div><h1>Песочница</h1>
      <p class="lead">Настоящий PostgreSQL прямо в браузере. Пиши любые запросы к базе кофейни: ломать можно, после перезагрузки страницы всё вернётся как было.</p></div></div>
    <div class="sb-grid">
      <div class="card sb-main">
        <label class="sr" for="sb-sql">SQL-запрос</label>
        <textarea id="sb-sql" class="code-in" rows="7" spellcheck="false" autocapitalize="off">SELECT * FROM products;</textarea>
        <div class="row gap"><button class="btn" id="sb-run">${icon('run')} Выполнить</button><span class="small muted" id="sb-st">Запускаю Postgres…</span></div>
        <div class="sb-ex">${EXAMPLES.map(([t], i) => `<button class="chip" data-i="${i}">${esc(t)}</button>`).join('')}</div>
        <div id="sb-out" class="sb-out"></div>
      </div>
      <aside class="card sb-side">
        <h2>Таблицы</h2>
        ${DEMO_TABLES.map(t => `<details class="tbl"><summary><b>${t.name}</b> <span class="muted">${esc(t.title)}</span></summary><ul>${t.cols.map(c => `<li><code>${c}</code></li>`).join('')}</ul></details>`).join('')}
        <h2>История</h2><ol class="sb-hist" id="sb-hist"><li class="muted small">Здесь появятся твои запросы</li></ol>
      </aside>
    </div></section>`;
  const inp = $('#sb-sql', root), out = $('#sb-out', root), st = $('#sb-st', root);
  openDb().then(db => db.query('SELECT version()')).then(r => { st.textContent = String(r.rows[0].version).split(' on ')[0] + ' · Ctrl+Enter — выполнить'; })
    .catch(() => { st.textContent = 'Postgres не загрузился. Нужен интернет при первом запуске.'; });

  async function run() {
    const sql = inp.value.trim();
    if (!sql) return;
    out.innerHTML = '<div class="small muted">Выполняю…</div>';
    let r;
    try {
      const db = await openDb();
      const res = await db.exec(sql, { rowMode: 'array' });
      const last = [...res].reverse().find(x => x.fields?.length) || res[res.length - 1] || { rows: [], fields: [] };
      r = { ok: true, fields: (last.fields || []).map(f => f.name), rows: last.rows || [], affected: res[res.length - 1]?.affectedRows };
    } catch (e) {
      const { hintFor } = await import('../pg.js');
      r = { ok: false, error: e.message, hint: hintFor(e) };
    }
    out.innerHTML = resultTable(r, 200);
    history.unshift(sql);
    $('#sb-hist', root).innerHTML = history.slice(0, 12).map((q, i) => `<li><button class="link mono" data-h="${i}">${esc(q.length > 60 ? q.slice(0, 60) + '…' : q)}</button></li>`).join('');
    $$('[data-h]', root).forEach(b => b.onclick = () => { inp.value = history[Number(b.dataset.h)]; inp.focus(); });
    if (r.ok) {
      store.state.stats.sandbox++;
      for (const b of checkBadges(store.state)) toast(`${icon('trophy')} Достижение: <b>${esc(b.title)}</b>`);
      store.save();
    }
  }
  $('#sb-run', root).onclick = run;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
  $$('.sb-ex .chip', root).forEach(c => c.onclick = () => { inp.value = EXAMPLES[Number(c.dataset.i)][1]; run(); });
}
