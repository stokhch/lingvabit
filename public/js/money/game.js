// Игра «Накопи на мечту»: каждую неделю карманные деньги, события с выбором и решение, сколько отложить.
// Копилка хранит деньги как есть, вклад раз в 4 недели добавляет 1% (примерно 12–13% в год — для наглядности).
// Чистые функции без DOM: состояние — простой объект, случайность — по зерну, чтобы тесты были повторяемыми.

export const ALLOWANCE = 500;
export const MAX_WEEKS = 40;
export const DREAMS = [
  { id: 'lego', name: 'Большой конструктор', price: 6000, emoji: '🧱' },
  { id: 'bike', name: 'Велосипед', price: 12000, emoji: '🚲' },
  { id: 'headphones', name: 'Беспроводные наушники', price: 4000, emoji: '🎧' },
  { id: 'tablet', name: 'Планшет для рисования', price: 15000, emoji: '🎨' }
];

// kind: want — хочется (радость за деньги), need — обязательная трата, earn — можно заработать, gift — подарок
export const EVENTS = [
  { id: 'cinema', kind: 'want', t: 'Друзья зовут в кино.', opts: [{ t: 'Пойти (400 ₽)', cost: 400, mood: 2 }, { t: 'Предложить погулять в парке', cost: 0, mood: 1 }] },
  { id: 'game', kind: 'want', t: 'Новая игра со скидкой!', opts: [{ t: 'Купить (300 ₽)', cost: 300, mood: 2 }, { t: 'Подождать сутки и подумать', cost: 0, mood: 0 }] },
  { id: 'snack', kind: 'want', t: 'После школы очень хочется чипсов и газировки.', opts: [{ t: 'Купить (150 ₽)', cost: 150, mood: 1 }, { t: 'Взять яблоко из дома', cost: 0, mood: 0 }] },
  { id: 'skin', kind: 'want', t: 'В игре продают крутой скин.', opts: [{ t: 'Купить (250 ₽)', cost: 250, mood: 1 }, { t: 'Обойдусь', cost: 0, mood: -1 }] },
  { id: 'cat', kind: 'earn', t: 'Соседка уезжает и просит неделю кормить её кота.', opts: [{ t: 'Согласиться (+300 ₽)', cost: -300, mood: 1 }, { t: 'Отказаться', cost: 0, mood: 0 }] },
  { id: 'sale', kind: 'earn', t: 'Можно продать старые игрушки на ярмарке.', opts: [{ t: 'Продать (+400 ₽)', cost: -400, mood: 0 }, { t: 'Оставить себе', cost: 0, mood: 0 }] },
  { id: 'help', kind: 'earn', t: 'Дедушка просит помочь на даче в выходные.', opts: [{ t: 'Помочь (+250 ₽ и пирожки)', cost: -250, mood: 1 }, { t: 'Остаться дома', cost: 0, mood: 0 }] },
  { id: 'gift', kind: 'gift', t: 'Бабушка подарила деньги на день рождения!', opts: [{ t: 'Ура! (+1000 ₽)', cost: -1000, mood: 2 }] },
  { id: 'found', kind: 'gift', t: 'В кармане старой куртки нашлись 100 ₽.', opts: [{ t: 'Приятно! (+100 ₽)', cost: -100, mood: 1 }] },
  { id: 'broken', kind: 'need', t: 'Сломались наушники для уроков. Нужен ремонт.', opts: [{ t: 'Починить (300 ₽)', cost: 300, mood: 0 }] },
  { id: 'trip', kind: 'need', t: 'Класс едет на экскурсию, нужно сдать деньги.', opts: [{ t: 'Сдать (350 ₽)', cost: 350, mood: 1 }] },
  { id: 'scam', kind: 'want', t: 'В чате пишут: «Вложи 500 ₽ — через неделю получишь 5000!»', opts: [{ t: 'Вложить', cost: 500, mood: -2, scam: true }, { t: 'Это пирамида! Не вкладывать', cost: 0, mood: 1 }] },
  { id: 'calm', kind: 'gift', t: 'Спокойная неделя: никаких неожиданностей.', opts: [{ t: 'Отлично', cost: 0, mood: 0 }] }
];

// Простой повторяемый генератор случайных чисел (mulberry32)
function rand(state) {
  let t = (state.seed = (state.seed + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const dream = id => DREAMS.find(d => d.id === id) || DREAMS[0];
export const savedTotal = g => Math.round(g.piggy + g.deposit);

export function newGame(dreamId = 'lego', mode = 'piggy', seed = 1) {
  const g = { dream: dream(dreamId).id, mode: mode === 'deposit' ? 'deposit' : 'piggy', seed: seed >>> 0 || 1, week: 1, wallet: ALLOWANCE, piggy: 0, deposit: 0, interest: 0, mood: 5, ev: null, chose: false, log: [], history: [0], over: null, scams: 0 };
  g.ev = pickEvent(g);
  return g;
}

function pickEvent(g) {
  const pool = EVENTS.filter(e => !(e.id === 'gift' && g.log.some(l => l.ev === 'gift')) && !(e.id === 'scam' && g.week < 5));
  return pool[Math.floor(rand(g) * pool.length)].id;
}
export const currentEvent = g => EVENTS.find(e => e.id === g.ev);

// Можно ли выбрать вариант: на трату нужно хватить денег (обязательные траты берутся и из накоплений)
export function canChoose(g, i) {
  const e = currentEvent(g), o = e?.opts[i];
  if (!o || g.chose || g.over) return false;
  if (o.cost <= 0) return true;
  return e.kind === 'need' ? g.wallet + savedTotal(g) >= o.cost : g.wallet >= o.cost;
}

export function choose(g, i) {
  if (!canChoose(g, i)) return { ok: false };
  const e = currentEvent(g), o = e.opts[i];
  let cost = o.cost;
  if (cost > 0) {
    const fromWallet = Math.min(g.wallet, cost); g.wallet -= fromWallet; cost -= fromWallet;
    // не хватило в кошельке — обязательная трата из копилки, потом из вклада
    const fromPiggy = Math.min(g.piggy, cost); g.piggy -= fromPiggy; cost -= fromPiggy;
    g.deposit = Math.max(0, g.deposit - cost);
  } else g.wallet -= cost;
  g.mood = Math.max(0, Math.min(10, g.mood + o.mood));
  if (o.scam) g.scams++;
  g.chose = true;
  g.log.push({ week: g.week, ev: e.id, opt: i, cost: o.cost });
  return { ok: true, scam: !!o.scam };
}

// Конец недели: share — какую часть кошелька отложить (0, 0.5 или 1). Потом проценты, новая неделя и карманные деньги.
export function endWeek(g, share = 0.5) {
  if (g.over) return g;
  if (!g.chose) { const e = currentEvent(g); const i = e.opts.findIndex((_, k) => canChoose(g, k)); if (i >= 0) choose(g, i); }
  const put = Math.floor(g.wallet * Math.max(0, Math.min(1, share)));
  g.wallet -= put;
  if (g.mode === 'deposit') g.deposit += put; else g.piggy += put;
  if (g.mode === 'deposit' && g.week % 4 === 0) { const add = Math.round(g.deposit * 0.01); g.deposit += add; g.interest += add; }
  g.history.push(savedTotal(g));
  if (savedTotal(g) >= dream(g.dream).price) { g.over = 'win'; return g; }
  if (g.week >= MAX_WEEKS) { g.over = 'time'; return g; }
  g.week++;
  g.wallet += ALLOWANCE;
  g.chose = false;
  g.ev = pickEvent(g);
  return g;
}

// Прогноз: сколько ещё недель при откладывании amount в неделю
export const weeksLeft = (g, perWeek) => perWeek > 0 ? Math.max(0, Math.ceil((dream(g.dream).price - savedTotal(g)) / perWeek)) : Infinity;

export function verdict(g) {
  if (g.over === 'win') return g.mood >= 4 ? 'Мечта куплена, и на радости тоже хватило. Идеальный баланс!' : 'Мечта куплена! Но радостей было маловато: в следующий раз оставь немного на приятное.';
  return 'Время вышло. Попробуй откладывать больше и реже тратить на желаемое.';
}
