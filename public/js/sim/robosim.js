// Учебный симулятор робота-пылесоса для тропы «Робототехника»: комната-сетка, датчик расстояния смотрит вперёд,
// робот каждый шаг выполняет цикл «почувствуй — реши — сделай» по правилу, которое собрал ученик.
// Чистые функции без DOM, чтобы их можно было проверить тестами.

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // вверх, вправо, вниз, влево
export const CELL_CM = 10;

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

// Комната w×h: стены по краю и несколько «мебелей» внутри. '#' — стена, '.' — пол.
export function newRoom(seed = 1, w = 12, h = 9) {
  const r = rng(seed);
  const g = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1) ? '#' : '.'));
  for (let k = 0; k < 4; k++) {
    const bw = 1 + Math.floor(r() * 2), bh = 1 + Math.floor(r() * 2);
    const x = 2 + Math.floor(r() * (w - 4 - bw)), y = 2 + Math.floor(r() * (h - 4 - bh));
    for (let yy = y; yy < y + bh; yy++) for (let xx = x; xx < x + bw; xx++) g[yy][xx] = '#';
  }
  g[1][1] = '.';
  return { grid: g.map(row => row.join('')), start: { x: 1, y: 1, d: 1 } };
}

// Датчик: сколько сантиметров свободно впереди.
export function distance(grid, x, y, d) {
  let n = 0;
  for (let cx = x + DIRS[d][0], cy = y + DIRS[d][1]; grid[cy]?.[cx] === '.'; cx += DIRS[d][0], cy += DIRS[d][1]) n++;
  return n * CELL_CM;
}

// rule = { near: 20, close: 'left'|'right'|'random'|'stop', far: 'forward'|'stop' }
export function run(room, rule, steps = 80, seed = 7) {
  const r = rng(seed), g = room.grid;
  let { x, y, d } = room.start, bumps = 0;
  const seen = new Set([x + ',' + y]), trace = [{ x, y, d, act: 'start', dist: distance(g, x, y, d) }];
  for (let i = 0; i < steps; i++) {
    const dist = distance(g, x, y, d);                        // почувствуй
    let act = dist < rule.near ? rule.close : rule.far;       // реши
    if (act === 'random') act = r() < 0.5 ? 'left' : 'right';
    if (act === 'stop') { trace.push({ x, y, d, act, dist }); break; }
    if (act === 'left') d = (d + 3) % 4;                      // сделай
    else if (act === 'right') d = (d + 1) % 4;
    else if (act === 'forward') {
      const nx = x + DIRS[d][0], ny = y + DIRS[d][1];
      if (g[ny][nx] === '.') { x = nx; y = ny; seen.add(x + ',' + y); } else { bumps++; act = 'bump'; }
    }
    trace.push({ x, y, d, act, dist });
  }
  const floor = g.join('').split('').filter(c => c === '.').length;
  return { trace, bumps, cleaned: seen.size, floor };
}

const CALL = { left: 'turnLeft();', right: 'turnRight();', forward: 'forward();', stop: 'stopAll();', random: 'if (random(2) == 0) turnLeft();\n    else turnRight();' };
export function toArduino(rule) {
  return [
    'void loop() {',
    '  int d = distance(); // почувствуй',
    `  if (d < ${rule.near}) { // реши`,
    `    ${CALL[rule.close]} // сделай`,
    '  } else {',
    `    ${CALL[rule.far]} // сделай`,
    '  }',
    '}'
  ].join('\n');
}
