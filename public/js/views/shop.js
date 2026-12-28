// Магазин Бита: скины и аксессуары за монеты. Монеты зарабатываются только учёбой.
import { esc, icon, $$, toast, plural } from '../ui.js';
import { bit, SKINS, ACCS } from '../mascot.js';
import { store } from '../store.js';
import * as G from '../game.js';
import { sfx } from '../sfx.js';

export function renderShop(view, onChange) {
  const S = store.state;
  const sk = S.skin || { owned: ['classic', 'none'], color: 'classic', acc: 'none' };
  const card = (kind, it) => {
    const owned = sk.owned.includes(it.id), on = sk[kind] === it.id;
    const preview = kind === 'color' ? { color: it.id, acc: sk.acc } : { color: sk.color, acc: it.id };
    const afford = (S.coins || 0) >= it.price;
    if (it.rare && !owned) return `<div class="shop-item rare">${bit('happy', 96, '', preview)}<b>${esc(it.title)}</b><span class="rare-tag">${icon('star')} Редкое</span>
      <button class="btn small ghost" data-kind="${kind}" data-id="${it.id}">${esc(it.rare)}</button></div>`;
    return `<div class="shop-item ${on ? 'on' : ''}">${bit('happy', 96, '', preview)}<b>${esc(it.title)}</b>
      <button class="btn small ${on ? 'ghost' : owned ? '' : afford ? 'gold' : 'ghost'}" data-kind="${kind}" data-id="${it.id}" ${on ? 'disabled' : ''}>
        ${on ? 'Надето' : owned ? 'Надеть' : `${icon('coin')} ${it.price}`}</button></div>`;
  };
  view.innerHTML = `<section class="band shop">
    <div class="shop-head">${bit('wow', 120)}<div><h1>Магазин Бита</h1>
      <p class="lead">Наряди Бита! Монеты дают только за учёбу: уроки, победы над глюками, сундуки, звёзды в лабиринте и «Молнию». За настоящие деньги здесь ничего не продаётся. Редкие скины не продаются совсем: их открывает серия заданий дня.</p>
      <div class="coins-big">${icon('coin')} <b>${S.coins || 0}</b> ${plural(S.coins || 0, 'монета', 'монеты', 'монет')}</div></div></div>
    <h2>Цвет</h2><div class="shop-grid">${SKINS.map(it => card('color', it)).join('')}</div>
    <h2>Аксессуары</h2><div class="shop-grid">${ACCS.map(it => card('acc', it)).join('')}</div>
    <div class="card small muted">Сколько монет за что: урок — 5 (без ошибок — 8), победа над глюком — 15–18, сундук — 10, звезда в лабиринте — 4, повторение — 2, «Молния» — до 10, задание дня — 5–9, первый проект каждого вида — 10.</div>
  </section>`;
  $$('[data-kind]', view).forEach(b => b.onclick = () => {
    const kind = b.dataset.kind, item = (kind === 'color' ? SKINS : ACCS).find(x => x.id === b.dataset.id);
    const r = G.buySkin(S, kind, item);
    if (!r.ok && r.rare) { sfx('tap'); toast(`Это редкий скин: его не купить. Он открывается за ${esc(r.rare)}.`); return; }
    if (!r.ok) { sfx('bad'); toast(`Не хватает ${r.need} монет. Пройди урок — и они появятся!`); return; }
    store.save(); sfx(r.bought ? 'chest' : 'tap');
    if (r.bought) toast(`Куплено: ${esc(item.title)}!`);
    r.badges?.forEach(x => toast(`${icon('trophy')} Достижение: ${esc(x.title)}`));
    onChange();
  });
}
