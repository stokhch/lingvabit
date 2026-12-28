// «Научи машину» для тропы ИИ: ученик ставит примеры двух видов на поле, а модель «ближайшие соседи»
// раскрашивает всё поле — так видно, как модель учится на примерах и где ошибается.
// Чистые функции без DOM.

// points: [{x, y, c}] — c это 0 или 1; k — сколько соседей спросить.
export function predict(points, x, y, k = 3) {
  if (!points.length) return null;
  const near = points.map(p => ({ c: p.c, d: (p.x - x) ** 2 + (p.y - y) ** 2 }))
    .sort((a, b) => a.d - b.d).slice(0, Math.min(k, points.length));
  const votes = near.reduce((v, p) => (v[p.c]++, v), [0, 0]);
  return votes[1] > votes[0] ? 1 : votes[0] > votes[1] ? 0 : near[0].c;
}

export function accuracy(train, test, k = 3) {
  if (!test.length) return null;
  return test.filter(p => predict(train, p.x, p.y, k) === p.c).length / test.length;
}

// Готовые наборы примеров: ось x — размер, ось y — цвет/сладость и т.п. Поле 0…1.
export const DATASETS = {
  fruit: { title: 'Яблоки и груши', x: 'круглый → вытянутый', y: 'зелёный → красный', names: ['Яблоко', 'Груша'],
    points: [[.2, .8, 0], [.25, .6, 0], [.15, .7, 0], [.3, .9, 0], [.35, .5, 0], [.7, .3, 1], [.8, .2, 1], [.75, .45, 1], [.65, .15, 1], [.85, .35, 1]] },
  pets: { title: 'Кошки и собаки', x: 'маленький → большой', y: 'тихий → громкий', names: ['Кошка', 'Собака'],
    points: [[.15, .2, 0], [.25, .3, 0], [.3, .15, 0], [.2, .4, 0], [.6, .7, 1], [.8, .8, 1], [.7, .55, 1], [.4, .75, 1], [.9, .6, 1], [.35, .35, 0]] }
};
