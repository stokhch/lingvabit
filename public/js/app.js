// Точка входа: шапка, маршрутизация по #хэшу, тропа курса, шпаргалка, профиль.
import { store } from './store.js';
import { esc, md, $, $$, icon, modal, plural, toast, confetti } from './ui.js';
import { bit, glitch, setSkin, setTopic } from './mascot.js';
import { renderShop } from './views/shop.js';
import { account } from './account.js';
import * as G from './game.js';
import { COURSES, SOON, courseById, courseOfUid } from './data/courses.js';
import { HISTORY } from './data/history.js';
import { questFor } from './data/quests.js';
import { renderBlitz } from './views/blitz.js';
import { renderKidsMap, renderKidsLevel } from './views/kids.js';
import { pathState, findNode, buildLesson, buildBoss, buildReview, coursePool, lessonCount, seeded, taskExercise, shuffle, itemKind, cardNoun } from './lesson.js';
import { renderPlayer, batteryHtml } from './views/player.js';
import { renderSandbox } from './views/sandbox.js';
import { renderGitSandbox, renderPveSandbox, renderDockerSandbox } from './views/sandboxes.js';
import { renderPySandbox } from './views/pysandbox.js';
import { renderAiSandbox, renderRoboSandbox } from './views/labs.js';
import { renderProjects, renderShared } from './views/projects.js';
import { animFor } from './views/anim.js';
import { renderThinkMap, renderThinkPuzzle } from './views/think.js';
import { renderGamesHub, renderGameBuilder } from './views/games.js';
import { renderWebSandbox } from './views/websandbox.js';
import { renderPlanetarium } from './views/planetarium.js';
import { renderSafety } from './views/safety.js';
import { renderJsSandbox, JS_TEMPLATE } from './views/jssandbox.js';
import { renderLinuxSandbox } from './views/linuxterm.js';
import { renderBodyLab } from './views/bodylab.js';
import { renderMoneyGame } from './views/moneygame.js';
import { renderDinoDig } from './views/dinodig.js';
import { renderAidTrainer } from './views/aidtrainer.js';
import { renderCritLab } from './views/critlab.js';
import { renderEnLab } from './views/enlab.js';
import { renderLearnLab } from './views/learnlab.js';
import { renderRating } from './views/rating.js';
import { AGE_GROUPS, FIT_LEVELS, recommend, fitScore } from './fit.js';
import { renderAgentLab, renderSecLab } from './views/reviewlab.js';
import { renderEnergyLab } from './views/energylab.js';
import { cheatHtml, techHtml, hasTech } from './cheat.js';
import { schemeHtml } from './energy/schemes.js';
const unitSchemes = u => [].concat(u.scheme || []).map(r => schemeHtml(r)).join('');
import { initInstall, installCardHtml, promptInstall } from './install.js';
import { watchUpdates } from './update.js';
import { searchIndex, searchCourses } from './search.js';
let searchQ = '', searchIdx = null;
import { renderObby } from './views/obby.js';
import { renderRoom } from './views/room.js';
import { WORLDS, GROWNUP } from './data/worlds.js';
import { artFor, galleryHtml } from './art/index.js';
import { GAMES } from './games/steps.js';
import { THINK_PUZZLES } from './think/puzzles.js';
import { KINDS, kindForCourse } from './projects.js';
import { dailyTask, finishDaily, liveDaily, doneToday, DAILY_REWARDS } from './daily.js';
import { PY_TEMPLATE } from './views/pysandbox.js';
import { randomMaze } from './kids/maze.js';
import { sfx, muteBtn, toggleMute } from './sfx.js';
import { audienceTags, audienceNeed } from './data/audience.js';
import * as fx from './fx.js';

store.load();
const S = () => store.state;
const C = () => courseById(S().course);
// Карточки повторения только текущей тропы
const ofHere = uid => courseOfUid(uid)?.id === C().id;
const dueHere = () => G.dueCards(S()).filter(ofHere);
const app = $('#app');
const UNIT_COLORS = ['#0f8f7a', '#4f86f7', '#e0742b', '#8b5cf6', '#d6457a', '#2f9e44', '#c08a00', '#0b7fa6', '#b4532a', '#5a67d8', '#127a5e'];
let cleanup = null;

// Короткое приглашение на другую тропу (карточка на главной)
const PITCH = { energy: 'Для физика, который идёт на ТЭС: КПД, расход газа и мазута, потери котла, вакуум, ПГУ.', pyx: 'Только отличия Python от других языков. Один урок на раздел и экстерн.', agents: 'Как ставить задачи ИИ-агентам, подключать инструменты и проверять их работу.', docker: 'Контейнеры, образы, Dockerfile, тома, сети и Compose — с симулятором.', sec: 'Пароли, SQL-инъекции, XSS, секреты, защита серверов и инциденты.', learn: 'Память, повторение, внимание и приёмы чемпионов по запоминанию.', en: 'Слова из программ, ошибок, кода и git — с озвучкой.', crit: 'Факт или мнение, проверка новостей, уловки и ошибки в спорах.', aid: 'Порезы, ожоги, обморок и как вызвать скорую.', dino: 'Хищники, великаны, морские ящеры и свои раскопки.', money: 'Бюджет, накопления, проценты и защита от мошенников.', body: 'Сердце, мозг, кости и путь бутерброда — с удивительными фактами.', linux: 'Терминал: папки, файлы, права, процессы и серверы.', js: 'Кнопки, счётчики и своя игра прямо в браузере.', safe: 'Пароли, фишинг, личные данные и защита от вирусов.', sky: 'Планеты, звёзды, чёрные дыры и необычные факты.', web: 'Своя страница: заголовки, картинки, цвета и раскладка.', py: 'Первый настоящий язык: print, if, циклы и игры.', ai: 'Как учатся машины, нейросети, чат-боты и хорошие промпты.', rb: 'Датчики, моторы и программы для Arduino без железа.', pg: 'Основы PostgreSQL с самого начала.', ora: 'Знаете Oracle? Postgres через отличия, без азов.', git: 'Коммиты, ветки, GitHub и pull request.', pve: 'Свои ВМ и контейнеры, бэкапы и кластер.' };

const NAV = [['path', 'Учиться', 'map'], ['courses', 'Миры', 'grid'], ['review', 'Повторение', 'repeat'], ['sandbox', 'Песочница', 'term'], ['projects', 'Проекты', 'star'], ['rating', 'Рейтинг', 'trophy'], ['cheats', 'Шпаргалка', 'book'], ['profile', 'Профиль', 'user']];

function shell() {
  app.innerHTML = `<header class="top">
      <a class="logo" href="#path">${bit('calm', 40)}<span>Лингвабит</span></a>
      <a class="course-chip" href="#courses" title="Сменить тропу" id="course-chip"></a>
      <div class="top-stats" id="top-stats"></div>${muteBtn('top-mute')}<a class="top-prof" href="#profile" aria-label="Личный кабинет" title="Личный кабинет">${icon('user')}</a>
    </header>
    <nav class="nav" id="nav">${NAV.map(([id, t, ic]) => `<a href="#${id}" data-nav="${id}">${icon(ic)}<span>${t}</span><b class="nav-badge" data-badge="${id}" hidden></b></a>`).join('')}</nav>
    <main id="view"></main>`;
}

function topStats() {
  const s = S(), ch = G.charge(s), lv = G.levelInfo(s.xp), streak = G.liveStreak(s);
  $('#course-chip').innerHTML = s.home === 'kids' ? `${icon('grid')} Бит в лабиринте` : `${icon(C().icon || 'db')} ${esc(C().short)}`;
  $('#top-stats').innerHTML = `
    <span class="ts streak ${streak ? '' : 'off'}" title="Дней подряд">${icon('flame')}<b>${streak}</b></span>
    <span class="ts freeze" title="Заморозки стрика" ${s.freezes ? '' : 'hidden'}>${icon('snow')}<b>${s.freezes}</b></span>
    <a class="ts coins" href="#shop" title="Монеты — магазин Бита">${icon('coin')}<b>${s.coins || 0}</b></a>
    <span class="ts xp" title="Уровень ${lv.level}, ${s.xp} XP">${icon('bolt')}<b>${s.xp}</b></span>
    <span class="ts charge" title="${esc(ch.title)}: ${ch.xp} из ${ch.goal} XP">${batteryHtml(ch)}</span>`;
  const due = dueHere().length;
  const b = $('[data-badge=review]');
  b.hidden = !due; b.textContent = due;
}

// ---------- пробный режим ----------
// Без входа можно попробовать немного: TRIAL_FREE разных уроков, уровней, головоломок или игр.
// Повторять уже начатые можно сколько угодно. Ограничение действует только там, где есть регистрация
// (на сайте с сервером); в демо-версии без сервера войти нельзя, поэтому там всё открыто.
const TRIAL_FREE = 3;
const GATED = h => h.startsWith('lesson-') || h.startsWith('kids-') || h.startsWith('think-') || h.startsWith('game-') || h === 'blitz' || h === 'obby' || h === 'review-go' || h === 'history-quiz';
function trialBlocks(h) {
  if (!GATED(h) || account.token || !account.config?.accounts) return false;
  const used = S().trial || (S().trial = []);
  if (used.includes(h)) return false;
  if (used.length < TRIAL_FREE) { used.push(h); store.save(); return false; }
  return true;
}
function renderTrialEnd(view, h) {
  const used = (S().trial || []).length;
  view.innerHTML = `<section class="band trial-end">
    <div class="row gap">${bit('wow', 96)}<div><h1>Понравилось? Давай дальше вместе!</h1>
      <p class="lead">Пробных занятий: ${used} из ${TRIAL_FREE}. Чтобы продолжить, зарегистрируйся — это бесплатно. Всё, что уже пройдено, монеты и скины сохранятся в аккаунте и будут на любом устройстве.</p></div></div>
    <div class="card" id="trial-acc"></div>
    <p class="small muted">Без регистрации по-прежнему открыты песочницы, шпаргалка и история технологий.</p>
  </section>`;
  renderAccount($('#trial-acc', view), 'register');
}

// ---------- маршрутизация ----------
function route() {
  cleanup?.(); cleanup = null;
  const h = decodeURIComponent(location.hash.slice(1)) || 'path';
  if (GATED(h) && !account.config) { account.loadConfig().then(route); return; }
  if (trialBlocks(h)) { document.body.classList.remove('in-lesson'); topStats(); return renderTrialEnd($('#view'), h); }
  setTopic(h.startsWith('think') ? 'think' : h.startsWith('game') ? 'games' : S().home === 'kids' || h.startsWith('kids') ? 'kids' : C().id); // Бит держит предмет своей тропы, реплики под тропу
  const view = $('#view');
  document.body.classList.toggle('in-lesson', h.startsWith('lesson-') || h === 'review-go' || h === 'history-quiz' || h === 'blitz' || h === 'obby' || h.startsWith('kids-') || h.startsWith('think-') || h.startsWith('game-'));
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === h || (h === 'path' && a.dataset.nav === 'path')));
  topStats();
  window.scrollTo(0, 0);
  if (h.startsWith('lesson-')) return startLesson(view, h.slice(7));
  if (h === 'review-go') return startReview(view);
  if (h === 'rating') return renderRating(view);
  if (h === 'room') return renderRoom(view);
  if (h === 'obby') { cleanup = renderObby(view, { course: C(), onExit: () => { location.hash = 'path'; }, onAgain: () => route() }); return; }
  if (h === 'history-quiz') return startHistoryQuiz(view);
  if (h === 'blitz') return startBlitz(view);
  if (h === 'daily') return startDaily(view);
  if (h === 'think') return renderThinkMap(view);
  if (h === 'games') return renderGamesHub(view);
  if (h.startsWith('game-')) { cleanup = renderGameBuilder(view, h.slice(5), { onExit: () => { location.hash = 'games'; } }); return; }
  if (h.startsWith('think-')) { cleanup = renderThinkPuzzle(view, h.slice(6), { onExit: () => { location.hash = 'think'; }, onNext: id => { location.hash = 'think-' + id; } }); return; }
  if (h.startsWith('p=')) return renderShared(view, h.slice(2), p => { history.replaceState(null, '', '#shared'); openProject(view, p); });
  if (h.startsWith('project-')) { const p = (S().projects || []).find(x => x.id === h.slice(8)); return p ? openProject(view, p) : renderProjects(view); }
  if (h.startsWith('newproject-') && KINDS[h.slice(11)]) return openProject(view, null, h.slice(11));
  if (h.startsWith('kids-')) { cleanup = renderKidsLevel(view, h.slice(5), { onExit: () => { location.hash = 'kids'; }, onNext: id => { location.hash = 'kids-' + id; } }); return; }
  if (h === 'kids' && S().home !== 'kids') { S().home = 'kids'; store.save(); topStats(); }
  if ((h === 'path' && S().home === 'kids') || h === 'kids') return kidsMapPlus(view);
  ({ path: renderPath, courses: renderCourses, review: renderReviewIntro, sandbox: renderSandboxHere, projects: renderProjects, shop: v => renderShop(v, () => { setSkin(S().skin); shell(); route(); }), cheats: renderCheats, profile: renderProfile, history: renderHistory }[h] || renderPath)(view);
}

// ---------- тропа ----------
function renderPath(view) {
  const s = S(), nodes = pathState(C(), s.done), ch = G.charge(s), due = dueHere().length;
  const cur = nodes.find(n => n.state === 'current');
  const units = C().units.map((u, ui) => {
    const un = nodes.filter(n => n.unit === ui);
    const doneN = un.filter(n => n.state === 'done').length;
    const locked = un.every(n => n.state === 'locked');
    let zig = 0;
    return `<section class="unit ${locked ? 'locked' : ''}" style="--uc:${UNIT_COLORS[ui % UNIT_COLORS.length]}" id="unit-${u.id}">
      <div class="unit-head">
        <div><div class="unit-n">Раздел ${ui + 1} · ${doneN} из ${un.length}</div><h2>${esc(u.title)}</h2><p class="mission"><b>Миссия.</b> ${esc(questFor(u).story)}</p></div>
        <div class="unit-btns"><button class="btn ghost-light small" data-theory="${ui}">${icon('bulb')} Теория</button><button class="btn ghost-light small" data-cheat="${ui}">${icon('scroll')} Шпаргалка</button>${C().fast && !S().done[`${u.id}-boss`] ? `<a class="btn ghost-light small" href="#lesson-${u.id}-boss" title="Тема знакома? Сдай проверку раздела сразу">${icon('bolt')} Экстерном</a>` : ''}</div>
      </div>
      <div class="trail">${un.map(n => {
        const off = [0, 1, 2, 1, 0, -1, -2, -1][zig++ % 8];
        const label = n.kind === 'chest' ? 'Сундук' : n.kind === 'boss' ? `Босс: ${questFor(u).boss}` : `Урок ${n.k + 1}`;
        const ic = n.kind === 'chest' ? icon('chest') : n.kind === 'boss' ? glitch(n.state === 'done' ? 'down' : n.state === 'current' ? 'laugh' : 'idle', 64, UNIT_COLORS[ui % UNIT_COLORS.length]) : n.state === 'done' ? icon('check') : n.state === 'locked' ? icon('lock') : icon('play');
        return `<div class="node-row" style="--off:${off}">
          ${n.state === 'current' ? `<div class="here">${n.kind === 'chest' ? 'Открыть!' : n.kind === 'boss' ? 'В бой!' : 'Начать'}</div>` : ''}
          <button class="node ${n.kind} ${n.state}" data-node="${n.id}" aria-label="${label}${n.state === 'locked' ? ', закрыт' : n.state === 'done' ? ', пройден' : ''}" ${n.state === 'locked' ? 'disabled' : ''}>${ic}</button>
          <span class="node-l">${label}</span>
          ${n.state === 'current' && n.kind !== 'chest' ? `<div class="node-bit">${bit('happy', 64)}</div>` : ''}
        </div>`;
      }).join('')}</div></section>`;
  }).join('');
  const lv = G.levelInfo(s.xp), rank = G.rankFor(lv.level);
  view.innerHTML = `<div class="home">
    <div class="home-main">
      <div class="course-hero hero-${C().id}">
        <div>${audienceTags(C().id)}<h1>${esc(C().hero || C().title)}</h1><p class="lead">${esc(C().about)}${C().sql === false ? '' : ' Все задания выполняются на настоящем Postgres прямо в браузере.'}</p>
        ${cur ? `<a class="btn big" href="#lesson-${cur.id}" ${cur.kind === 'chest' ? `data-node="${cur.id}"` : ''}>${icon('play')} ${s.stats.lessons ? 'Продолжить' : 'Начать первый урок'}</a>` : '<p><b>Курс пройден целиком!</b></p>'}
        <div class="hero-links"><a class="btn ghost-light small hero-hist" href="#obby">🧗 Обби</a><a class="btn ghost-light small hero-hist" href="#room">🏠 Комната</a><a class="btn ghost-light small hero-hist" href="#rating">🏆 Рейтинг</a><a class="btn ghost-light small hero-hist" href="#blitz">${icon('bolt')} Молния${s.blitz?.[C().id] ? ` · рекорд ${s.blitz[C().id]}` : ''}</a>
        ${C().id === 'sky' ? `<a class="btn ghost-light small hero-hist" href="#sandbox">${icon('star')} Планетарий</a>` : ''}
        ${C().id === 'money' ? `<a class="btn ghost-light small hero-hist" href="#sandbox">${icon('coin')} Накопи на мечту</a>` : ''}
        ${C().id === 'learn' ? `<a class="btn ghost-light small hero-hist" href="#sandbox">${icon('bulb')} Дворец памяти</a>` : ''}
        ${C().id === 'en' ? `<a class="btn ghost-light small hero-hist" href="#sandbox">${icon('book')} Переведи ошибку</a>` : ''}
        ${C().id === 'crit' ? `<a class="btn ghost-light small hero-hist" href="#sandbox">${icon('bulb')} Детектор фейков</a>` : ''}
        ${C().id === 'aid' ? `<a class="btn ghost-light small hero-hist" href="#sandbox">${icon('shield')} Тренажёр</a>` : ''}
        ${C().id === 'dino' ? `<a class="btn ghost-light small hero-hist" href="#sandbox">${icon('star')} Раскопки</a>` : ''}
        ${C().id === 'body' ? `<a class="btn ghost-light small hero-hist" href="#sandbox">${icon('user')} Загляни внутрь</a>` : ''}
        ${C().id === 'safe' ? `<a class="btn ghost-light small hero-hist" href="#sandbox">${icon('shield')} Найди обман</a>` : ''}
        ${hasTech(C().id) ? `<button class="btn ghost-light small" data-tech>${icon('bulb')} Что это такое?</button>` : ''}${HISTORY[C().id] ? `<a class="btn ghost-light small hero-hist" href="#history">${icon('scroll')} ${esc(C().histLabel || `История ${C().short}`)}</a>` : ''}</div></div>
        ${bit(ch.mood, 150, 'hero-bit')}
      </div>
      ${units}
      ${finaleCard(kindForCourse(C().id), C().units.every(u => s.done[u.id + '-chest']))}
    </div>
    <aside class="home-side">
      ${dailyCardHtml()}
      ${roomCardHtml()}
      ${ratingCardHtml()}
      <div class="card bit-card">
        <div class="row gap">${bit(ch.mood, 72)}<div><b>${esc(ch.title)}</b><div class="small muted">${esc(ch.hint)}</div></div></div>
        <div class="battery-big">${batteryHtml(ch)}<span>${ch.xp} / ${ch.goal} XP</span></div>
        <div class="week">${G.chargeWeek(s).map(d => `<div class="wd"><i style="--f:${d.fill}"></i><span>${esc(d.day)}</span></div>`).join('')}</div>
      </div>
      <div class="card">
        <div class="row gap between"><b>${icon('flame', 'c-coral')} ${G.liveStreak(s)} ${plural(G.liveStreak(s), 'день', 'дня', 'дней')} подряд</b><span class="small muted">рекорд ${s.bestStreak}</span></div>
        <div class="small muted">Заморозки: ${s.freezes} из ${G.MAX_FREEZES}. Они спасают стрик, если пропустить день. Заморозку дают сундуки.</div>
      </div>
      <a class="card review-card ${due ? 'hot' : ''}" href="#review">
        <b>${icon('repeat')} Повторение</b>
        <span class="small">${due ? `${due} ${plural(due, ...cardNoun(C()))} ${due === 1 ? 'ждёт' : 'ждут'} повторения` : `Сейчас повторять нечего. ${cardNoun(C())[1][0].toUpperCase() + cardNoun(C())[1].slice(1)} появятся тут по интервалам.`}</span>
      </a>
      <div class="card">
        <div class="row gap between"><b>Уровень ${lv.level} · ${esc(rank.title)}</b><span class="small muted">${s.xp} XP</span></div>
        <span class="bar"><i style="width:${lv.pct}%"></i></span>
        <div class="small muted">До уровня ${lv.level + 1}: ${lv.left} XP${rank.next ? ` · следующее звание «${esc(rank.next.title)}» на уровне ${rank.next.from}` : ''}</div>
      </div>
      ${siblings().map(c => `<button class="card other-path" data-course="${c.id}"><b>${icon(c.icon || 'map')} ${esc(c.hero || c.title)}</b>${audienceTags(c.id)}<span class="small muted">${esc(PITCH[c.id] || c.about)}</span></button>`).join('')}
      <a class="card other-path all-worlds" href="#courses"><b>🗺️ Все миры и тропы</b><span class="small muted">${COURSES.length} троп в ${WORLDS.length} мирах, и новые на подходе.</span></a>
      <a class="card think-side" href="#think"><b>${icon('bulb')} Думай и решай</b>${audienceTags('think')}<span class="small muted">Головоломки на сообразительность с подсказками.</span></a>
      <a class="card games-side" href="#games"><b>🐍 Сделай свою игру</b>${audienceTags('games')}<span class="small muted">Змейка и звездопад по твоим правилам.</span></a>
      <a class="card kids-side" href="#kids"><b>${icon('grid')} Бит в лабиринте</b>${audienceTags('kids')}<span class="small muted">Детская тропа: программы из блоков и первый Python.</span></a>
      <a class="card blitz-card" href="#blitz"><b>${icon('bolt')} Молния</b><span class="small muted">60 секунд на скорость по открытым командам.${s.blitz?.[C().id] ? ` Рекорд: <b>${s.blitz[C().id]}</b>.` : ''}</span></a>
      <a class="card" href="#sandbox"><b>${icon('term')} Песочница</b><span class="small muted">${esc(SANDBOX_ABOUT[C().id] || SANDBOX_ABOUT.pg)}</span></a>
    </aside></div>`;
  $$('[data-theory]', view).forEach(b => b.onclick = () => showTheory(Number(b.dataset.theory)));
  $$('[data-cheat]', view).forEach(b => b.onclick = () => modal(cheatHtml(C().units[+b.dataset.cheat], +b.dataset.cheat + 1, C()), { cls: 'wide' }));
  $$('[data-course]', view).forEach(b => b.onclick = () => switchCourse(b.dataset.course));
  $$('[data-node]', view).forEach(b => b.onclick = e => {
    const node = findNode(C(), b.dataset.node);
    if (node.kind === 'chest') { e.preventDefault(); return openChestUI(node, view); }
    location.hash = 'lesson-' + node.id;
  });
  const curEl = cur && $(`.node.current`, view);
  if (cur && s.stats.lessons) setTimeout(() => curEl?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
}

function showTheory(ui) {
  const u = C().units[ui];
  modal(`<div class="theory" style="--uc:${UNIT_COLORS[ui % UNIT_COLORS.length]}"><div class="row gap">${bit('think', 64)}<div><div class="unit-n">Раздел ${ui + 1}</div><h2>${esc(u.title)}</h2></div></div>
    ${animFor(u.id)}${unitSchemes(u)}${galleryHtml(u.gallery)}${u.theory.map(p => `<p>${md(p)}</p>`).join('')}
    <h3>${{ команда: 'Команды раздела', слово: 'Слова раздела', карточка: 'Слова и команды раздела' }[cardNoun(C())[0]]}</h3><ul class="cheat-mini">${u.items.map(i => `<li class="${i.pic ? 'has-pic' : ''}">${i.pic ? artFor(i.pic, 'mini') : ''}${itemKind(i) === 'code' ? `<code>${esc(i.a)}</code>` : `<b>${esc(i.a)}</b>`}<span>${esc(i.q)}</span></li>`).join('')}</ul>
    <button class="btn" data-close>Понятно</button></div>`, { cls: 'wide' });
}

function openChestUI(node, view) {
  const out = G.openChest(S(), node.id);
  if (!out) return;
  store.save(); sfx('chest'); confetti(90);
  modal(`<div class="center chest-open">${bit('wow', 120)}<div class="chest-big">${icon('chest')}</div><h2>Сундук открыт!</h2>
    <p class="lead">+${out.xp} XP, +${out.coins} монет${out.freeze ? ' и заморозка стрика' : ''}.</p>
    ${out.badges.map(b => `<p class="notice">${icon('trophy')} Достижение: <b>${esc(b.title)}</b></p>`).join('')}
    <button class="btn" data-close>Забрать</button></div>`, { onClose: () => route() });
  setTimeout(() => { const c = document.querySelector('.chest-big'); fx.explode(c, '#ffc94a'); }, 200);
}

// ---------- урок ----------
function startLesson(view, id) {
  if (!findNode(C(), id)) { const other = COURSES.find(c => findNode(c, id)); if (other) { S().course = other.id; store.save(); topStats(); setTopic(other.id); } }
  const node = findNode(C(), id);
  const st = pathState(C(), S().done).find(n => n.id === id);
  const extern = C().fast && node?.kind === 'boss'; // быстрый курс: проверку раздела можно сдать экстерном
  if (!node || node.kind === 'chest' || (st.state === 'locked' && !extern)) { location.hash = 'path'; return; }
  const rng = seeded(Date.now());
  const steps = node.kind === 'boss' ? buildBoss(C(), node.unit, rng) : buildLesson(C(), node.unit, node.k, rng);
  const u = C().units[node.unit], q = questFor(u);
  const boss = node.kind === 'boss' ? { name: q.boss, taunt: q.taunt, win: q.win, color: UNIT_COLORS[node.unit % UNIT_COLORS.length] } : null;
  // перед первым уроком раздела — сюжетная заставка с миссией
  const intro = node.kind === 'lesson' && node.k === 0 && !S().done[node.id] ? { title: `Миссия: ${u.title}`, text: q.story, theory: u.theory, anim: animFor(u.id) + unitSchemes(u) + galleryHtml(u.gallery), sub: `В конце раздела тебя ждёт глюк «${q.boss}».` } : null;
  cleanup = renderPlayer(view, {
    title: `Раздел ${node.unit + 1}`, steps, kind: node.kind, nodeId: node.id, ci: C().ci, sql: C().sql, boss, intro, cheat: cheatHtml(u, node.unit + 1, C()), answers: C().units.flatMap(x => x.items.map(i => i.a)),
    onExit: () => { location.hash = 'path'; },
    onRetry: () => route(),
    onDone: () => {
      // экстерн сдан: уроки раздела засчитываются, сундук ждёт на тропе
      if (extern && S().done[node.id]) { for (const n of pathState(C(), S().done)) if (n.unit === node.unit && n.kind === 'lesson' && !S().done[n.id]) S().done[n.id] = Date.now(); store.save(); }
      location.hash = 'path';
    }
  });
  void lessonCount;
}

function renderReviewIntro(view) {
  const s = S(), due = dueHere(), known = Object.keys(s.cards).filter(ofHere).length;
  const NC = cardNoun(C())[1][0].toUpperCase() + cardNoun(C())[1].slice(1);
  view.innerHTML = `<section class="band narrow center">
    ${bit(due.length ? 'think' : 'happy', 140)}
    <h1>Повторение</h1>
    <p class="lead">${NC} возвращаются через растущие интервалы: через день, три, неделю, месяц. Так они переходят в долгую память.</p>
    ${due.length ? `<p><b>${due.length} ${plural(due.length, ...cardNoun(C()))}</b> пора повторить.</p><a class="btn big" href="#review-go">${icon('repeat')} Повторить ${Math.min(due.length, 12)}</a>`
      : `<p>${known ? `Все ${known} ${plural(known, ...cardNoun(C()))} пока свежи в памяти. Загляни завтра.` : `Пройди первый урок, и ${cardNoun(C())[1]} начнут появляться здесь.`}</p>
      ${known ? '<button class="btn ghost" id="rv-any">Всё равно потренироваться</button>' : '<a class="btn" href="#path">К урокам</a>'}`}
  </section>`;
  $('#rv-any', view)?.addEventListener('click', () => { location.hash = 'review-go'; });
}

function startReview(view) {
  const s = S();
  let uids = dueHere().slice(0, 12);
  if (!uids.length) uids = Object.entries(s.cards).filter(([uid]) => ofHere(uid)).sort((a, b) => a[1].ivl - b[1].ivl).slice(0, 8).map(([u]) => u);
  if (!uids.length) { location.hash = 'review'; return; }
  cleanup = renderPlayer(view, {
    title: 'Повторение', steps: buildReview(C(), uids, s.cards, seeded(Date.now())), kind: 'review', nodeId: null, ci: C().ci, sql: C().sql, answers: C().units.flatMap(x => x.items.map(i => i.a)),
    onExit: () => { location.hash = 'review'; }, onDone: () => { location.hash = 'path'; }
  });
}

// ---------- история технологии ----------
function renderHistory(view) {
  const c = C(), hs = HISTORY[c.id], s = S();
  if (!hs) { location.hash = 'path'; return; }
  const passed = s.done[c.id + '-history'];
  view.innerHTML = `<section class="band narrow history">
    <div class="hist-head">${bit('think', 110)}<div><div class="unit-n">${esc(c.hero || c.title)} · история</div><h1>${esc(hs.title)}</h1></div></div>
    ${hs.intro.map(p => `<p class="hist-p">${esc(p)}</p>`).join('')}
    <ol class="timeline">${hs.events.map(e => `<li><b>${esc(e.y)}</b><span>${esc(e.t)}</span></li>`).join('')}</ol>
    <div class="card hist-quiz"><div class="row gap">${bit(passed ? 'happy' : 'wow', 64)}<div><b>Проверь себя: ${hs.quiz.length} ${plural(hs.quiz.length, 'вопрос', 'вопроса', 'вопросов')} по истории</b>
      <div class="small muted">${passed ? 'Уже пройдено. Можно ещё раз — за повтор половина опыта.' : 'За викторину — опыт, как за урок, и достижение «Знаток истории».'}</div></div></div>
      <a class="btn" href="#history-quiz">${icon('play')} ${passed ? 'Пройти ещё раз' : 'Начать викторину'}</a></div>
    <p><a href="#path">← К тропе</a></p>
  </section>`;
}

function startHistoryQuiz(view) {
  const c = C(), hs = HISTORY[c.id];
  if (!hs) { location.hash = 'path'; return; }
  const rng = seeded(Date.now());
  const steps = shuffle(hs.quiz.map(q => taskExercise({ type: 'choice', ...q }, -1, rng)), rng);
  cleanup = renderPlayer(view, {
    title: hs.title, steps, kind: 'lesson', nodeId: c.id + '-history', ci: c.ci, sql: c.sql,
    onExit: () => { location.hash = 'history'; }, onDone: () => { location.hash = 'history'; }
  });
}

// ---------- песочница под текущую тропу ----------
const SANDBOX_ABOUT = { energy: 'Расход топлива блока и потери котла на газе и мазуте.', pyx: 'Настоящий Python прямо в браузере.', agents: 'Проверь работу агента и поставь ему задачу.', docker: 'Симулятор Docker: контейнеры, порты, сборка, Compose.', sec: 'Найди уязвимость в коде и настройках.', learn: 'Дворец памяти и таймер «Помидор».', en: 'Переведи сообщение программы и послушай слова.', crit: 'Детектор фейков и кривой график.', aid: 'Тренажёр: что делать и звонок 112.', dino: 'Раскопки: расчисти песок и угадай скелет.', money: 'Игра «Накопи на мечту»: копилка или вклад?', body: 'Нажми на орган и узнай свой «организм за день».', linux: 'Учебный терминал с файлами и миссиями.', js: 'HTML и JavaScript: страница оживает, консоль под ней.', safe: 'Игра «Найди обман в письме» и проверка пароля.', sky: 'Планетарий: твой вес на Марсе и возраст на Юпитере.', web: 'Пиши HTML и CSS — страница видна сразу.', pg: 'Свободные запросы к базе кофейни.', ora: 'Свободные запросы к базе кофейни.', py: 'Настоящий Python прямо в браузере.', git: 'Симулятор git с графом коммитов.', pve: 'Симулятор консоли Proxmox.', ai: 'Научи машину на своих примерах.', rb: 'Робот-пылесос с датчиком расстояния.' };
function renderSandboxHere(view) {
  if (S().home === 'kids') return openMaze(view, null);
  cleanup = ({ py: renderPySandbox, pyx: renderPySandbox, energy: renderEnergyLab, git: renderGitSandbox, pve: renderPveSandbox, docker: renderDockerSandbox, agents: renderAgentLab, sec: renderSecLab, ai: renderAiSandbox, rb: renderRoboSandbox, web: renderWebSandbox, sky: renderPlanetarium, safe: renderSafety, js: renderJsSandbox, linux: renderLinuxSandbox, body: renderBodyLab, money: renderMoneyGame, dino: renderDinoDig, aid: renderAidTrainer, crit: renderCritLab, en: renderEnLab, learn: renderLearnLab }[C().id] || renderSandbox)(view) || null;
}

// ---------- свои проекты ----------
function openMaze(view, project) {
  const seed = project?.d.seed || 1 + Math.floor(Math.random() * 2 ** 30);
  const level = { id: 'sandbox', sandbox: true, seed, project, title: project ? project.t : 'Свободное поле', dir: 1, grid: randomMaze(seed, 9), tools: ['fwd', 'left', 'right', 'repeat', 'until', 'if'], max: 40, par: 99,
    hint: 'Случайный лабиринт. Собери любую программу. А можешь ту, что проходит любой лабиринт: держись правой стены!' };
  cleanup = renderKidsLevel(view, level, { onExit: () => { location.hash = project ? 'projects' : 'kids'; }, onNext: () => openMaze(view, null) });
}
// project — свой или присланный проект; kind — вид нового проекта (тогда project = null)
function openProject(view, project, kind = project?.k) {
  if (kind === 'maze') return openMaze(view, project);
  if (kind === 'game') { if (!project) return renderGamesHub(view); document.body.classList.add('in-lesson'); cleanup = renderGameBuilder(view, project.d.tpl, { project, onExit: () => { location.hash = 'projects'; } }); return; }
  const initial = project ? undefined : kind === 'py' ? PY_TEMPLATE : kind === 'js' ? JS_TEMPLATE : true;
  cleanup = ({ py: renderPySandbox, ai: renderAiSandbox, robot: renderRoboSandbox, web: renderWebSandbox, js: renderJsSandbox }[kind])(view, { project, initial }) || null;
}
function finaleCard(kind, allDone) {
  if (!kind) return '';
  const k = KINDS[kind], made = S().projectKinds?.[kind];
  return `<a class="card finale ${allDone ? 'hot' : ''}" href="#newproject-${kind}"><div class="row gap">${bit(allDone ? 'wow' : 'think', 64)}<div><div class="unit-n">Финальный проект</div><b>${esc(k.title)}</b>
    <div class="small">${esc(k.brief)}</div><div class="small muted">${made ? 'Ты уже делал такой проект. Можно сделать ещё один!' : allDone ? `Тропа пройдена — пора сделать своё! За первый проект +${G.COINS.project} монет.` : 'Можно начать уже сейчас, но после всех разделов получится интереснее.'}</div></div></div></a>`;
}

// ---------- задание дня ----------
const dailyCourse = () => S().home === 'kids' ? courseById('ai') : C();
function roomCardHtml() {
  return `<a class="card rating-card room-card" href="#room"><div class="row gap"><span class="rating-cup">🏠</span><div><b>Комната Бита</b>
    <div class="small">Мебель за монеты и полка с кубками за тропы. У тебя <b>${S().coins || 0}</b> монет.</div></div></div></a>`;
}
function ratingCardHtml() {
  return `<a class="card rating-card" href="#rating"><div class="row gap"><span class="rating-cup">🏆</span><div><b>Рейтинг учеников</b>
    <div class="small">У тебя <b>${S().xp || 0} XP</b>. Посмотри, кто занимается больше всех на этой неделе.</div></div></div></a>`;
}
function dailyCardHtml() {
  const s = S(), today = doneToday(s), streak = liveDaily(s);
  const next = DAILY_REWARDS.find(r => !(s.skin?.owned || []).includes(r.id));
  return `<a class="card daily-card ${today ? 'done' : 'hot'}" href="#daily"><div class="row gap">${icon(today ? 'check' : 'star')}<div><b>Задание дня${today ? ': решено!' : ''}</b>
    <div class="small">${today ? 'Новое появится завтра.' : 'Одна загадка, пара минут.'} Серия: <b>${streak}</b> ${plural(streak, 'день', 'дня', 'дней')}.</div>
    ${next ? `<div class="small muted">За ${next.days} ${plural(next.days, 'день', 'дня', 'дней')} подряд — редкий ${esc(next.title)}.</div>` : ''}</div></div></a>`;
}
function startDaily(view) {
  const c = dailyCourse(), d = dailyTask(c, S().done);
  const already = doneToday(S());
  const steps = [taskExercise(d.task, d.unit, seeded(Date.now()))];
  let res = null;
  cleanup = renderPlayer(view, {
    title: 'Задание дня', steps, kind: 'lesson', nodeId: null, ci: c.ci, sql: c.sql,
    intro: { title: 'Задание дня', text: already ? 'Сегодняшняя загадка уже решена, но можно попробовать ещё раз.' : `Загадка из тропы «${c.short}», раздел «${c.units[d.unit].title}». Реши её, чтобы продлить серию!`, sub: 'Серия дней подряд открывает редкие скины, которые не купить за монеты.' },
    onFinish: () => {
      if (already) return '';
      res = finishDaily(S()); const badges = G.checkBadges(S()); store.save();
      return `<p class="notice">${icon('star')} Задание дня решено! Серия: <b>${res.streak}</b> ${plural(res.streak, 'день', 'дня', 'дней')}, +${res.coins} ${plural(res.coins, 'монета', 'монеты', 'монет')}.</p>
        ${res.unlocked.map(r => `<p class="notice rare-win">${bit('wow', 56, '', r.kind === 'color' ? { color: r.id, acc: 'none' } : { color: S().skin.color, acc: r.id })} Открыт редкий скин: <b>${esc(r.title)}</b>! Надень его в магазине.</p>`).join('')}
        ${badges.map(b => `<p class="notice">${icon('trophy')} Достижение: <b>${esc(b.title)}</b></p>`).join('')}
        ${res.next ? `<p class="small muted">До награды «${esc(res.next.title)}» ещё ${res.next.left} ${plural(res.next.left, 'день', 'дня', 'дней')}.</p>` : ''}`;
    },
    onExit: () => { location.hash = 'path'; }, onDone: () => { location.hash = 'path'; }
  });
}
function kidsMapPlus(view) {
  if (S().home !== 'kids') { S().home = 'kids'; store.save(); topStats(); }
  renderKidsMap(view);
  const allDone = Object.keys(S().kids || {}).length >= 12;
  $('.kids-hero', view)?.insertAdjacentHTML('afterend', `<div class="daily-row">${dailyCardHtml()}${roomCardHtml()}${ratingCardHtml()}</div>`);
  $('.k-nextpath', view)?.insertAdjacentHTML('beforebegin', finaleCard('maze', allDone) + gamesCard());
}

function gamesCard() {
  return `<a class="card games-side" href="#games"><div class="row gap"><span class="gm-emoji sm">🐍</span><div><b>Сделай свою игру</b>${audienceTags('games')}<div class="small muted">Змейка и звездопад по твоим правилам. Можно отправить другу.</div></div></div></a>`;
}

// ---------- молния ----------
function startBlitz(view) {
  cleanup = renderBlitz(view, { course: C(), onExit: () => { location.hash = 'path'; }, onAgain: () => route() });
}

// ---------- шпаргалка ----------
function renderCheats(view) {
  const s = S(), pool = coursePool(C());
  const opened = new Set(pathState(C(), s.done).filter(n => n.state !== 'locked').map(n => n.unit));
  view.innerHTML = `<section class="band">
    <h1>Шпаргалка</h1>
    <p class="lead">Все ${cardNoun(C())[1]} курса. Точки показывают, насколько прочно ты это помнишь. Закрытые разделы откроются по мере прохождения.</p>
    <input id="ch-q" type="search" placeholder="Поиск: join, индекс, дата…" aria-label="Поиск по шпаргалке">
    <div id="ch-list"></div></section>`;
  const draw = () => {
    const q = $('#ch-q', view).value.trim().toLowerCase();
    $('#ch-list', view).innerHTML = C().units.map((u, ui) => {
      const items = pool.filter(p => p.unit === ui && (!q || (p.a + ' ' + p.q + ' ' + (p.h || '')).toLowerCase().includes(q)));
      if (!items.length) return '';
      const open = opened.has(ui);
      return `<div class="cheat-unit ${open ? '' : 'locked'}" style="--uc:${UNIT_COLORS[ui % UNIT_COLORS.length]}"><h2>${ui + 1}. ${esc(u.title)} ${open ? '' : icon('lock')}</h2>
        <div class="cheat-grid">${items.map(p => {
          const st = G.strength(s.cards[p.uid]);
          return `<div class="cheat">${itemKind(p) === 'code' ? `<code>${esc(p.a)}</code>` : `<b class="cheat-term">${esc(p.a)}</b>`}<div>${esc(p.q)}</div><div class="small muted">${esc(p.h || '')}</div>
            <span class="dots" title="Прочность памяти ${st} из 4">${[1, 2, 3, 4].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</span></div>`;
        }).join('')}</div></div>`;
    }).join('') || '<p class="muted">Ничего не нашлось.</p>';
  };
  $('#ch-q', view).oninput = draw;
  draw();
}

// ---------- курсы ----------
// Соседние тропы того же мира — для боковой колонки
function siblings() {
  const w = WORLDS.find(x => x.items.includes(C().id)), list = w ? w.items : GROWNUP.items.includes(C().id) ? GROWNUP.items : [];
  return list.filter(id => typeof id === 'string' && id !== C().id && COURSES.some(c => c.id === id)).map(courseById);
}

function switchCourse(id) {
  S().course = courseById(id).id; S().home = 'course'; store.save();
  if (location.hash === '#path' || !location.hash) route(); else location.hash = 'path';
}

function renderCourses(view) {
  const s = S();
  const here = id => s.home !== 'kids' && id === C().id;
  const kidsStars = Object.values(s.kids || {}).reduce((a, b) => a + b, 0);
  const special = {
    kids: () => `<a class="course-card kids-card ${s.home === 'kids' ? 'on' : ''}" href="#kids"><div class="cc-ic">${bit('happy', 56)}</div><div>${audienceTags('kids')} <span class="lvl l0">Начни отсюда</span><h2>Бит в лабиринте</h2><p>Основы программирования без единой строчки кода: собери программу из блоков, чтобы Бит дошёл до зарядки. Шаги, циклы, условия и первый взгляд на Python.</p>${audienceNeed('kids')}
        <span class="small">12 уровней · звёзд ${kidsStars} из 36${s.home === 'kids' ? ' · сейчас здесь' : ''}</span></div></a>`,
    games: () => `<a class="course-card games-card" href="#games"><div class="cc-ic">🐍</div><div>${audienceTags('games')}<h2>Сделай свою игру</h2><p>Собери змейку или звездопад из правил «когда → сделай»: каждое правило — новая идея программирования. Потом меняй правила как хочешь и отправь игру другу.</p>${audienceNeed('games')}
        <span class="small">Правил собрано: ${Object.values(s.gameSteps || {}).reduce((a, b) => a + b, 0)} из ${Object.values(GAMES).reduce((a, g) => a + g.steps.length, 0)}</span></div></a>`,
    think: () => `<a class="course-card think-card" href="#think"><div class="cc-ic">${icon('bulb')}</div><div>${audienceTags('think')}<h2>Думай и решай</h2><p>Головоломки на сообразительность: закономерности, рыцари и лжецы, переливания, весы, переправа и игры против компьютера. Подсказки по шагам, а после каждой задачи — способ думать.</p>${audienceNeed('think')}
        <span class="small">${THINK_PUZZLES.length} головоломок · звёзд ${Object.values(s.think || {}).reduce((a, b) => a + b, 0)} из ${THINK_PUZZLES.length * 3}</span></div></a>`
  };
  const courseCard = id => {
    const c = courseById(id), chests = c.units.filter(u => s.done[u.id + '-chest']).length;
    return `<button class="course-card ${here(c.id) ? 'on' : ''}" data-course="${c.id}"><div class="cc-ic">${icon(c.icon || 'map')}</div><div>${audienceTags(c.id)}<h2>${esc(c.hero || c.title)}</h2><p>${esc(c.about)}</p>${audienceNeed(c.id)}
      <span class="small">${c.units.length} ${plural(c.units.length, 'раздел', 'раздела', 'разделов')} · пройдено ${chests}${here(c.id) ? ' · сейчас здесь' : ''}</span></div></button>`;
  };
  const item = it => typeof it === 'string' ? (special[it] ? special[it]() : courseCard(it)) : '';
  const allIds = [...WORLDS.flatMap(w => w.items.filter(i => typeof i === 'string')), ...GROWNUP.items];
  const picks = s.fit ? recommend(allIds, s.fit) : [];
  const ageT = s.fit ? AGE_GROUPS.find(g => g.id === s.fit.age)?.title : '', lvlT = s.fit ? FIT_LEVELS.find(l => l.v === s.fit.level)?.short : '';
  const fitHtml = s.fit
    ? `<section class="world fit-world"><h2 class="world-h">🎯 Подходит тебе</h2><p class="muted">${esc(ageT)} · опыт: ${esc(lvlT)}. <a href="#profile">Изменить</a></p><p><label class="fit-only"><input type="checkbox" id="fit-only" ${s.fitOnly ? 'checked' : ''}> Прятать неподходящие ниже</label></p>
        <div class="courses">${picks.slice(0, 6).map(item).join('')}</div>${picks.length > 6 ? `<p class="small muted">И ещё ${picks.length - 6} — они отмечены ниже значком 🎯.</p>` : ''}</section>`
    : `<a class="card fit-ask" href="#profile">🎯 <div><b>Подобрать тропы под тебя</b><div class="small muted">Укажи в профиле возраст и опыт программирования — подходящие курсы окажутся наверху.</div></div></a>`;
  const soonList = w => w.items.filter(it => typeof it !== 'string');
  const ready = w => w.items.filter(it => typeof it === 'string');
  view.innerHTML = `<section class="band">
    <h1>Миры и тропы</h1><p class="lead">Восемь миров, как в большой энциклопедии. В каждом — тропы: короткие курсы с уроками, битвами и песочницей. Выбирай любой мир. Опыт, стрик и достижения общие, а прогресс у каждой тропы свой.</p>
    <div class="search-box"><input id="c-search" type="search" placeholder="🔍 Поиск: тема, технология, слово — например, мазут или контейнеры" aria-label="Поиск троп" value="${esc(searchQ)}" autocomplete="off"></div>
    <section class="world search-world" id="search-res" hidden></section>
    ${fitHtml}
    <nav class="worlds" aria-label="Миры">${WORLDS.map(w => `<a class="world-tile" href="#courses" data-world="${w.id}" style="--wc:${w.color}"><span class="wt-emo">${w.emoji}</span><b>${esc(w.title)}</b><span class="small">${ready(w).length ? `${ready(w).length} ${plural(ready(w).length, 'тропа', 'тропы', 'троп')}` : 'скоро'}${ready(w).length && soonList(w).length ? ` · ещё ${soonList(w).length} скоро` : ''}</span></a>`).join('')}<a class="world-tile" href="#courses" data-world="grownup" style="--wc:#495057"><span class="wt-emo">🎓</span><b>Для взрослых</b><span class="small">${GROWNUP.items.length} ${plural(GROWNUP.items.length, 'тропа', 'тропы', 'троп')}</span></a></nav>
    ${WORLDS.map(w => `<section class="world" id="world-${w.id}" style="--wc:${w.color}">
      <h2 class="world-h"><span>${w.emoji}</span> ${esc(w.title)}</h2><p class="muted">${esc(w.about)}</p>
      ${ready(w).length ? `<div class="courses">${ready(w).map(item).join('')}</div>` : ''}
      ${soonList(w).length ? `<div class="soon-row">${soonList(w).map(x => `<div class="soon-chip" title="${esc(x.about)}">${icon('lock')} <b>${esc(x.soon)}</b><span>${esc(x.about)}</span></div>`).join('')}</div>` : ''}
    </section>`).join('')}
    <details class="world grownup" id="world-grownup"><summary><h2 class="world-h">🎓 ${esc(GROWNUP.title)}</h2><p class="muted">${esc(GROWNUP.about)}</p></summary>
      <div class="courses">${GROWNUP.items.map(courseCard).join('')}
      ${SOON.map(c => `<div class="course-card soon"><div class="cc-ic">${icon('lock')}</div><div><h2>${esc(c.title)}</h2><p>${esc(c.about)}</p><span class="small">Скоро</span></div></div>`).join('')}</div></details>
  </section>`;
  $$('[data-course]', view).forEach(b => b.onclick = () => switchCourse(b.dataset.course));
  // отметить подходящие и (по желанию) спрятать остальные — только ниже блока «Подходит тебе»
  if (s.fit) $$('.world:not(.fit-world) [data-course], .world:not(.fit-world) .course-card[href]', view).forEach(el => {
    const id = el.dataset.course || ({ '#kids': 'kids', '#games': 'games', '#think': 'think' })[el.getAttribute('href')];
    if (!id) return;
    if (fitScore(id, s.fit) !== null) el.classList.add('fit'); else if (s.fitOnly) el.hidden = true; else el.classList.add('unfit');
  });
  // поиск находит все тропы, в том числе спрятанные подбором
  const runSearch = () => {
    const box = $('#search-res', view), q = $('#c-search', view).value.trim();
    searchQ = q;
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    searchIdx ||= searchIndex(COURSES);
    const ids = searchCourses(searchIdx, q);
    box.hidden = false;
    box.innerHTML = ids.length ? `<h2 class="world-h">Нашлось: ${ids.length}</h2><div class="courses">${ids.map(item).join('')}</div>` : `<p class="notice">По запросу «${esc(q)}» ничего не нашлось. Попробуйте другое слово.</p>`;
    $$('[data-course]', box).forEach(b => b.onclick = () => switchCourse(b.dataset.course));
  };
  $('#c-search', view).addEventListener('input', runSearch);
  if (searchQ) runSearch();
  $('#fit-only', view)?.addEventListener('change', e => { s.fitOnly = e.target.checked; store.save(); route(); });
  $$('[data-world]', view).forEach(a => a.onclick = e => { e.preventDefault(); const t = $('#world-' + a.dataset.world, view); if (t?.tagName === 'DETAILS') t.open = true; t?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  // взрослые курсы открыты, если ученик уже на одном из них
  if ((GROWNUP.items.includes(C().id) && s.home !== 'kids') || ['a16', 'adult'].includes(s.fit?.age)) $('.grownup', view).open = true;
  if (['a16', 'adult'].includes(s.fit?.age)) $('nav.worlds', view).before($('.grownup', view));
}

// ---------- аккаунт ----------
async function renderAccount(box, startMode = 'login') {
  const cfg = await account.loadConfig();
  if (!box.isConnected) return;
  const u = account.user;
  if (!cfg.accounts) {
    box.innerHTML = `<b>${icon('user')} Аккаунт</b><div class="small muted">Вход и сохранение прогресса на сервере работают на сайте Лингвабита (например, на Render). В этой демо-версии прогресс хранится только в браузере.</div>`;
    return;
  }
  if (u && account.token) {
    box.innerHTML = `<div class="row gap between"><div><b>${icon('user')} ${esc(u.name || u.email)}</b><div class="small muted">${esc(u.email)}${u.via === 'lingva' ? ' · аккаунт Лингвы' : ''} · прогресс сохраняется на сервере и доступен с любого устройства</div></div>
      <button class="btn ghost small" id="acc-out">Выйти</button></div>`;
    $('#acc-out', box).onclick = async () => { await account.logout(); toast('Вы вышли. Прогресс остался и в браузере, и в аккаунте.'); renderAccount(box); };
    return;
  }
  let mode = startMode;
  const draw = (err = '') => {
    box.innerHTML = `<b>${icon('user')} Аккаунт</b>
      <div class="small muted">${cfg.lingva ? 'Есть аккаунт в Лингве? Входи с тем же e-mail и паролем. ' : ''}С аккаунтом прогресс, монеты и скины сохранятся на сервере и будут на любом устройстве. Прогресс из этого браузера перенесётся в аккаунт.</div>
      <div class="seg acc-tabs"><button class="${mode === 'login' ? 'on' : ''}" data-m="login">Войти</button><button class="${mode === 'register' ? 'on' : ''}" data-m="register">Регистрация</button></div>
      <form class="acc-form" id="acc-form">
        ${mode === 'register' ? '<label>Имя или ник <input name="name" maxlength="40" autocomplete="nickname"></label>' : ''}
        <label>E-mail <input name="email" type="email" required autocomplete="email" inputmode="email"></label>
        <label>Пароль <input name="password" type="password" required minlength="${mode === 'register' ? 6 : 1}" autocomplete="${mode === 'register' ? 'new-password' : 'current-password'}"></label>
        ${mode === 'register' && cfg.lingva ? '<div class="small muted">Аккаунт заведётся сразу и в Лингве, и в Лингвабите.</div>' : ''}
        ${err ? `<div class="acc-err">${esc(err)}</div>` : ''}
        <button class="btn" type="submit">${mode === 'login' ? 'Войти' : 'Зарегистрироваться'}</button>
      </form>`;
    $$('[data-m]', box).forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
    $('#acc-form', box).onsubmit = async e => {
      e.preventDefault();
      const form = Object.fromEntries(new FormData(e.target));
      const btn = $('button[type=submit]', box); btn.disabled = true; btn.textContent = cfg.lingva ? 'Спрашиваю Лингву…' : 'Секунду…';
      try { const user = await account.enter(mode, form); toast(`Привет, ${esc(user.name || user.email)}! Прогресс сохранён в аккаунте.`); setSkin(S().skin); shell(); route(); }
      catch (er) { draw(er.message); }
    };
  };
  draw();
}

// ---------- профиль ----------
function renderProfile(view) {
  const s = S(), lv = G.levelInfo(s.xp), rank = G.rankFor(lv.level), st = s.stats;
  const acc = st.answers ? Math.round((st.correct / st.answers) * 100) : 0;
  view.innerHTML = `<section class="band">
    <div class="prof-head">${bit('happy', 110)}<div>
      <label class="name-l">Имя <input id="pf-name" value="${esc(s.name)}" maxlength="40"></label>
      <div class="lead">Уровень ${lv.level} · ${esc(rank.title)} · ${s.xp} XP</div>
      <span class="bar"><i style="width:${lv.pct}%"></i></span></div></div>
    <div id="acc-box" class="card acc-box"><span class="small muted">Проверяю аккаунт…</span></div>
    <div class="card fit-box"><b>🎯 Подбор курсов</b><div class="small muted">Укажи возраст и опыт — в «Мирах» подходящие тропы будут наверху.</div>
      <div class="fit-row"><label>Возраст <select id="pf-age"><option value="">не указан</option>${AGE_GROUPS.map(g => `<option value="${g.id}" ${s.fit?.age === g.id ? 'selected' : ''}>${g.title}</option>`).join('')}</select></label>
      <label>Опыт программирования <select id="pf-lvl">${FIT_LEVELS.map(l => `<option value="${l.v}" ${(s.fit?.level ?? 0) === l.v ? 'selected' : ''}>${l.title}</option>`).join('')}</select></label></div>
      ${s.fit ? `<a class="btn small" href="#courses">Показать подходящие тропы</a>` : ''}</div>
    <div class="stats-grid">
      ${[['Уроков', st.lessons], ['Без ошибок', st.perfect], ['Глюков повержено', st.bosses], ['Рекорд «Молнии»', Math.max(0, ...Object.values(s.blitz || {}))], ...(st.queries ? [['SQL-заданий решено', st.queries]] : []), ['Точность', acc + '%'], ['Лучшее комбо', st.bestCombo], ['Рекорд стрика', s.bestStreak], ['Карточек в памяти', Object.keys(s.cards).length]]
        .map(([t, v]) => `<div class="stat"><b>${v}</b><span>${t}</span></div>`).join('')}
    </div>
    ${installCardHtml()}
    ${roomCardHtml()}
    ${ratingCardHtml()}
    <a class="card shop-link" href="#shop">${bit('happy', 56)}<div><b>${icon('coin')} ${s.coins || 0} монет · Магазин Бита</b><div class="small muted">Скины и аксессуары за монеты, заработанные учёбой.</div></div></a>
    <h2>Достижения</h2>
    <div class="badges">${G.BADGES.map(b => `<div class="badge ${s.badges[b.id] ? 'got' : ''}">${icon('trophy')}<b>${esc(b.title)}</b><span>${esc(b.about)}</span></div>`).join('')}</div>
    <h2>Звания</h2>
    <ol class="ranks">${G.RANKS.map((r, i) => `<li class="${i === rank.index ? 'cur' : i < rank.index ? 'past' : ''}"><b>${esc(r.title)}</b><span>с уровня ${r.from}</span></li>`).join('')}</ol>
    <h2>Настройки</h2>
    <div class="settings card">
      <div><b>Цель на день</b><div class="seg" id="pf-goal">${[[10, 'Лёгкая'], [20, 'Обычная'], [30, 'Серьёзная'], [50, 'Интенсив']].map(([g, t]) => `<button class="${s.goal === g ? 'on' : ''}" data-g="${g}">${t}<small>${g} XP</small></button>`).join('')}</div></div>
      <div class="row gap between"><b>Звуки</b><button class="btn ghost small" id="pf-mute">${icon(s.mute ? 'mute' : 'sound')} ${s.mute ? 'Выключены' : 'Включены'}</button></div>
      <div class="row gap between"><b>Начать заново</b><button class="btn ghost danger small" id="pf-reset">Сбросить прогресс</button></div>
    </div></section>`;
  renderAccount($('#acc-box', view));
  const saveFit = () => { const age = $('#pf-age', view).value; s.fit = age ? { age, level: Number($('#pf-lvl', view).value) } : null; store.save(); toast(age ? 'Подберу тропы под тебя' : 'Подбор выключен'); route(); };
  $('#pf-age', view).onchange = saveFit; $('#pf-lvl', view).onchange = saveFit;
  $('#pf-name', view).onchange = e => { s.name = e.target.value.trim() || 'Ученик'; store.save(); toast('Имя сохранено'); };
  $$('#pf-goal button', view).forEach(b => b.onclick = () => { s.goal = Number(b.dataset.g); store.save(); route(); });
  $('#pf-mute', view).onclick = () => { toggleMute(); route(); };
  $('#pf-reset', view).onclick = () => modal(`<h2>Сбросить весь прогресс?</h2><p>Опыт, стрик, пройденные уроки и достижения пропадут. Это нельзя отменить.</p>
    <div class="row gap"><button class="btn danger" id="pf-yes">Да, сбросить</button><button class="btn ghost" data-close>Отмена</button></div>`);
  document.addEventListener('click', function yes(e) {
    if (e.target.closest('#pf-yes')) { store.reset(); document.removeEventListener('click', yes); $('.modal-wrap')?.remove(); location.hash = 'path'; route(); }
  });
}

setSkin(S().skin);
shell();
window.addEventListener('hashchange', route);
watchUpdates();
initInstall(() => { if (location.hash === '#profile') route(); });
document.addEventListener('click', e => { if (e.target.closest('[data-tech]')) { document.querySelector('.modal-wrap [data-close]')?.click(); setTimeout(() => modal(techHtml(C()), { cls: 'wide' }), 30); } });
document.addEventListener('click', e => { if (e.target.closest('#do-install')) promptInstall().then(ok => { if (ok) toast('Лингвабит на главном экране!'); route(); }); });
// Если долго ничего не трогать, Бит на главной начинает скучать и покачиваться
let idleT = null;
const wake = () => { $$('.bit.bored').forEach(b => b.classList.remove('bored')); clearTimeout(idleT); idleT = setTimeout(() => $$('.hero-bit, .kids-hero .bit').forEach(b => b.classList.add('bored')), 25000); };
['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, wake, { passive: true }));
wake();
// Бит отзывается на касание: подпрыгивает и сыплет искрами
document.addEventListener('click', e => {
  const b = e.target.closest('.hero-bit, .bit-card .bit, .kids-hero .bit, .sb-head .bit, .shop-head .bit');
  if (!b) return;
  fx.hop(b); fx.burst({ x: e.clientX, y: e.clientY }, { n: 12, spread: 60, size: 7 }); sfx('tap');
});
route();
// Вошли раньше — подтянуть прогресс с сервера (если сервер доступен)
if (account.token) account.pull().then(() => { setSkin(S().skin); topStats(); }).catch(() => {});
