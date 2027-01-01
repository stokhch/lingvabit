// Расчёты «Энерголаборатории»: треугольник мощностей, ток, компенсация реактивной мощности и LCOE.
// Чистые функции без DOM.

// P в кВт, U в кВ (линейное), phases 1 или 3. Возвращает S (кВ·А), Q (квар), I (А)
export function powerTriangle({ P, cos, U, phases = 3 }) {
  const c = Math.min(1, Math.max(0.05, cos));
  const S = P / c, Q = Math.sqrt(Math.max(0, S * S - P * P));
  const I = phases === 3 ? S / (Math.sqrt(3) * U) : S / U;
  return { S, Q, I };
}

// Мощность конденсаторов, чтобы поднять cos φ с c1 до c2: Qc = P · (tg φ1 − tg φ2)
export function compensation(P, c1, c2) {
  const tg = c => Math.sqrt(1 - c * c) / c;
  return Math.max(0, P * (tg(c1) - tg(c2)));
}

// LCOE в рублях за кВт·ч.
// capex — ₽ за кВт установленной мощности, opex — % от capex в год, fuel — ₽ за МВт·ч, cuf — КИУМ (0..1),
// years — срок службы, rate — ставка дисконтирования в %.
export function lcoe({ capex, opex, fuel, cuf, years, rate }) {
  const r = rate / 100;
  // на 1 кВт мощности: выработка кВт·ч в год
  const energy = 8760 * cuf;
  let costs = capex, gen = 0;
  for (let t = 1; t <= years; t++) {
    const d = (1 + r) ** t;
    costs += (capex * opex / 100 + energy * fuel / 1000) / d;
    gen += energy / d;
  }
  return gen > 0 ? costs / gen : Infinity;
}

// Примеры станций для сравнения: порядок величин, а не точные цены
export const PLANTS = [
  { id: 'ccgt', title: 'ПГУ на газе', capex: 90000, opex: 3, fuel: 2500, cuf: 0.6, years: 30 },
  { id: 'npp', title: 'АЭС', capex: 400000, opex: 2, fuel: 500, cuf: 0.85, years: 60 },
  { id: 'solar', title: 'СЭС на юге', capex: 80000, opex: 1.5, fuel: 0, cuf: 0.17, years: 25 },
  { id: 'wind', title: 'ВЭС', capex: 140000, opex: 2.5, fuel: 0, cuf: 0.3, years: 25 }
];
