// Экран обби: сверху трасса с платформами над лавой, снизу вопрос с четырьмя вариантами.
import { esc, icon, $, $$, confetti } from '../ui.js';
import { bit } from '../mascot.js';
import * as fx from '../fx.js';
import { coursePool, makeExercise, shuffle } from '../lesson.js';
import { blitzPool, questionHead } from './blitz.js';
import { store } from '../store.js';
import * as G from '../game.js';
import * as O from '../obby.js';
import { sfx, muteBtn } from '../sfx.js';

const STEP = 120; // расстояние между платформами, px

export function renderObby(root, { course, onExit, onAgain }) {
  const S = store.state;
  const pool = coursePool(course), items = blitzPool(course, S.done);
  const run = O.newRun();
  let bag = [], lock = false;
  const best = S.obby?.[course.id] || 0;

  const plat = (p, i) => `<div class="ob-plat ${p.kind === 'finish' ? 'goal' : p.kind}" style="left:${i * STEP}px;--y:${p.y}px">
      ${p.kind === 'flag' ? `<span class="ob-flag ${i === 0 ? 'got' : ''}" data-flag="${i}"></span>` : ''}
      ${p.kind === 'finish' ? '<span class="ob-goal">🏆</span>' : ''}<i></i></div>`;

  root.innerHTML = `<div class="player obby">
    <div class="pl-top">
      <button class="icon-btn" id="ob-exit" aria-label="Выйти">${icon('x')}</button>
      <div class="pl-bar"><i id="ob-bar" style="width:0%"></i></div>
      <div class="ob-falls" title="Падения">💥<b id="ob-falls">0</b></div>${muteBtn()}
    </div>
    <div class="ob-stage" id="ob-stage"><div class="ob-sky"><i></i><i></i><i></i></div>
      <div class="ob-world" id="ob-world">${O.LAYOUT.map(plat).join('')}
        <div class="ob-bit" id="ob-bit">${bit('calm', 54)}</div></div>
      <div class="ob-lava"><i></i></div></div>
    <div class="pl-body" id="ob-body"></div><div class="pl-foot" id="ob-foot"></div></div>`;
  const body = $('#ob-body', root), foot = $('#ob-foot', root), world = $('#ob-world', root), me = $('#ob-bit', root), stage = $('#ob-stage', root);
  $('#ob-exit', root).onclick = () => { cleanup(); onExit?.(); };

  const onKey = e => {
    if (!root.isConnected) return cleanup();
    if (/^[1-4]$/.test(e.key)) $$('.opt', body)[Number(e.key) - 1]?.click();
    else if (e.key === 'Enter') { const b = $('#ob-go', root); if (b) { e.preventDefault(); b.click(); } }
  };
  document.addEventListener('keydown', onKey);
  function cleanup() { document.removeEventListener('keydown', onKey); }

  const xy = i => ({ x: i * STEP + STEP / 2 - 27, y: O.LAYOUT[i].y });
  function place(i) {
    const { x, y } = xy(i);
    me.style.transform = `translate(${x}px, ${y}px)`;
    const w = stage.clientWidth || 360;
    world.style.transform = `translateX(${Math.min(0, w / 3 - x)}px)`;
    $('#ob-bar', root).style.width = `${(i / O.PLATFORMS) * 100}%`;
  }
  // Прыжок по дуге и падение в лаву — через Web Animations, с запасным вариантом без анимации
  function jump(from, to) {
    const a = xy(from), b = xy(to), top = Math.min(a.y, b.y) - 70;
    place(to);
    if (fx.reduced() || !me.animate) return Promise.resolve();
    return me.animate([
      { transform: `translate(${a.x}px, ${a.y}px) scale(1.1, .85)` },
      { transform: `translate(${(a.x + b.x) / 2}px, ${top}px) rotate(12deg)`, offset: .5 },
      { transform: `translate(${b.x}px, ${b.y}px) scale(1.15, .8)`, offset: .9 },
      { transform: `translate(${b.x}px, ${b.y}px)` }], { duration: 520, easing: 'ease-out' }).finished.catch(() => {});
  }
  async function fall(from, to) {
    const a = xy(from), mid = a.x + STEP * 0.55;
    if (!fx.reduced() && me.animate) {
      me.innerHTML = bit('oops', 54);
      await me.animate([
        { transform: `translate(${a.x}px, ${a.y}px)` },
        { transform: `translate(${mid}px, ${a.y - 50}px) rotate(20deg)`, offset: .35 },
        { transform: `translate(${mid + 10}px, 190px) rotate(160deg)`, opacity: 1, offset: .85 },
        { transform: `translate(${mid + 10}px, 200px) rotate(180deg)`, opacity: 0 }], { duration: 750, easing: 'ease-in' }).finished.catch(() => {});
      const lava = document.createElement('div'); lava.className = 'ob-splash'; lava.style.left = `${mid + 20}px`; world.append(lava); setTimeout(() => lava.remove(), 700);
    }
    place(to);
    me.innerHTML = bit('calm', 54);
    if (!fx.reduced() && me.animate) await me.animate([{ opacity: 0, transform: `translate(${xy(to).x}px, ${xy(to).y - 60}px) scale(.4)` }, { opacity: 1, transform: `translate(${xy(to).x}px, ${xy(to).y}px)` }], { duration: 380, easing: 'ease-out' }).finished.catch(() => {});
  }

  function intro() {
    body.innerHTML = `<div class="intro ob-intro">
      <h1>🧗 Обби: ${esc(course.hero || course.title)}</h1>
      <p class="intro-say">Доведи Бита до кубка: ${O.PLATFORMS} прыжков над лавой. Каждый верный ответ — прыжок.</p>
      <ul class="bz-rules"><li>Ошибка — Бит падает, но возвращается к последнему флажку 🚩</li><li>Флажки стоят на 4-й и 8-й платформе</li><li>Звёзды: 3 — не больше одного падения, 2 — до четырёх</li></ul>
      <p class="small muted">${best ? `Твой лучший результат здесь: ${'⭐'.repeat(best)}` : 'Рекорда на этой трассе пока нет.'} · клавиши 1–4</p></div>`;
    foot.className = 'pl-foot';
    foot.innerHTML = `<div class="pl-foot-in"><span></span><button class="btn big" id="ob-go">Поехали!</button></div>`;
    $('#ob-go', root).onclick = () => { foot.innerHTML = ''; ask(); };
  }

  function ask() {
    if (!bag.length) bag = shuffle(items);
    const it = bag.pop();
    const ex = makeExercise(Math.random() < 0.5 ? 'choose' : 'meaning', it, { pool }, Math.random);
    const right = ex.type === 'choose' ? it.a : it.q;
    body.innerHTML = `<div class="bz-q ob-q">${questionHead(ex, it)}
      <div class="opts">${ex.options.map((o, i) => `<button class="opt" data-v="${esc(o)}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div></div>`;
    lock = false;
    $$('.opt', body).forEach(b => b.onclick = async () => {
      if (lock) return; lock = true;
      const ok = b.dataset.v === right;
      G.practiced(S, it.uid, ok);
      const r = O.answer(run, ok);
      if (ok) {
        b.classList.add('right'); sfx('ok');
        await jump(r.from, r.to);
        if (r.flag) { const f = $(`[data-flag="${r.to}"]`, world); f?.classList.add('got'); fx.pop(me, 'Сохранено!'); sfx('done'); }
        if (r.finish) return finish();
      } else {
        b.classList.add('wrong'); $$('.opt', body).find(o => o.dataset.v === right)?.classList.add('right'); sfx('bad');
        $('#ob-falls', root).textContent = run.falls;
        await new Promise(r => setTimeout(r, 500));
        await fall(r.from, r.to); fx.shake(stage, 5);
      }
      ask();
    });
  }

  function finish() {
    cleanup();
    const stars = O.starsFor(run.falls), prev = S.obby?.[course.id] || 0;
    const rw = O.rewardObby(prev, stars);
    S.obby = S.obby || {}; S.obby[course.id] = Math.max(prev, stars);
    const st = S.stats; st.answers += run.answers; st.correct += run.correct; st.bestCombo = Math.max(st.bestCombo, run.bestCombo);
    G.addCoins(S, rw.coins); const gain = G.addXp(S, rw.xp);
    store.save(); sfx('done'); confetti();
    me.innerHTML = bit('happy', 54); fx.burst(me, { n: 30 });
    body.innerHTML = `<div class="finish">
      <h1>Кубок взят!</h1>
      <p class="ob-stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</p>
      <p class="lead">Падений: ${run.falls}. ${stars > prev && prev ? 'Новый рекорд звёзд!' : ''}</p>
      <div class="fin-stats"><div class="fs xp"><b>+${rw.xp}</b><span>опыта</span></div><div class="fs coin"><b>+${rw.coins}</b><span>монет</span></div>
        <div class="fs streak"><b>${run.bestCombo}</b><span>лучшая серия</span></div></div>
      ${gain.level ? `<p class="notice">${icon('star')} Новый уровень ${gain.level}</p>` : ''}
      <p class="small muted">Монеты можно потратить на мебель в <a href="#room">комнате Бита</a>.</p></div>`;
    foot.className = 'pl-foot';
    foot.innerHTML = `<div class="pl-foot-in"><button class="btn ghost" id="ob-out">К тропе</button><button class="btn big" id="ob-go">Ещё раз</button></div>`;
    $('#ob-out', root).onclick = () => onExit?.();
    $('#ob-go', root).onclick = () => onAgain?.();
  }

  requestAnimationFrame(() => place(0));
  intro();
  return cleanup;
}
