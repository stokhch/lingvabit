// Обби — полоса препятствий: Бит прыгает по платформам, каждый верный ответ — прыжок вперёд.
// Ошибка — Бит падает, но возвращается к последнему флажку, а не в начало.
// Здесь только правила и награды (без DOM), чтобы их можно было проверить тестами.

export const PLATFORMS = 12;          // сколько прыжков до финиша
export const CHECKPOINTS = [0, 4, 8]; // платформы с флажком-сохранением
export const lastCheckpoint = pos => Math.max(...CHECKPOINTS.filter(c => c <= pos));

// Вид платформ: высота и тип. Одинаковый для всех, чтобы трасса была знакомой и честной.
export const LAYOUT = Array.from({ length: PLATFORMS + 1 }, (_, i) => ({
  y: i === 0 || i === PLATFORMS ? 0 : [18, -10, 30, 6, -16, 24, 0, 34, -6, 14, 28][(i - 1) % 11],
  kind: CHECKPOINTS.includes(i) ? 'flag' : i === PLATFORMS ? 'finish' : i % 3 === 2 ? 'move' : i % 5 === 1 ? 'ice' : 'stone'
}));
LAYOUT[PLATFORMS].kind = 'finish';

export function newRun() { return { pos: 0, falls: 0, answers: 0, correct: 0, combo: 0, bestCombo: 0 }; }

// Ответ ученика: возвращает, что произошло, чтобы нарисовать прыжок или падение
export function answer(run, ok) {
  run.answers++;
  if (ok) {
    run.correct++; run.combo++; run.bestCombo = Math.max(run.bestCombo, run.combo);
    const from = run.pos; run.pos = Math.min(PLATFORMS, run.pos + 1);
    return { jump: true, from, to: run.pos, flag: CHECKPOINTS.includes(run.pos) && run.pos > 0, finish: run.pos === PLATFORMS };
  }
  run.combo = 0; run.falls++;
  const from = run.pos; run.pos = lastCheckpoint(run.pos);
  return { jump: false, from, to: run.pos };
}

export const starsFor = falls => falls <= 1 ? 3 : falls <= 4 ? 2 : 1;

// Награда: опыт и монеты за финиш, бонус только за новые звёзды на этой тропе
export function rewardObby(prevStars, stars) {
  const fresh = Math.max(0, stars - (prevStars || 0));
  return { xp: 12 + stars * 3 + fresh * 5, coins: 4 + stars * 2 + fresh * 3 };
}
