// Экран «Комната Бита»: стена с полкой трофеев, пол, Бит в своём скине посередине.
// Нажми на вещь в рюкзаке, потом на свободное место — вещь встанет туда. Нажми на вещь в комнате — уберёшь в рюкзак.
import { esc, icon, $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import * as fx from '../fx.js';
import { store } from '../store.js';
import { COURSES } from '../data/courses.js';
import * as R from '../room.js';
import { sfx } from '../sfx.js';

export function renderRoom(view) {
  const S = store.state;
  let picked = null, tab = 'bag', msg = '';

  function cup(t) {
    return `<div class="rm-cup ${t.gold ? 'gold' : ''}" title="${esc(t.title)}${t.gold ? ': тропа пройдена целиком' : ': первый глюк побеждён'}">
      <svg viewBox="0 0 40 44" width="34" height="38"><path d="M10 4h20v10a10 10 0 0 1-20 0z" fill="${t.gold ? '#ffd43b' : '#e8a87c'}" stroke="#16302c" stroke-width="2.5"/>
      <path d="M10 8H4q0 9 8 10M30 8h6q0 9-8 10" fill="none" stroke="#16302c" stroke-width="2.5"/><path d="M17 24h6v8h-6z" fill="${t.gold ? '#e0a800' : '#c07a4e'}"/><rect x="11" y="32" width="18" height="7" rx="2" fill="#5b6f6a" stroke="#16302c" stroke-width="2"/></svg>
      <span class="rm-cup-ic">${icon(t.icon || 'star')}</span></div>`;
  }

  function draw() {
    const r = R.roomState(S), wall = R.WALLS.find(w => w.id === r.wall) || R.WALLS[0];
    const tro = R.trophies(S, COURSES);
    const slot = id => {
      const it = R.itemById(r.slots[id]), place = id[0] === 'w' ? 'wall' : 'floor';
      const can = picked && R.itemById(picked).place === place;
      return `<button class="rm-slot ${place} ${it ? 'full' : ''} ${can ? 'can' : ''}" data-slot="${id}" aria-label="${it ? esc(it.title) + ' — убрать' : 'Свободное место'}">${it ? `<span>${it.emoji}</span>` : can ? '＋' : ''}</button>`;
    };
    const bag = r.owned.map(R.itemById).filter(Boolean);
    const placed = new Set(Object.values(r.slots));
    view.innerHTML = `<section class="band room">
      <div class="row gap"><div><h1>Комната Бита</h1><p class="lead">Покупай вещи за монеты и расставляй как нравится. Трофеи за тропы встают на полку сами.</p></div></div>
      <div class="rm-scene ${wall.stars ? 'stars' : ''} ${wall.code ? 'code' : ''}" style="--wa:${wall.a};--wb:${wall.b}">
        <div class="rm-wall">
          <div class="rm-shelf">${tro.length ? tro.map(cup).join('') : '<span class="rm-empty">Победи первого глюка на любой тропе — здесь появится кубок</span>'}</div>
          <div class="rm-row">${R.SLOTS.wall.map(slot).join('')}</div>
        </div>
        <div class="rm-floor"><div class="rm-rug"></div>
          <div class="rm-row">${R.SLOTS.floor.slice(0, 2).map(slot).join('')}<div class="rm-bit">${bit('happy', 84)}</div>${R.SLOTS.floor.slice(2).map(slot).join('')}</div></div>
      </div>
      <p class="rm-msg" aria-live="polite">${msg || (picked ? `Куда поставить «${esc(R.itemById(picked).title)}»? Нажми на подсвеченное место.` : '')}</p>
      <div class="aid-tabs"><button class="btn ${tab === 'bag' ? '' : 'ghost'}" data-tab="bag">🎒 Вещи (${bag.length})</button><button class="btn ${tab === 'shop' ? '' : 'ghost'}" data-tab="shop">🛒 Купить · ${S.coins || 0}</button></div>
      ${tab === 'bag' ? `<div class="rm-grid">${bag.length ? bag.map(it => `<button class="rm-item ${picked === it.id ? 'on' : ''} ${placed.has(it.id) ? 'placed' : ''}" data-pick="${it.id}"><span>${it.emoji}</span><b>${esc(it.title)}</b><small>${placed.has(it.id) ? 'стоит в комнате' : it.place === 'wall' ? 'на стену' : 'на пол'}</small></button>`).join('') : '<p class="muted">Рюкзак пуст. Загляни в магазин: монеты дают уроки, обби, «Молния» и задания дня.</p>'}</div>`
      : `<h3>Вещи</h3><div class="rm-grid">${R.ROOM_ITEMS.filter(it => !r.owned.includes(it.id)).map(it => `<button class="rm-item shop ${(S.coins || 0) < it.price ? 'poor' : ''}" data-buy="${it.id}"><span>${it.emoji}</span><b>${esc(it.title)}</b><small>${it.price} монет · ${it.place === 'wall' ? 'на стену' : 'на пол'}</small></button>`).join('') || '<p class="muted">Всё куплено!</p>'}</div>
        <h3>Обои</h3><div class="rm-grid">${R.WALLS.map(w => `<button class="rm-item wallp ${r.wall === w.id ? 'on' : ''}" data-buy="${w.id}"><span class="rm-swatch" style="background:linear-gradient(135deg,${w.a},${w.b})"></span><b>${esc(w.title)}</b><small>${r.walls.includes(w.id) ? (r.wall === w.id ? 'сейчас' : 'поклеить') : w.price + ' монет'}</small></button>`).join('')}</div>`}
    </section>`;
    bind();
  }

  function bind() {
    $$('[data-tab]', view).forEach(b => b.onclick = () => { tab = b.dataset.tab; picked = null; msg = ''; sfx('tap'); draw(); });
    $$('[data-pick]', view).forEach(b => b.onclick = () => { picked = picked === b.dataset.pick ? null : b.dataset.pick; msg = ''; sfx('tap'); draw(); $('.rm-scene', view)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    $$('[data-slot]', view).forEach(b => b.onclick = () => {
      const r = R.roomState(S), id = b.dataset.slot;
      if (picked) {
        if (R.placeItem(S, picked, id)) { sfx('ok'); picked = null; msg = ''; store.save(); draw(); const el = $(`[data-slot="${id}"]`, view); fx.hop(el); fx.burst(el, { n: 10 }); return; }
        msg = R.itemById(picked).place === 'wall' ? 'Эта вещь вешается на стену.' : 'Эту вещь ставят на пол.'; sfx('bad'); draw(); return;
      }
      if (r.slots[id]) { R.removeFromSlot(S, id); store.save(); sfx('tap'); msg = 'Убрано в рюкзак.'; tab = 'bag'; draw(); }
      else { msg = 'Выбери вещь в рюкзаке, а потом место для неё.'; tab = 'bag'; draw(); }
    });
    $$('[data-buy]', view).forEach(b => b.onclick = () => {
      const res = R.buyItem(S, b.dataset.buy);
      if (res.need) { msg = `Не хватает ${res.need} монет. Пройди урок или обби!`; sfx('bad'); fx.nope(b); draw(); return; }
      if (res.bought) { sfx('done'); fx.burst(b, { n: 18 }); const it = R.itemById(b.dataset.buy); if (it) { picked = it.id; tab = 'bag'; msg = `Куплено! Теперь нажми на подсвеченное место, чтобы поставить «${it.title}».`; } }
      store.save(); draw();
    });
  }
  draw();
}
