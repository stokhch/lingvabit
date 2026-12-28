import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyState } from '../public/js/store.js';
import * as G from '../public/js/game.js';
import { SKINS, ACCS, bit, setSkin } from '../public/js/mascot.js';

const now = new Date('2026-12-01T10:00:00');

test('монеты: урок, идеальный урок, повтор вполовину, босс, сундук, лабиринт, молния', () => {
  const s = emptyState();
  assert.equal(G.finishSession(s, 'psql-1', { kind: 'lesson', mistakes: 1, answers: 9, correct: 8 }, now).coins, 5);
  assert.equal(G.finishSession(s, 'psql-2', { kind: 'lesson', mistakes: 0, answers: 9, correct: 9 }, now).coins, 8);
  assert.equal(G.finishSession(s, 'psql-2', { kind: 'lesson', mistakes: 0, answers: 9, correct: 9 }, now).coins, 4);
  assert.equal(G.finishSession(s, 'psql-boss', { kind: 'boss', mistakes: 0, answers: 9, correct: 9 }, now).coins, 18);
  assert.equal(G.openChest(s, 'psql-chest', now).coins, 10);
  assert.equal(G.finishKids(s, 'k1', 3, now).coins, 12);
  assert.equal(G.finishBlitz(s, 'pg', { score: 100, answers: 50, correct: 50 }, now).coins, 10);
  assert.equal(s.coins, 5 + 8 + 4 + 18 + 10 + 12 + 10);
});

test('магазин: не хватает монет, покупка, надеть купленное, достижение', () => {
  const s = emptyState();
  const gold = SKINS.find(x => x.id === 'gold'), cap = ACCS.find(x => x.id === 'cap');
  assert.equal(G.buySkin(s, 'color', gold).need, gold.price);
  s.coins = 50;
  const r = G.buySkin(s, 'acc', cap);
  assert.ok(r.bought); assert.equal(s.coins, 10); assert.equal(s.skin.acc, 'cap');
  assert.ok(s.badges.shop);
  G.buySkin(s, 'acc', ACCS[0]); assert.equal(s.skin.acc, 'none');
  assert.ok(G.buySkin(s, 'acc', cap).equipped); assert.equal(s.coins, 10);
});

test('скин меняет цвет Бита везде, аксессуар дорисовывается', () => {
  setSkin({ color: 'lava', acc: 'crown' });
  const svg = bit('happy', 100);
  assert.ok(svg.includes(SKINS.find(x => x.id === 'lava').shell));
  assert.ok(svg.includes('#ffd43b'));
  setSkin({});
  assert.ok(bit().includes('#0f8f7a'));
  assert.ok(bit('calm', 50, '', { color: 'space', acc: 'none' }).includes('#5f3dc4'));
});
