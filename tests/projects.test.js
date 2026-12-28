import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encodeProject, decodeProject, saveProject, deleteProject, cleanProject, MAX_PROJECTS } from '../public/js/projects.js';
import { dailyTask, finishDaily, liveDaily, openedUnits } from '../public/js/daily.js';
import { emptyState, mergeStates } from '../public/js/store.js';
import { COURSES } from '../public/js/data/courses.js';
import { buySkin } from '../public/js/game.js';
import { SKINS, ACCS } from '../public/js/mascot.js';

test('проект проходит через ссылку без потерь, включая русский текст', () => {
  const p = { k: 'py', t: 'Викторина про жуков', a: 'Жук-42', d: { code: 'print("Привет, Бит!")\n# ура' } };
  const back = decodeProject(encodeProject(p));
  assert.deepEqual(back, p);
  for (const q of [
    { k: 'robot', t: 'Пылесос', a: '', d: { seed: 77, rule: { near: 10, close: 'left', far: 'forward' } } },
    { k: 'ai', t: 'Фрукты', a: '', d: { ds: 'pets', pts: [[0.1, 0.2, 0], [0.9, 0.8, 1]] } },
    { k: 'maze', t: 'Правая рука', a: '', d: { seed: 5, prog: [{ t: 'until', body: [{ t: 'if', c: 'right', body: [{ t: 'right' }, { t: 'fwd' }], else: [{ t: 'fwd' }] }] }] } }
  ]) assert.deepEqual(decodeProject(encodeProject(q)), q);
});

test('чужая ссылка проверяется строго', () => {
  assert.equal(decodeProject('не base64!'), null);
  assert.equal(decodeProject(''), null);
  assert.equal(decodeProject(Buffer.from('{"k":"evil"}').toString('base64url')), null);
  const evil = cleanProject({ k: 'maze', t: '<img src=x onerror=alert(1)>'.repeat(5), d: { seed: 'x', prog: [{ t: 'hack' }, { t: 'repeat', n: 999, body: [{ t: 'if', c: '"><script>', body: [], else: [] }] }] } });
  assert.equal(evil.t.length, 60);                       // длина ограничена; экранирование делает вывод
  assert.deepEqual(evil.d.prog, [{ t: 'repeat', n: 2, body: [{ t: 'if', c: 'ahead', body: [], else: [] }] }]);
  assert.equal(evil.d.seed, 1);
  const robot = cleanProject({ k: 'robot', d: { rule: { near: 'alert', close: 'fly', far: 'x' } } });
  assert.deepEqual(robot.d.rule, { near: 20, close: 'random', far: 'forward' });
  const ai = cleanProject({ k: 'ai', d: { ds: 'zzz', pts: [[5, -1, 1], ['a', 0, 0], [0.5, 0.5, 7]] } });
  assert.deepEqual(ai.d, { ds: 'fruit', pts: [[1, 0, 1]] });
  assert.equal(cleanProject({ k: 'py', d: { code: '   ' } }), null);
});

test('мои проекты: сохранить, обновить, лимит, удалить', () => {
  const s = emptyState();
  const r = saveProject(s, { k: 'py', t: 'Игра', d: { code: 'print(1)' } }, 1000);
  assert.ok(r.ok && r.first);
  const r2 = saveProject(s, { id: r.item.id, k: 'py', t: 'Игра', d: { code: 'print(2)' } }, 2000);
  assert.ok(r2.ok && !r2.first);
  assert.equal(s.projects.length, 1);
  assert.equal(s.projects[0].d.code, 'print(2)');
  for (let i = 1; i < MAX_PROJECTS; i++) saveProject(s, { k: 'robot', t: 'R' + i, d: { seed: i } }, 3000 + i);
  assert.equal(saveProject(s, { k: 'ai', d: { pts: [] } }).full, true);
  deleteProject(s, r.item.id);
  assert.equal(s.projects.length, MAX_PROJECTS - 1);
});

test('задание дня одно на день и из открытых разделов', () => {
  const c = COURSES.find(x => x.id === 'py');
  assert.deepEqual(openedUnits(c, {}), [0]);
  const a = dailyTask(c, {}, '2026-12-28'), b = dailyTask(c, {}, '2026-12-28');
  assert.equal(a.task, b.task); assert.equal(a.unit, 0);
  const days = new Set(Array.from({ length: 10 }, (_, i) => dailyTask(c, {}, `2027-01-${String(i + 1).padStart(2, '0')}`).task.q || ''));
  assert.ok(days.size > 1);
  assert.ok(openedUnits(c, { 'py-print-1': 1 }).includes(1));
});

test('серия заданий дня открывает редкие скины, которые не купить', () => {
  const s = emptyState();
  const d = n => new Date(2027, 0, n, 15);
  assert.equal(finishDaily(s, d(1)).streak, 1);
  assert.equal(finishDaily(s, d(1)).already, true);
  finishDaily(s, d(2));
  const r3 = finishDaily(s, d(3));
  assert.equal(r3.streak, 3);
  assert.deepEqual(r3.unlocked.map(x => x.id), ['aurora']);
  assert.ok(s.skin.owned.includes('aurora'));
  assert.equal(liveDaily(s, d(4)), 3); assert.equal(liveDaily(s, d(6)), 0);
  assert.equal(finishDaily(s, d(6)).streak, 1);           // пропуск — серия сначала
  const t = emptyState(); t.coins = 9999;
  assert.equal(buySkin(t, 'acc', ACCS.find(x => x.id === 'medal')).ok, false);
  assert.ok(SKINS.find(x => x.id === 'aurora').rare);
});

test('проекты и задание дня не теряются при входе в аккаунт', () => {
  const a = emptyState(), b = emptyState();
  b.xp = 10;
  saveProject(a, { k: 'py', t: 'A', d: { code: 'print(1)' } }, 1);
  saveProject(b, { k: 'robot', t: 'B', d: { seed: 2 } }, 2);
  a.daily = { last: '2027-01-05', streak: 4, best: 4, total: 6 };
  b.daily = { last: '2027-01-02', streak: 1, best: 2, total: 2 };
  const m = mergeStates(a, b);
  assert.equal(m.projects.length, 2);
  assert.equal(m.daily.last, '2027-01-05'); assert.equal(m.daily.total, 6);
  assert.deepEqual(Object.keys(m.projectKinds).sort(), ['py', 'robot']);
});
