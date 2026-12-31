// «Молния» — мини-игра на скорость: 60 секунд, команды открытых разделов, четыре варианта ответа.
// Верно — очко (в серии больше) и +2 секунды, ошибка — минус 3 секунды. Рекорд свой у каждой тропы.
import { esc, icon, $, $$, plural, confetti } from '../ui.js';
import { bit } from '../mascot.js';
import * as fx from '../fx.js';
import { coursePool, makeExercise, pathState, shuffle, itemKind, cardNoun } from '../lesson.js';
import { store } from '../store.js';
import * as G from '../game.js';
import { sfx, muteBtn } from '../sfx.js';

export const BLITZ_SECONDS = 60;

// Заголовок вопроса: его используют «Молния» и обби
export function questionHead(ex, it) {
  const kind = itemKind(it);
  return `${ex.type === 'choose' ? `<h2>${esc(it.q)}</h2>` : kind === 'code' ? `<pre class="code-big">${esc(it.a)}</pre><div class="small muted">Что делает эта команда?</div>` : `<h2>${kind === 'phrase' ? `Зачем писать ИИ такую фразу: «${esc(it.a)}»` : `Что такое «${esc(it.a)}»?`}</h2>`}`;
}

// Команды разделов, которые ученик уже открыл (минимум — первый раздел)
export function blitzPool(course, done = {}) {
  const open = new Set(pathState(course, done).filter(n => n.state !== 'locked').map(n => n.unit));
  const pool = coursePool(course);
  const mine = pool.filter(p => open.has(p.unit));
  return mine.length >= 4 ? mine : pool.filter(p => p.unit <= 1);
}

export function renderBlitz(root, { course, onExit, onAgain }) {
  const S = store.state;
  const pool = coursePool(course), items = blitzPool(course, S.done);
  const best = S.blitz?.[course.id] || 0;
  let timeLeft = BLITZ_SECONDS * 1000, last = 0, timer = null, raf = null, lock = false;
  const res = { score: 0, answers: 0, correct: 0, combo: 0, bestCombo: 0 };
  let bag = [];

  root.innerHTML = `<div class="player blitz">
    <div class="pl-top">
      <button class="icon-btn" id="bz-exit" aria-label="Выйти">${icon('x')}</button>
      <div class="pl-bar bz-time"><i id="bz-bar" style="width:100%"></i></div>
      <div class="bz-score">${icon('bolt')}<b id="bz-score">0</b></div>${muteBtn()}
    </div>
    <div class="pl-body" id="bz-body"></div><div class="pl-foot" id="bz-foot"></div></div>`;
  const body = $('#bz-body', root), foot = $('#bz-foot', root);
  $('#bz-exit', root).onclick = () => { stop(); onExit?.(); };

  const onKey = e => {
    if (!root.isConnected) return document.removeEventListener('keydown', onKey);
    if (/^[1-4]$/.test(e.key)) $$('.opt', body)[Number(e.key) - 1]?.click();
    else if (e.key === 'Enter') { const b = $('#bz-go', root); if (b) { e.preventDefault(); b.click(); } }
  };
  document.addEventListener('keydown', onKey);

  function stop() { clearInterval(timer); cancelAnimationFrame(raf); timer = null; document.removeEventListener('keydown', onKey); }

  function intro() {
    body.innerHTML = `<div class="intro">${bit('wow', 130)}
      <div class="unit-n">${esc(course.hero || course.title)}</div>
      <h1>${icon('bolt')} Молния</h1>
      <p class="intro-say">${BLITZ_SECONDS} секунд и ${items.length} ${plural(items.length, ...cardNoun(course))} из открытых разделов. Отвечай как можно быстрее!</p>
      <ul class="bz-rules"><li>Верно — очко и +2 секунды</li><li>Серия 5 подряд — по 2 очка, 10 подряд — по 3</li><li>Ошибка — минус 3 секунды</li></ul>
      <p class="small muted">${best ? `Твой рекорд здесь: <b>${best}</b>` : 'Рекорда пока нет — самое время поставить.'} · клавиши 1–4</p></div>`;
    foot.className = 'pl-foot';
    foot.innerHTML = `<div class="pl-foot-in"><span></span><button class="btn big" id="bz-go">Старт!</button></div>`;
    $('#bz-go', root).onclick = start;
    $('#bz-go', root).focus({ preventScroll: true });
  }

  function start() {
    foot.innerHTML = '';
    last = performance.now();
    timer = setInterval(tick, 100);
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    loop();
    ask();
  }
  function tick() {
    const now = performance.now();
    timeLeft -= now - last; last = now;
    if (timeLeft <= 0) { timeLeft = 0; end(); }
  }
  function draw() {
    const bar = $('#bz-bar', root);
    if (!bar) return;
    bar.style.width = `${Math.min(100, (timeLeft / (BLITZ_SECONDS * 1000)) * 100)}%`;
    bar.parentElement.classList.toggle('low', timeLeft < 10000);
  }

  function ask() {
    if (!bag.length) bag = shuffle(items);
    const it = bag.pop();
    const ex = makeExercise(Math.random() < 0.5 ? 'choose' : 'meaning', it, { pool }, Math.random);
    const right = ex.type === 'choose' ? it.a : it.q, kind = itemKind(it);
    const tier = G.comboTier(res.combo);
    body.innerHTML = `<div class="bz-q">
      <div class="bz-combo ${tier ? 't' + tier.mult : ''}">${tier ? `${icon('flame')} ${res.combo} подряд${tier.mult > 1 ? ` · ×${tier.mult}` : ''}` : '&nbsp;'}</div>
      ${questionHead(ex, it)}
      <div class="opts">${ex.options.map((o, i) => `<button class="opt ${ex.type === 'choose' && kind === 'code' ? 'mono' : ''}" data-v="${esc(o)}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div></div>`;
    lock = false;
    $$('.opt', body).forEach(b => b.onclick = () => {
      if (lock || !timer) return;
      lock = true;
      const ok = b.dataset.v === right;
      res.answers++;
      if (ok) {
        res.correct++; res.combo++; res.bestCombo = Math.max(res.bestCombo, res.combo);
        const pts = res.combo >= 10 ? 3 : res.combo >= 5 ? 2 : 1;
        res.score += pts; timeLeft += 2000;
        b.classList.add('right'); sfx('ok'); pop(`+${pts}`); fx.burst(b, { n: 8 + pts * 4, spread: 60 + pts * 15 });
      } else {
        res.combo = 0; timeLeft -= 3000;
        b.classList.add('wrong'); $$('.opt', body).find(o => o.dataset.v === right)?.classList.add('right'); sfx('bad'); pop('−3 с', 'bad'); fx.shake(b, 6); fx.flash();
      }
      G.practiced(S, it.uid, ok);
      $('#bz-score', root).textContent = res.score;
      setTimeout(() => { if (timer) ask(); }, ok ? 250 : 900);
    });
  }
  function pop(text, cls = '') {
    const f = document.createElement('div');
    f.className = 'float-xp ' + cls; f.textContent = text;
    $('.pl-top', root).append(f);
    setTimeout(() => f.remove(), 900);
  }

  function end() {
    stop();
    const out = G.finishBlitz(S, course.id, res);
    store.save();
    sfx('done');
    if (out.record) confetti();
    const acc = res.answers ? Math.round((res.correct / res.answers) * 100) : 0;
    body.innerHTML = `<div class="finish">${bit(out.record ? 'wow' : 'happy', 140)}
      <h1>${out.record ? 'Новый рекорд!' : 'Время вышло!'}</h1>
      <p class="lead">${res.score} ${plural(res.score, 'очко', 'очка', 'очков')}${out.prev && !out.record ? ` · рекорд ${out.prev}` : out.prev ? ` · прошлый рекорд ${out.prev}` : ''}</p>
      <div class="fin-stats"><div class="fs xp"><b>+${out.xp}</b><span>опыта</span></div><div class="fs coin"><b>+${out.coins}</b><span>${plural(out.coins, 'монета', 'монеты', 'монет')}</span></div>
        <div class="fs acc"><b>${acc}%</b><span>точность</span></div>
        <div class="fs streak"><b>${res.bestCombo}</b><span>лучшая серия</span></div></div>
      ${out.level ? `<p class="notice">${icon('star')} Новый уровень ${out.level}</p>` : ''}
      ${out.badges.map(b => `<p class="notice">${icon('trophy')} Достижение: <b>${esc(b.title)}</b></p>`).join('')}</div>`;
    foot.className = 'pl-foot';
    foot.innerHTML = `<div class="pl-foot-in"><button class="btn ghost" id="bz-out">К тропе</button><button class="btn big" id="bz-go">Ещё раз</button></div>`;
    $('#bz-out', root).onclick = () => onExit?.();
    $('#bz-go', root).onclick = () => onAgain?.();
    document.addEventListener('keydown', onKey);
  }

  intro();
  return stop;
}
