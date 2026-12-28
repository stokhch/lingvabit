// Детская тропа «Бит в лабиринте»: движок без DOM (его проверяют тесты).
// Лабиринт — строки клеток: '#' стена, '.' пол, 'S' старт, 'G' зарядка (цель), '*' бит (собрать по пути).
// Программа — дерево блоков:
//   { t: 'fwd' } | { t: 'left' } | { t: 'right' }
//   { t: 'repeat', n: 3, body: [...] }        — повтори n раз
//   { t: 'until', body: [...] }               — пока не дошёл до зарядки
//   { t: 'if', c: 'ahead'|'left'|'right', body: [...], else: [...] } — если есть путь …, иначе …
export const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // вверх, вправо, вниз, влево
export const MAX_STEPS = 400;

export function parseLevel(level) {
  const rows = level.grid;
  let start = null, goal = null;
  const bits = [];
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === 'S') start = { r, c };
    if (ch === 'G') goal = { r, c };
    if (ch === '*') bits.push(`${r},${c}`);
  }));
  return { rows, h: rows.length, w: Math.max(...rows.map(r => r.length)), start, goal, bits, dir: level.dir ?? 1 };
}

export const isOpen = (m, r, c) => r >= 0 && c >= 0 && r < m.h && c < m.w && (m.rows[r][c] || '#') !== '#';

// Сколько блоков в программе (вложенные считаются)
export const countBlocks = prog => prog.reduce((n, b) => n + 1 + (b.body ? countBlocks(b.body) : 0) + (b.else ? countBlocks(b.else) : 0), 0);

// Выполнить программу. Возвращает ход за ходом (для анимации) и итог:
// result: 'win' | 'wall' (врезался) | 'short' (программа кончилась раньше) | 'loop' (слишком много шагов)
export function run(level, prog) {
  const m = parseLevel(level);
  const st = { r: m.start.r, c: m.start.c, d: m.dir, got: new Set() };
  const trace = [];
  let steps = 0;
  const snap = (id, ev) => trace.push({ r: st.r, c: st.c, d: st.d, id, ev, got: st.got.size });
  const at = () => st.r === m.goal.r && st.c === m.goal.c;
  const free = side => { const d = (st.d + (side === 'left' ? 3 : side === 'right' ? 1 : 0)) % 4; return isOpen(m, st.r + DIRS[d][0], st.c + DIRS[d][1]); };
  class Stop { constructor(result) { this.result = result; } }
  const tick = () => { if (++steps > MAX_STEPS) throw new Stop('loop'); };
  function exec(list) {
    for (const b of list) {
      tick();
      if (b.t === 'fwd') {
        const nr = st.r + DIRS[st.d][0], nc = st.c + DIRS[st.d][1];
        if (!isOpen(m, nr, nc)) { snap(b.id, 'wall'); throw new Stop('wall'); }
        st.r = nr; st.c = nc;
        const k = `${nr},${nc}`;
        const ev = m.bits.includes(k) && !st.got.has(k) ? 'bit' : null;
        if (ev) st.got.add(k);
        snap(b.id, ev);
        if (at()) throw new Stop('win');
      } else if (b.t === 'left' || b.t === 'right') {
        st.d = (st.d + (b.t === 'left' ? 3 : 1)) % 4; snap(b.id, null);
      } else if (b.t === 'repeat') {
        for (let i = 0; i < b.n; i++) exec(b.body);
      } else if (b.t === 'until') {
        while (!at()) { tick(); exec(b.body); }
      } else if (b.t === 'if') {
        snap(b.id, 'check');
        exec(free(b.c) ? b.body : (b.else || []));
      }
    }
  }
  let result = 'short';
  try { exec(prog); if (at()) result = 'win'; } catch (e) { if (e instanceof Stop) result = e.result; else throw e; }
  return { result, trace, bits: st.got.size, totalBits: m.bits.length, blocks: countBlocks(prog), steps };
}

// Звёзды: дошёл — 1, уложился в «норму» блоков — ещё 1, собрал все биты — ещё 1
export function stars(level, out) {
  if (out.result !== 'win') return 0;
  return 1 + (out.blocks <= level.par ? 1 : 0) + (out.bits >= out.totalBits ? 1 : 0);
}

// Тот же алгоритм на Python — чтобы видеть, как блоки превращаются в настоящий код
const COND = { ahead: 'path_ahead()', left: 'path_left()', right: 'path_right()' };
export function toPython(prog, ind = '') {
  if (!prog.length) return ind + 'pass';
  return prog.map(b => {
    if (b.t === 'fwd') return ind + 'forward()';
    if (b.t === 'left') return ind + 'turn_left()';
    if (b.t === 'right') return ind + 'turn_right()';
    if (b.t === 'repeat') { const v = 'ijkmn'[ind.length / 4] || 'n'; return `${ind}for ${v} in range(${b.n}):\n${toPython(b.body, ind + '    ')}`; }
    if (b.t === 'until') return `${ind}while not at_charger():\n${toPython(b.body, ind + '    ')}`;
    if (b.t === 'if') return `${ind}if ${COND[b.c]}:\n${toPython(b.body, ind + '    ')}` + (b.else?.length ? `\n${ind}else:\n${toPython(b.else, ind + '    ')}` : '');
    return '';
  }).join('\n');
}

// Короткая запись для уровней и тестов: 'F F R [3: F L] {U: F} (?ahead: F | L)'
export function parse(src) {
  const toks = src.match(/\[\d+:|\{U:|\(\?(?:ahead|left|right):|[\]})|]|[FLR]/g) || [];
  let i = 0;
  function list(end) {
    const out = [];
    while (i < toks.length) {
      const t = toks[i++];
      if (t === end || t === '|') { if (t === '|') i--; return out; }
      if (t === 'F') out.push({ t: 'fwd' });
      else if (t === 'L') out.push({ t: 'left' });
      else if (t === 'R') out.push({ t: 'right' });
      else if (t[0] === '[') out.push({ t: 'repeat', n: Number(t.slice(1, -1)), body: list(']') });
      else if (t[0] === '{') out.push({ t: 'until', body: list('}') });
      else if (t[0] === '(') {
        const b = { t: 'if', c: t.slice(2, -1), body: list(')'), else: [] };
        if (toks[i] === '|') { i++; b.else = list(')'); }
        out.push(b);
      }
    }
    return out;
  }
  return list(null);
}

// Случайный лабиринт для песочницы (обход в глубину): всегда есть путь от старта до зарядки.
export function randomMaze(seed = Date.now(), size = 9) {
  let s = seed >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const n = size % 2 ? size : size + 1;
  const g = Array.from({ length: n }, () => Array(n).fill('#'));
  const stack = [[0, 0]]; g[0][0] = '.';
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const next = [[0, 2], [2, 0], [0, -2], [-2, 0]].map(([dr, dc]) => [r + dr, c + dc, r + dr / 2, c + dc / 2])
      .filter(([nr, nc]) => nr >= 0 && nc >= 0 && nr < n && nc < n && g[nr][nc] === '#');
    if (!next.length) { stack.pop(); continue; }
    const [nr, nc, wr, wc] = next[Math.floor(rnd() * next.length)];
    g[wr][wc] = '.'; g[nr][nc] = '.'; stack.push([nr, nc]);
  }
  // немного лишних проходов, чтобы было несколько дорог
  for (let k = 0; k < n; k++) { const r = 1 + Math.floor(rnd() * (n - 2)), c = 1 + Math.floor(rnd() * (n - 2)); if (g[r][c] === '#' && (r % 2) !== (c % 2)) g[r][c] = '.'; }
  const floor = []; g.forEach((row, r) => row.forEach((ch, c) => { if (ch === '.' && (r + c) > 2 && !(r === n - 1 && c === n - 1)) floor.push([r, c]); }));
  for (let k = 0; k < 4 && floor.length; k++) { const [r, c] = floor.splice(Math.floor(rnd() * floor.length), 1)[0]; g[r][c] = '*'; }
  g[0][0] = 'S'; g[n - 1][n - 1] = 'G';
  return g.map(row => row.join(''));
}
