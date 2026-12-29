// «Сделай свою игру»: движок двух игр, правила которых собирает ученик.
// Игра = шаблон (змейка или звездопад) + правила «когда случилось X → сделай Y» + настройки.
// Чистые функции без DOM: newGame создаёт состояние, input обрабатывает стрелку, tick делает один шаг игрового цикла
// и возвращает список событий (для звуков и эффектов). Их проверяют тесты.

// Правила каждого шаблона: событие → варианты действия. Первый вариант в need шага — «правильный».
export const RULES = {
  snake: [
    { id: 'tick', when: 'каждый такт', opts: { move: 'ползти вперёд на 1 клетку', none: 'стоять на месте' } },
    { id: 'key', when: 'нажата стрелка', opts: { turn: 'повернуть в сторону стрелки', none: 'ничего не делать' } },
    { id: 'food', when: 'нужно новое яблоко', opts: { random: 'положить в случайную клетку', fixed: 'положить всегда в одну и ту же клетку' } },
    { id: 'eat', when: 'змейка съела яблоко', opts: { grow: 'очки + 1 и длина + 1', score: 'только очки + 1', none: 'ничего' } },
    { id: 'wall', when: 'змейка у стены', opts: { lose: 'проигрыш', wrap: 'выползти с другой стороны' } },
    { id: 'self', when: 'змейка врезалась в себя', opts: { lose: 'проигрыш', none: 'проползти насквозь' } },
    { id: 'goal', when: 'очки = цель', opts: { win: 'победа', none: 'играть дальше' } }
  ],
  catch: [
    { id: 'tick', when: 'каждый такт', opts: { fall: 'звёзды опускаются на 1 клетку', none: 'звёзды висят на месте' } },
    { id: 'key', when: 'нажата стрелка', opts: { move: 'Бит шагает в сторону стрелки', none: 'ничего не делать' } },
    { id: 'catch', when: 'Бит поймал звезду', opts: { score: 'очки + 1', none: 'ничего', lose: 'проигрыш' } },
    { id: 'miss', when: 'звезда упала на землю', opts: { life: 'жизни − 1', none: 'ничего' } },
    { id: 'zero', when: 'жизни = 0', opts: { lose: 'проигрыш', none: 'играть дальше' } },
    { id: 'five', when: 'очки делятся на 5', opts: { faster: 'скорость + 1', none: 'всё как было' } },
    { id: 'glitch', when: 'Бит поймал Глюка', opts: { life: 'жизни − 1', lose: 'сразу проигрыш', score: 'очки + 1' } },
    { id: 'goal', when: 'очки = цель', opts: { win: 'победа', none: 'играть дальше' } }
  ]
};

export const THEMES = {
  grass: { title: 'Лужайка', bg: '#dff3d8', grid: '#cfe9c6', food: 'apple' },
  space: { title: 'Космос', bg: '#1b1f3b', grid: '#262b52', food: 'star' },
  candy: { title: 'Конфеты', bg: '#ffe4f1', grid: '#ffd3e8', food: 'candy' },
  night: { title: 'Ночь', bg: '#0f2a2a', grid: '#163838', food: 'gem' }
};
export const COLORS = ['#1fa37a', '#3b82f6', '#e0742b', '#d6336c', '#8b5cf6', '#f2b705'];
export const SIZES = { snake: [10, 12, 15], catch: [5, 7, 9] };
export const SPEEDS = [1, 2, 3, 4, 5];

export const DEFAULT_SET = {
  snake: { speed: 2, size: 12, theme: 'grass', color: 0, goal: 10, lives: 3 },
  catch: { speed: 2, size: 7, theme: 'space', color: 0, goal: 15, lives: 3 }
};
export const CATCH_ROWS = 11;

// Пауза между тактами в миллисекундах: чем выше скорость, тем короче
export function interval(tpl, speed, faster = 0) {
  const base = tpl === 'snake' ? [0, 260, 210, 170, 135, 105][speed] : [0, 420, 350, 290, 240, 200][speed];
  return Math.max(70, Math.round((base || 210) * 0.88 ** faster));
}

// Генератор случайных чисел с зерном: одна и та же игра в тестах повторяется точно
export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const has = (opts, rules, id) => rules[id] && opts.find(r => r.id === id)?.opts[rules[id]] ? rules[id] : null;
export const ruleOf = (tpl, rules, id) => has(RULES[tpl], rules || {}, id);

// ---------- змейка ----------
function placeFood(g, rules) {
  const mode = ruleOf('snake', rules, 'food');
  if (!mode) { g.food = null; return; }
  const busy = new Set(g.snake.map(([x, y]) => x + ',' + y));
  const fixed = [g.w - 3, Math.floor(g.h / 2)];
  if (mode === 'fixed' && !busy.has(fixed.join(','))) { g.food = fixed; return; }
  const free = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (!busy.has(x + ',' + y)) free.push([x, y]);
  g.food = free.length ? free[Math.floor(g.rand() * free.length)] : null;
}

function newSnake(set, rules, seed) {
  const w = SIZES.snake.includes(set.size) ? set.size : 12, h = w, y = Math.floor(h / 2);
  const g = { tpl: 'snake', w, h, snake: [[3, y], [2, y], [1, y]], dir: [1, 0], next: [1, 0], food: null, score: 0, lives: 1, over: null, stats: { ticks: 0, moves: 0, turns: 0, eaten: 0, wall: 0, selfhit: 0 }, rand: rng(seed) };
  placeFood(g, rules);
  return g;
}

function snakeInput(g, rules, dir) {
  if (g.over || ruleOf('snake', rules, 'key') !== 'turn') return false;
  const [dx, dy] = dir, [cx, cy] = g.dir;
  if (dx === -cx && dy === -cy && g.snake.length > 1) return false; // назад в себя нельзя
  if (dx === g.next[0] && dy === g.next[1]) return false;
  g.next = [dx, dy]; g.stats.turns++;
  return true;
}

function snakeTick(g, rules, set) {
  const ev = [];
  if (g.over) return ev;
  g.stats.ticks++;
  if (ruleOf('snake', rules, 'tick') !== 'move') return ev;
  g.dir = g.next;
  const [hx, hy] = g.snake[0];
  let nx = hx + g.dir[0], ny = hy + g.dir[1];
  if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) {
    const wall = ruleOf('snake', rules, 'wall');
    g.stats.wall++;
    if (wall === 'lose') { g.over = 'lose'; ev.push('wall', 'lose'); return ev; }
    if (wall === 'wrap') { nx = (nx + g.w) % g.w; ny = (ny + g.h) % g.h; ev.push('wrap'); }
    else { ev.push('stuck'); return ev; } // правила нет — змейка упирается и ждёт
  }
  const eats = g.food && nx === g.food[0] && ny === g.food[1];
  const eat = eats ? ruleOf('snake', rules, 'eat') : null;
  const grows = eat === 'grow';
  const body = grows ? g.snake : g.snake.slice(0, -1);
  if (body.some(([x, y]) => x === nx && y === ny)) {
    g.stats.selfhit++;
    if (ruleOf('snake', rules, 'self') === 'lose') { g.over = 'lose'; ev.push('selfhit', 'lose'); return ev; }
    ev.push('through');
  }
  g.snake.unshift([nx, ny]);
  if (!grows) g.snake.pop();
  g.stats.moves++;
  if (eats && eat) {
    g.score++; g.stats.eaten++; ev.push('eat');
    placeFood(g, rules);
  }
  if (eats && !eat) ev.push('pass');
  if (ruleOf('snake', rules, 'goal') === 'win' && g.score >= set.goal) { g.over = 'win'; ev.push('win'); }
  return ev;
}

// ---------- звездопад ----------
function newCatch(set, rules, seed) {
  const w = SIZES.catch.includes(set.size) ? set.size : 7;
  return { tpl: 'catch', w, h: CATCH_ROWS, x: Math.floor(w / 2), items: [], score: 0, lives: Math.min(5, Math.max(1, set.lives || 3)), faster: 0, over: null, gap: 0, stats: { ticks: 0, moves: 0, caught: 0, miss: 0, glitch: 0, faster: 0 }, rand: rng(seed) };
}

function catchInput(g, rules, dir) {
  if (g.over || ruleOf('catch', rules, 'key') !== 'move' || !dir[0]) return false;
  const x = Math.min(g.w - 1, Math.max(0, g.x + dir[0]));
  if (x === g.x) return false;
  g.x = x; g.stats.moves++;
  return true;
}

function catchTick(g, rules, set) {
  const ev = [];
  if (g.over) return ev;
  g.stats.ticks++;
  // новая звезда (или Глюк, если для него есть правило) раз в несколько тактов
  if (g.gap <= 0) {
    const glitch = ruleOf('catch', rules, 'glitch') && g.rand() < 0.28;
    g.items.push({ x: Math.floor(g.rand() * g.w), y: 0, t: glitch ? 'glitch' : 'star' });
    g.gap = 2 + Math.floor(g.rand() * 2);
  } else g.gap--;
  if (ruleOf('catch', rules, 'tick') !== 'fall') return ev;
  const keep = [];
  for (const it of g.items) {
    it.y++;
    if (it.y === g.h - 1 && it.x === g.x) { // поймал
      if (it.t === 'star') {
        g.stats.caught++;
        const r = ruleOf('catch', rules, 'catch');
        if (r === 'score') { g.score++; ev.push('catch'); if (g.score % 5 === 0 && ruleOf('catch', rules, 'five') === 'faster') { g.faster++; g.stats.faster++; ev.push('faster'); } }
        else if (r === 'lose') { g.over = 'lose'; ev.push('lose'); return ev; }
        else ev.push('touch');
      } else {
        g.stats.glitch++;
        const r = ruleOf('catch', rules, 'glitch');
        if (r === 'lose') { g.over = 'lose'; ev.push('glitch', 'lose'); return ev; }
        if (r === 'life') { g.lives--; ev.push('glitch'); }
        if (r === 'score') { g.score++; ev.push('catch'); }
      }
      continue;
    }
    if (it.y >= g.h) { // упало на землю
      if (it.t === 'star') { g.stats.miss++; if (ruleOf('catch', rules, 'miss') === 'life') { g.lives--; ev.push('miss'); } }
      continue;
    }
    keep.push(it);
  }
  g.items = keep;
  if (g.lives <= 0) {
    g.lives = 0;
    if (ruleOf('catch', rules, 'zero') === 'lose') { g.over = 'lose'; ev.push('lose'); return ev; }
  }
  if (ruleOf('catch', rules, 'goal') === 'win' && g.score >= set.goal) { g.over = 'win'; ev.push('win'); }
  return ev;
}

// ---------- общее ----------
export function newGame(tpl, set, rules, seed = 1) { return tpl === 'snake' ? newSnake(set, rules, seed) : newCatch(set, rules, seed); }
export function input(g, rules, dir) { return g.tpl === 'snake' ? snakeInput(g, rules, dir) : catchInput(g, rules, dir); }
export function tick(g, rules, set) { return g.tpl === 'snake' ? snakeTick(g, rules, set) : catchTick(g, rules, set); }

// Проверка игры из ссылки друга: только известные шаблоны, правила, настройки
const intIn = (v, list, d) => list.includes(v) ? v : d;
export function cleanGame(d) {
  if (!d || typeof d !== 'object' || !RULES[d.tpl]) return null;
  const tpl = d.tpl, rules = {}, def = DEFAULT_SET[tpl], s = d.set && typeof d.set === 'object' ? d.set : {};
  for (const r of RULES[tpl]) if (typeof d.rules?.[r.id] === 'string' && Object.hasOwn(r.opts, d.rules[r.id])) rules[r.id] = d.rules[r.id];
  const set = {
    speed: intIn(s.speed, SPEEDS, def.speed),
    size: intIn(s.size, SIZES[tpl], def.size),
    theme: typeof s.theme === 'string' && Object.hasOwn(THEMES, s.theme) ? s.theme : def.theme,
    color: Number.isInteger(s.color) && s.color >= 0 && s.color < COLORS.length ? s.color : 0,
    goal: Number.isInteger(s.goal) && s.goal >= 3 && s.goal <= 99 ? s.goal : def.goal,
    lives: Number.isInteger(s.lives) && s.lives >= 1 && s.lives <= 5 ? s.lives : def.lives
  };
  return { tpl, rules, set };
}
