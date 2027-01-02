// Расчёты «Энерголаборатории» для ТЭС на газе и мазуте. Чистые функции без DOM.
// Цифры — для оценки порядка величин, а не для отчётности.

export const FUELS = {
  gas: { title: 'Природный газ', unit: 'тыс. м³', q: 33.5, co2max: 11.7, A: 0.37, B: 0.009, dew: 0 },      // q — МДж на м³
  oil: { title: 'Мазут М100', unit: 'т', q: 40.0, co2max: 15.6, A: 0.50, B: 0.007, dew: 140 }              // q — МДж на кг; dew — точка росы кислоты, °C
};
export const UT = 29.3; // МДж в 1 кг условного топлива

// Удельный расход условного топлива, г у.т. на кВт·ч: 3600 кДж / 29,3 кДж на г = 122,9 г при КПД 100%
export const specificFuel = eff => 3600 / UT / eff;

// Расход топлива блока: мощность P (МВт), КПД eff (0..1), часы работы hours.
// Возвращает условное топливо (т у.т.) и натуральное (тыс. м³ газа или т мазута).
export function fuelUse({ P, eff, hours, fuel = 'gas' }) {
  const heatGJ = P * hours * 3.6 / eff;            // ГДж тепла топлива
  const ut = heatGJ * 1000 / UT / 1000;            // т у.т.
  const f = FUELS[fuel];
  const natural = heatGJ / f.q;                    // газ: тыс. м³ (ГДж / МДж на м³), мазут: т (ГДж / МДж на кг)
  return { ut, natural, b: specificFuel(eff) };
}

// Коэффициент избытка воздуха по кислороду в сухих дымовых газах
export const airExcess = o2 => 21 / (21 - Math.min(20, Math.max(0, o2)));

// Потеря с уходящими газами q2, % (формула Зигерта): разница температур дыма и воздуха, кислород в дыме
export function fluegasLoss({ tFlue, tAir = 20, o2, fuel = 'gas' }) {
  const f = FUELS[fuel];
  const co2 = f.co2max * (1 - o2 / 21);
  return Math.max(0, (tFlue - tAir) * (f.A / co2 + f.B));
}

// Примерный КПД котла брутто: 100 − q2 − q3 − q5 (q3 — недожог, q5 — через стенки)
export const boilerEff = ({ q2, co = 0, q5 = 0.5 }) => Math.max(0, 100 - q2 - Math.min(3, co / 1000 * 3) - q5);

// Учебная энергетическая характеристика блока: мощность N (МВт) → удельный расход тепла (условные единицы)
export const TRAIN_CHART = [[120, 470], [160, 400], [200, 350], [240, 318], [280, 300]];

// Норматив по графику: интерполяция по прямой между соседними точками. out — нагрузка за пределами графика
export function interp(points, x) {
  const p = [...points].sort((a, b) => a[0] - b[0]);
  const out = x < p[0][0] || x > p[p.length - 1][0];
  let i = p.findIndex(q => q[0] >= x);
  if (i <= 0) i = i === 0 ? 1 : p.length - 1;
  const [x0, y0] = p[i - 1], [x1, y1] = p[i];
  return { value: y0 + (y1 - y0) * (x - x0) / (x1 - x0), out };
}
