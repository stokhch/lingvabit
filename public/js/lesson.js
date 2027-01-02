// Движок уроков: из «слов» курса (items) и особых заданий (tasks) собирает последовательность упражнений.
// Чистые функции без DOM — их проверяют тесты. Случайность — через переданный rng.
//
// Тропа раздела: уроки по LESSON_SIZE новых команд, затем «Проверка раздела» и сундук.
// Типы упражнений:
//   learn   — знакомство с новой командой (карточка)
//   choose  — задание → выбрать команду из 4
//   meaning — команда → выбрать, что она делает
//   build   — собрать команду из плиток (как предложение из слов)
//   type    — написать команду самому (как диктант)
//   match   — соединить пары «команда — смысл»
//   query, output, bug, order, choice — особые задания раздела (см. data/postgres.js)

export const LESSON_SIZE = 4;

// ---------- случайность ----------
export function seeded(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export const shuffle = (arr, rng = Math.random) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const pick = (arr, n, rng) => shuffle(arr, rng).slice(0, n);

// ---------- тропа ----------
export const itemId = (unit, i) => `${unit.id}:${i}`;
export const FAST_LESSON = 10; // в быстрых курсах весь раздел — один урок
export const lessonCount = unit => Math.ceil(unit.items.length / (unit.fast ? FAST_LESSON : LESSON_SIZE));

// Все узлы тропы по порядку: уроки, проверка, сундук
export function pathNodes(course) {
  const nodes = [];
  course.units.forEach((u, ui) => {
    const n = lessonCount(u);
    for (let k = 0; k < n; k++) nodes.push({ kind: 'lesson', id: `${u.id}-${k + 1}`, unit: ui, k });
    nodes.push({ kind: 'boss', id: `${u.id}-boss`, unit: ui });
    nodes.push({ kind: 'chest', id: `${u.id}-chest`, unit: ui });
  });
  return nodes;
}

// Состояние узлов: done / current / locked. done — { [nodeId]: время }, сундуки тоже в done.
export function pathState(course, done = {}) {
  let current = null;
  return pathNodes(course).map(node => {
    const isDone = !!done[node.id];
    let state = isDone ? 'done' : 'locked';
    if (!isDone && !current) { state = 'current'; current = node.id; }
    return { ...node, state };
  });
}

export function findNode(course, id) { return pathNodes(course).find(n => n.id === id) || null; }

// ---------- нормализация ответов ----------
// Регистр ключевых слов (если ci), пробелы, точка с запятой в конце не важны. Текст в кавычках — важен.
export function normalize(s, ci = true) {
  let str = String(s ?? '').trim().replace(/[\s;]+$/, '');
  if (!ci) str = str.replace(/'/g, '"'); // в командах терминала 'текст' и "текст" — одно и то же
  const parts = str.split(/('(?:[^']|'')*')/);
  return parts.map((p, i) => {
    if (i % 2) return p;
    let t = p.replace(/[“”«»]/g, '"').replace(/\s+/g, ' ');
    t = t.replace(/\s*([,;()=<>+*\/|:\-@\[\]{}])\s*/g, "$1");
    return ci ? t.toLowerCase().replace(/ё/g, 'е') : t;
  }).join('').trim();
}
export function isCorrect(answer, item, ci = true) {
  const a = normalize(answer, ci);
  return [item.a, ...(item.alt || [])].some(v => normalize(v, ci) === a);
}

// Плитки для сборки: слова, а строки в кавычках — целиком
export const tokenize = s => String(s).replace(/;\s*$/, '').match(/'(?:[^']|'')*'|"[^"]*"|\S+/g) || [];

// ---------- упражнения ----------
function choices(correct, pool, rng, n = 3) {
  const others = [...new Set(pool.filter(x => x !== correct))];
  return shuffle([correct, ...pick(others, n, rng)], rng);
}

const QUESTION = /(…|\.\.\.|\?)\s*$|^(Что|Кто|Где|Как|Куда|Сколько|Чем|Каким|Какой|Какая|Какие|Когда|На что|На чём|Почему|Зачем|Откуда|С чего|С чем|В скольких|Из чего|О чём|За что|К чему|От чего|Во что|Через сколько)(?=\s)/;
export const isDefinition = q => !QUESTION.test(String(q));

export function makeExercise(type, item, ctx, rng) {
  const { pool } = ctx; // pool — все items курса с полем uid
  if (type === 'meaning' && (itemKind(item) === 'answer' || !isDefinition(item.q))) type = 'choose';
  const sameUnit = pool.filter(p => p.unit === item.unit && p.uid !== item.uid);
  const near = sameUnit.length >= 3 ? sameUnit : pool.filter(p => p.uid !== item.uid);
  switch (type) {
    case 'learn': return { type, item };
    case 'choose': { // неверные варианты того же вида: к команде — команды, к слову — слова
      const kin = near.filter(p => (itemKind(p) === 'code') === (itemKind(item) === 'code'));
      return { type, item, options: choices(item.a, (kin.length >= 3 ? kin : near).map(p => p.a), rng) };
    }
    case 'meaning': {
      let defs = near.filter(p => isDefinition(p.q));
      if (defs.length < 3) defs = pool.filter(p => p.uid !== item.uid && isDefinition(p.q));
      if (defs.length < 3) return makeExercise('choose', item, ctx, rng);
      return { type, item, options: choices(item.q, defs.map(p => p.q), rng) };
    }
    case 'type': return { type, item };
    case 'build': {
      const tokens = tokenize(item.a);
      const extra = pick([...new Set(near.flatMap(p => tokenize(p.a)))].filter(t => !tokens.includes(t)), 2, rng);
      return { type, item, tiles: shuffle([...tokens, ...extra], rng), size: tokens.length };
    }
    default: throw new Error('unknown exercise ' + type);
  }
}

export function makeMatch(items, rng) {
  const four = items.slice(0, 4);
  return { type: 'match', items: four, left: shuffle(four.map(i => i.uid), rng), right: shuffle(four.map(i => i.uid), rng) };
}

// Вид карточки: code — команда или строчка кода, term — понятие («робот», «нейросеть»),
// phrase — готовая фраза (запрос к ИИ), answer — просто ответ на вопрос («врача»).
// Можно указать явно (item.kind), иначе: всё, что начинается не с русской буквы, — код;
// всё русское — понятие; готовая фраза (запрос к ИИ) помечается в данных явно: kind: 'phrase'.
export function itemKind(it) {
  if (it.kind) return it.kind;
  if (!/^[а-яё]/i.test(it.a)) return 'code';
  return 'term';
}
// Как называть карточки курса: команды, слова или и то и другое
export function cardNoun(course) {
  const kinds = new Set(course.units.flatMap(u => u.items.map(itemKind)));
  if (kinds.size === 1 && kinds.has('code')) return ['команда', 'команды', 'команд'];
  if (!kinds.has('code')) return ['слово', 'слова', 'слов'];
  return ['карточка', 'карточки', 'карточек'];
}

// Особое задание раздела → упражнение (варианты ответа перемешаны)
export function taskExercise(task, unitIndex, rng) {
  const ex = { ...task, special: true, unit: unitIndex };
  if (task.type === 'choice' || task.type === 'output') ex.options = shuffle([task.a, ...task.no], rng);
  if (task.type === 'order') ex.tiles = shuffle(task.parts.map((p, i) => ({ i, p })), rng);
  return ex;
}

// Подходит ли команда для сборки из плиток или для ввода
const canBuild = it => tokenize(it.a).length >= 3;
// Трудный вид карточки. Формулы со значками, которых нет на клавиатуре телефона, и длинные фразы не печатают, а собирают или выбирают
const hardType = it => {
  if (itemKind(it) === 'answer') return 'choose';
  if (/[≈−·₀₁√²³]/.test(it.a)) return canBuild(it) ? 'build' : 'choose';
  if (itemKind(it) !== 'code' && it.a.split(' ').length >= 4) return 'choose';
  return canBuild(it) && it.a.length > 34 ? 'build' : 'type';
};

// Все items курса в одном списке
export function coursePool(course) {
  return course.units.flatMap((u, ui) => u.items.map((it, i) => ({ ...it, uid: itemId(u, i), unit: ui })));
}

// Урок k раздела ui
export function buildLesson(course, ui, k, rng = Math.random) {
  const pool = coursePool(course), ctx = { pool };
  const unit = course.units[ui];
  const items = pool.filter(p => p.unit === ui);
  const size = unit.fast ? FAST_LESSON : LESSON_SIZE;
  const fresh = items.slice(k * size, (k + 1) * size);
  const earlier = k > 0 ? items.slice(0, k * size) : pool.filter(p => p.unit === ui - 1);
  const review = unit.fast ? [] : pick(earlier, 2, rng); // опытным повторение предыдущего раздела не нужно
  const steps = [];
  // быстрый курс: карточка-знакомство без отдельного лёгкого вопроса после каждой
  for (const it of fresh) steps.push(makeExercise('learn', it, ctx, rng), ...(unit.fast ? [] : [makeExercise('choose', it, ctx, rng)]));
  const practice = [];
  // в быстром курсе практика — только на половину карточек (вторая половина придёт в проверке раздела)
  fresh.forEach((it, i) => { if (!unit.fast || i % 2 === 0) practice.push(makeExercise(i % 2 ? hardType(it) : (canBuild(it) ? 'build' : 'meaning'), it, ctx, rng)); });
  if (fresh.length >= 3) practice.push(makeMatch(shuffle(fresh, rng), rng));
  else fresh.forEach(it => practice.push(makeExercise('meaning', it, ctx, rng)));
  for (const it of review) practice.push(makeExercise(canBuild(it) ? 'build' : 'choose', it, ctx, rng));
  // особые задания раздела — во второй половине уроков, когда карточки раздела уже показаны
  const n = lessonCount(unit), from = Math.floor(n / 2);
  unit.tasks.forEach((t, j) => { if (from + (j % (n - from)) === k) practice.push(taskExercise(t, ui, rng)); });
  steps.push(...shuffle(practice, rng));
  return steps;
}

// Проверка раздела: каждая команда — в трудном виде, плюс все особые задания
export function buildBoss(course, ui, rng = Math.random) {
  const pool = coursePool(course), ctx = { pool };
  const items = pool.filter(p => p.unit === ui);
  const steps = items.map((it, i) => makeExercise(i % 3 === 2 ? 'meaning' : hardType(it), it, ctx, rng));
  steps.push(...course.units[ui].tasks.map(t => taskExercise(t, ui, rng)));
  return shuffle(steps, rng);
}

// Повторение по интервалам: прочные карточки — в трудном виде, свежие — с вариантами
export function buildReview(course, uids, cards = {}, rng = Math.random) {
  const pool = coursePool(course), ctx = { pool };
  return shuffle(uids.map(uid => pool.find(p => p.uid === uid)).filter(Boolean).map(it => {
    const reps = cards[it.uid]?.reps || 0;
    const type = reps >= 2 ? hardType(it) : reps === 1 ? (canBuild(it) ? 'build' : 'meaning') : 'choose';
    return makeExercise(type, it, ctx, rng);
  }), rng);
}

// Какие items тренирует упражнение (для интервальных повторений)
export const exerciseItems = ex => ex.type === 'match' ? ex.items : ex.item ? [ex.item] : [];
