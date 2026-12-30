// Эффекты: искры, взрывы, тряска, вспышки, счётчики. Всё на Web Animations API (transform и opacity),
// чтобы плавно работало на телефоне и не мешало отвечать: элементы не ловят касания и сами удаляются.
// Если в системе включено «Уменьшить движение», эффекты не показываются.

export const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLORS = ['#ffc94a', '#3cc7a8', '#ff6a4d', '#4f86f7', '#ffffff'];
const MAX_PARTS = 90; // не больше частиц одновременно — бережём слабые телефоны
let alive = 0;

function layer() {
  let l = document.getElementById('fx-layer');
  if (!l) { l = document.createElement('div'); l.id = 'fx-layer'; document.body.append(l); }
  return l;
}
function centerOf(el) {
  if (!el) return { x: innerWidth / 2, y: innerHeight / 2 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
function part(cls, x, y, html = '') {
  const p = document.createElement('i');
  p.className = 'fx ' + cls; p.innerHTML = html;
  p.style.left = x + 'px'; p.style.top = y + 'px';
  layer().append(p); alive++;
  return p;
}
const done = p => () => { p.remove(); alive--; };

// Искры во все стороны из точки или из центра элемента
export function burst(at, { n = 16, colors = COLORS, spread = 90, size = 11, star = false } = {}) {
  if (reduced()) return;
  const { x, y } = at instanceof Element ? centerOf(at) : at;
  n = Math.min(n, MAX_PARTS - alive);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5, d = spread * (0.5 + Math.random() * 0.7);
    const s = size * (0.6 + Math.random() * 0.8);
    const p = part(star ? 'fx-star' : 'fx-spark', x, y);
    p.style.width = p.style.height = s + 'px';
    p.style.background = colors[i % colors.length];
    p.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 30}px)) scale(.2) rotate(${Math.random() * 360}deg)`, opacity: 0 }
    ], { duration: 600 + Math.random() * 300, easing: 'cubic-bezier(.15,.7,.3,1)' }).onfinish = done(p);
  }
}

// Расходящееся кольцо — «ударная волна»
export function ring(at, color = '#ffc94a', size = 160) {
  if (reduced()) return;
  const { x, y } = at instanceof Element ? centerOf(at) : at;
  const p = part('fx-ring', x, y);
  p.style.borderColor = color;
  p.animate([
    { transform: 'translate(-50%,-50%) scale(.1)', opacity: 1 },
    { transform: `translate(-50%,-50%) scale(${size / 20})`, opacity: 0 }
  ], { duration: 550, easing: 'ease-out' }).onfinish = done(p);
}

// Летящая надпись или значок от одного места к другому по дуге
export function fly(from, to, html, { duration = 750 } = {}) {
  if (reduced()) return;
  const a = from instanceof Element ? centerOf(from) : from, b = to instanceof Element ? centerOf(to) : to;
  const p = part('fx-fly', a.x, a.y, html);
  const mx = (a.x + b.x) / 2 + (b.x > a.x ? -40 : 40), my = Math.min(a.y, b.y) - 80;
  p.animate([
    { transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 },
    { transform: `translate(calc(-50% + ${mx - a.x}px), calc(-50% + ${my - a.y}px)) scale(1.2)`, opacity: 1, offset: 0.45 },
    { transform: `translate(calc(-50% + ${b.x - a.x}px), calc(-50% + ${b.y - a.y}px)) scale(.5)`, opacity: 0.2 }
  ], { duration, easing: 'ease-in-out' }).onfinish = done(p);
}

// Число урона, всплывающее над целью
export function pop(at, text, cls = '') {
  if (reduced()) return;
  const { x, y } = at instanceof Element ? centerOf(at) : at;
  const p = part('fx-pop ' + cls, x, y, text);
  p.animate([
    { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
    { transform: 'translate(-50%,-90%) scale(1.3)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%,-220%) scale(1)', opacity: 0 }
  ], { duration: 900, easing: 'ease-out' }).onfinish = done(p);
}

// Тряска элемента (или всего экрана)
export function shake(el, power = 6, duration = 380) {
  if (reduced() || !el?.animate) return;
  const k = [0, -1, 1, -0.8, 0.8, -0.4, 0.4, 0].map(v => ({ transform: `translate(${v * power}px, ${Math.abs(v) * power * 0.3}px)` }));
  el.animate(k, { duration, easing: 'linear' });
}

// Короткая вспышка цветом по краям экрана
export function flash(color = 'rgba(255,106,77,.35)') {
  if (reduced()) return;
  const p = part('fx-flash', 0, 0);
  p.style.boxShadow = `inset 0 0 90px 30px ${color}`;
  p.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 450 }).onfinish = done(p);
}

// Прыжок или «нет-нет» для Бита и других персонажей
export function hop(el) {
  if (reduced() || !el?.animate) return;
  el.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-14px) scale(1.06,.94)', offset: 0.35 }, { transform: 'translateY(0) scale(.96,1.04)', offset: 0.7 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
}
export function nope(el) {
  if (reduced() || !el?.animate) return;
  el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'none' }], { duration: 450 });
}

// Выпад: глюк бросается на игрока и возвращается
export function lunge(el, dx = -46) {
  if (reduced() || !el?.animate) return;
  el.animate([{ transform: 'none' }, { transform: `translateX(${-dx * 0.2}px) scale(.95)`, offset: 0.2 }, { transform: `translateX(${dx}px) scale(1.25) rotate(-8deg)`, offset: 0.45 }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' });
}

// Большой взрыв: победа над боссом
export function explode(el, color = '#d6457a') {
  if (reduced()) return;
  const c = el instanceof Element ? centerOf(el) : el;
  ring(c, '#ffffff', 220); setTimeout(() => ring(c, color, 300), 90);
  burst(c, { n: 30, colors: [color, '#ffc94a', '#ff6a4d', '#ffffff'], spread: 170, size: 11 });
  setTimeout(() => burst(c, { n: 18, colors: ['#ffc94a', '#ffffff'], spread: 110, size: 7, star: true }), 140);
  shake(document.body.querySelector('.player') || document.body, 9, 500);
}

// Числа на экране итогов плавно «набегают»
export function countUp(root) {
  if (reduced()) return;
  root.querySelectorAll('[data-count]').forEach(el => {
    const to = Number(el.dataset.count), pre = el.dataset.pre || '', t0 = performance.now(), dur = 700;
    if (!to) return;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
      el.textContent = pre + v;
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    };
    el.textContent = pre + '0';
    requestAnimationFrame(step);
  });
}

// ---------- эффекты битвы с глюком ----------
// Луч-выстрел от одного элемента к другому: светящаяся полоса вытягивается и гаснет
export function beam(from, to, { color = '#7ef0d4', width = 8, duration = 320 } = {}) {
  if (reduced()) return;
  const a = from instanceof Element ? centerOf(from) : from, b = to instanceof Element ? centerOf(to) : to;
  const len = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  const p = part('fx-beam', a.x, a.y);
  p.style.width = len + 'px'; p.style.height = width + 'px';
  p.style.background = `linear-gradient(90deg, transparent, ${color} 30%, #fff 70%, ${color})`;
  p.style.boxShadow = `0 0 14px 4px ${color}`;
  p.style.transform = `translateY(-50%) rotate(${ang}deg) scaleX(0)`;
  p.animate([
    { transform: `translateY(-50%) rotate(${ang}deg) scaleX(0)`, opacity: 1 },
    { transform: `translateY(-50%) rotate(${ang}deg) scaleX(1)`, opacity: 1, offset: 0.45 },
    { transform: `translateY(-50%) rotate(${ang}deg) scaleX(1) scaleY(.2)`, opacity: 0 }
  ], { duration, easing: 'ease-out' }).onfinish = done(p);
}

// Рассыпание на пиксели: квадратики разлетаются и падают
export function pixels(at, colors = ['#d6457a', '#16302c', '#ffffff'], { n = 36, spread = 140 } = {}) {
  if (reduced()) return;
  const { x, y } = at instanceof Element ? centerOf(at) : at;
  n = Math.min(n, MAX_PARTS - alive);
  for (let i = 0; i < n; i++) {
    const s = 5 + Math.random() * 9, dx = (Math.random() - 0.5) * spread * 2, dy = -Math.random() * spread;
    const p = part('fx-pixel', x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 50);
    p.style.width = p.style.height = s + 'px';
    p.style.background = colors[i % colors.length];
    p.animate([
      { transform: 'translate(-50%,-50%)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.6}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 180}deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 220}px)) rotate(${Math.random() * 360}deg)`, opacity: 0 }
    ], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.5,1)' }).onfinish = done(p);
  }
}

// Огромная надпись посередине экрана, которая «впечатывается»: «ПОБЕДА!», «КРИТ!»
export function slam(text, cls = '') {
  if (reduced()) return;
  const p = part('fx-slam ' + cls, innerWidth / 2, innerHeight * 0.38, text);
  p.animate([
    { transform: 'translate(-50%,-50%) scale(3) rotate(-12deg)', opacity: 0 },
    { transform: 'translate(-50%,-50%) scale(.92) rotate(-6deg)', opacity: 1, offset: 0.18 },
    { transform: 'translate(-50%,-50%) scale(1) rotate(-6deg)', opacity: 1, offset: 0.75 },
    { transform: 'translate(-50%,-60%) scale(1.1) rotate(-6deg)', opacity: 0 }
  ], { duration: 1300, easing: 'ease-out' }).onfinish = done(p);
}

// Сбой картинки: экран на мгновение «рвётся» цветными полосами, как испорченное видео
export function glitchScreen(el, ms = 450) {
  if (reduced() || !el) return;
  el.classList.remove('glitching'); void el.offsetWidth; el.classList.add('glitching');
  setTimeout(() => el.classList.remove('glitching'), ms);
}
