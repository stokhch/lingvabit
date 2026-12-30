// «Мои проекты»: список своих работ, новые проекты по видам, панель «Сохранить и поделиться» для песочниц
// и страница проекта, который прислал друг (ссылка #p=…).
import { esc, icon, $, $$, toast, plural } from '../ui.js';
import { bit } from '../mascot.js';
import { store } from '../store.js';
import * as G from '../game.js';
import { sfx } from '../sfx.js';
import { KINDS, MAX_PROJECTS, LIMITS, saveProject, deleteProject, shareUrl, decodeProject } from '../projects.js';

const when = t => new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

// Панель под песочницей. getData() — текущая работа; proj — открытый проект (свой с id или присланный без id).
export function saveBar(host, kind, getData, proj = null) {
  const S = store.state;
  let mine = proj?.id ? proj : null;
  const draw = (link = '') => {
    host.innerHTML = `<div class="card proj-bar">
      <div class="row gap">${icon('star')}<b>${mine ? `Проект «${esc(mine.t)}»` : proj ? `Проект друга «${esc(proj.t)}»${proj.a ? ` от ${esc(proj.a)}` : ''}` : 'Сделай из этого свой проект'}</b></div>
      ${mine ? '' : `<div class="proj-form">
        <label>Название <input id="pj-t" maxlength="${LIMITS.title}" value="${esc(proj ? proj.t + ' (моя версия)' : '')}" placeholder="${esc(KINDS[kind].title)}"></label>
        <label>Ник для друзей <input id="pj-a" maxlength="${LIMITS.author}" value="${esc(S.nick || '')}" placeholder="например, Жук-42"></label>
        <p class="small muted">Ник увидят те, кому ты отправишь ссылку. Не пиши фамилию, адрес, школу и телефон.</p></div>`}
      <div class="row gap wrap"><button class="btn small" id="pj-save">${icon('check')} ${mine ? 'Сохранить изменения' : 'Сохранить проект'}</button>
        ${mine ? `<button class="btn small ghost" id="pj-share">${icon('play')} Поделиться ссылкой</button>` : ''}<a class="btn small ghost" href="#projects">Все проекты</a></div>
      ${link ? `<div class="proj-link"><input readonly value="${esc(link)}" aria-label="Ссылка на проект"><button class="btn small" id="pj-copy">Копировать</button></div>
        <p class="small muted">Друг откроет ссылку и увидит твой проект. Всё хранится прямо в ссылке, поэтому после изменений отправь новую.</p>` : ''}
    </div>`;
    $('#pj-save', host).onclick = () => {
      const data = getData();
      const t = mine ? mine.t : $('#pj-t', host).value, a = mine ? mine.a : $('#pj-a', host).value.trim();
      if (!mine) { S.nick = a; }
      const r = saveProject(S, { id: mine?.id, k: kind, t, a, d: data });
      if (!r.ok) { sfx('bad'); toast(r.full ? `Можно хранить до ${MAX_PROJECTS} проектов. Удали старый на странице «Мои проекты».` : 'Тут пока нечего сохранять. Сделай что-нибудь!'); return; }
      let msg = mine ? 'Сохранено!' : `Проект «${esc(r.item.t)}» сохранён!`;
      if (r.first) { G.addCoins(S, G.COINS.project); msg += ` Первый проект такого вида: +${G.COINS.project} монет.`; }
      G.checkBadges(S).forEach(b => toast(`${icon('trophy')} Достижение: ${esc(b.title)}`));
      store.save(); sfx('chest'); toast(msg);
      mine = r.item;
      if (history.replaceState && !location.hash.startsWith('#project-')) history.replaceState(null, '', '#project-' + mine.id);
      draw();
    };
    $('#pj-share', host)?.addEventListener('click', async () => {
      const url = shareUrl(mine, location.href);
      if (navigator.share) { try { await navigator.share({ title: `Лингвабит: ${mine.t}`, text: `Посмотри мой проект «${mine.t}»`, url }); return; } catch { /* отменили — покажем ссылку */ } }
      draw(url);
    });
    $('#pj-copy', host)?.addEventListener('click', async () => {
      const inp = $('.proj-link input', host);
      try { await navigator.clipboard.writeText(inp.value); toast('Ссылка скопирована'); } catch { inp.select(); toast('Выдели ссылку и скопируй'); }
    });
  };
  draw();
}

export function renderProjects(view) {
  const S = store.state, list = S.projects || [];
  view.innerHTML = `<section class="band projects">
    <div class="sb-head">${bit('wow', 96)}<div><h1>Мои проекты</h1>
      <p class="lead">Здесь то, что ты сделал сам. Проект можно доделать позже и отправить другу ссылкой. За первый проект каждого вида дают ${G.COINS.project} монет.</p></div></div>
    <h2>Новый проект</h2>
    <div class="proj-kinds">${Object.entries(KINDS).map(([k, v]) => `<a class="card proj-kind" href="#newproject-${k}"><b>${icon(v.icon)} ${esc(v.title)}</b><span class="small">${esc(v.brief)}</span>
      ${S.projectKinds?.[k] ? `<span class="small muted">${icon('check')} уже делал</span>` : `<span class="small gold-t">${icon('coin')} +${G.COINS.project} за первый</span>`}</a>`).join('')}</div>
    <h2>Сохранённые · ${list.length} из ${MAX_PROJECTS}</h2>
    ${list.length ? `<div class="proj-list">${list.map(p => `<div class="card proj-item"><div><b>${icon(KINDS[p.k].icon)} ${esc(p.t)}</b><div class="small muted">${esc(KINDS[p.k].title)} · ${when(p.at)}</div></div>
      <div class="row gap"><a class="btn small" href="#project-${p.id}">Открыть</a><button class="btn small ghost danger" data-del="${p.id}" aria-label="Удалить">${icon('x')}</button></div></div>`).join('')}</div>`
      : '<p class="muted">Пока пусто. Выбери вид проекта выше, и через пару минут здесь будет твой первый.</p>'}
  </section>`;
  $$('[data-del]', view).forEach(b => {
    let armed = false;
    b.onclick = () => {
      if (!armed) { armed = true; b.innerHTML = 'Точно удалить?'; setTimeout(() => { armed = false; b.innerHTML = icon('x'); }, 3000); return; }
      deleteProject(S, b.dataset.del); store.save(); renderProjects(view);
    };
  });
}

// Проект по ссылке друга: сначала показываем, что это, и только по кнопке открываем
export function renderShared(view, code, open) {
  const p = decodeProject(code);
  if (!p) {
    view.innerHTML = `<section class="band narrow center">${bit('oops', 120)}<h1>Ссылка не открылась</h1><p class="lead">Похоже, ссылка обрезана или испорчена. Попроси друга прислать её ещё раз.</p><a class="btn" href="#path">На главную</a></section>`;
    return;
  }
  const blocks = p.k === 'maze' ? JSON.stringify(p.d.prog).match(/"t"/g)?.length || 0 : 0;
  const lines = p.k === 'py' || p.k === 'web' || p.k === 'js' ? p.d.code.split('\n').length : 0, pts = p.k === 'ai' ? p.d.pts.length : 0;
  const what = { py: `${lines} ${plural(lines, 'строка', 'строки', 'строк')} кода на Python`, js: `программа из ${lines} ${plural(lines, 'строки', 'строк', 'строк')} HTML и JavaScript`, web: `страница из ${lines} ${plural(lines, 'строки', 'строк', 'строк')} HTML и CSS`, maze: `программа из ${blocks} ${plural(blocks, 'блока', 'блоков', 'блоков')}`, robot: 'правило для робота-пылесоса', game: `игра «${p.d.tpl === 'snake' ? 'Змейка' : 'Звездопад'}» из ${Object.keys(p.d.rules || {}).length} правил`, ai: `${pts} ${plural(pts, 'пример', 'примера', 'примеров')} для модели` }[p.k];
  view.innerHTML = `<section class="band narrow shared">
    <div class="sb-head">${bit('wow', 96)}<div><div class="unit-n">Проект друга · ${esc(KINDS[p.k].title)}</div><h1>${esc(p.t)}</h1>
      <p class="lead">${p.a ? `Автор: <b>${esc(p.a)}</b>. ` : ''}Внутри ${esc(what)}.</p></div></div>
    ${p.k === 'py' || p.k === 'js' ? `<pre class="code shared-code">${esc(p.d.code)}</pre><p class="small muted">Это чужой код. Прочитай его перед запуском. Он работает в отдельной песочнице браузера и не видит твой прогресс.</p>` : ''}
    ${p.k === 'web' ? `<p class="small muted">Страница откроется в песочнице: скрипты и загрузка из интернета там отключены.</p>` : ''}${p.k === 'js' ? `<p class="small muted">Программа откроется в песочнице без доступа к интернету и запустится, только когда ты нажмёшь «Запустить».</p>` : ''}
    <div class="row gap wrap"><button class="btn big" id="sh-open">${icon('play')} Открыть проект</button><a class="btn ghost" href="#projects">Мои проекты</a></div>
    <p class="small muted">Можно менять что угодно и сохранить свою версию. Проект друга от этого не изменится.</p>
  </section>`;
  $('#sh-open', view).onclick = () => open(p);
}
