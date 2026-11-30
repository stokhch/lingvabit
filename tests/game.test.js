import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyState } from '../public/js/store.js';
import * as G from '../public/js/game.js';

const at = d => new Date(d + 'T10:00:00');

test('уровни и звания', () => {
  assert.equal(G.levelOf(0), 1); assert.equal(G.levelOf(15), 2); assert.equal(G.levelOf(60), 3);
  assert.equal(G.rankFor(1).title, 'Стажёр'); assert.equal(G.rankFor(6).title, 'Мидл'); assert.equal(G.rankFor(99).next, null);
});

test('стрик растёт по дням, сгорает после пропуска, заморозка спасает', () => {
  const s = emptyState();
  G.addXp(s, 10, at('2026-11-01')); assert.equal(s.streak, 1);
  G.addXp(s, 10, at('2026-11-01')); assert.equal(s.streak, 1);
  G.addXp(s, 10, at('2026-11-02')); assert.equal(s.streak, 2);
  G.addXp(s, 10, at('2026-11-04')); assert.equal(s.streak, 1);
  s.freezes = 1;
  G.addXp(s, 10, at('2026-11-06')); assert.equal(s.streak, 2); assert.equal(s.freezes, 0);
  assert.equal(s.bestStreak, 2);
  assert.equal(G.liveStreak(s, at('2026-11-07')), 2);
  assert.equal(G.liveStreak(s, at('2026-11-09')), 0);
});

test('батарейка Бита: деления по дневной цели', () => {
  const s = emptyState(); s.goal = 30;
  assert.equal(G.charge(s, at('2026-11-01')).state, 'empty');
  G.addXp(s, 12, at('2026-11-01'));
  assert.equal(G.charge(s, at('2026-11-01')).cells, 2);
  G.addXp(s, 18, at('2026-11-01'));
  const c = G.charge(s, at('2026-11-01'));
  assert.equal(c.cells, 5); assert.equal(c.state, 'full'); assert.equal(c.left, 0);
});

test('итоги урока: опыт, бонус за идеальный урок, повтор — половина опыта, достижения', () => {
  const s = emptyState();
  const r = G.finishSession(s, 'psql-1', { kind: 'lesson', mistakes: 0, answers: 12, correct: 12, queries: 1, bestCombo: 12 }, at('2026-11-01'));
  assert.equal(r.xp, G.XP.lesson + G.XP.perfect + G.XP.query);
  assert.ok(s.done['psql-1']);
  assert.deepEqual(r.badges.map(b => b.id).sort(), ['combo10', 'first', 'perfect']);
  const again = G.finishSession(s, 'psql-1', { kind: 'lesson', mistakes: 2, answers: 12, correct: 10, queries: 0 }, at('2026-11-01'));
  assert.equal(again.xp, Math.ceil(G.XP.lesson / 2));
});

test('сундук открывается один раз и даёт заморозку (не больше двух)', () => {
  const s = emptyState();
  assert.ok(G.openChest(s, 'psql-chest'));
  assert.equal(G.openChest(s, 'psql-chest'), null);
  G.openChest(s, 'select-chest'); G.openChest(s, 'where-chest');
  assert.equal(s.freezes, G.MAX_FREEZES);
});

test('интервальные повторения: новая карточка, ошибка возвращает её скоро', () => {
  const s = emptyState(), now = Date.now();
  G.practiced(s, 'select:0', true, now);
  assert.ok(s.cards['select:0'].due > now);
  assert.deepEqual(G.dueCards(s, now), []);
  G.practiced(s, 'select:0', false, now);
  assert.deepEqual(G.dueCards(s, now + 11 * 60 * 1000), ['select:0']);
});
