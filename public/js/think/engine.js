// Тропа «Думай и решай»: движки интерактивных головоломок без DOM (их проверяют тесты).
// pour — переливания, river — переправа, scales — весы с хитрым противником, nim — игра «бери 1–3».

// ---------- переливания ----------
// caps — объёмы сосудов, state — сколько налито. Первый сосуд можно наливать из крана, если tap: true.
export function pourMoves(caps, state, tap = true) {
  const out = [];
  caps.forEach((c, i) => {
    if (tap && state[i] < c) out.push({ t: 'fill', i });
    if (tap && state[i] > 0) out.push({ t: 'empty', i });
    caps.forEach((c2, j) => { if (i !== j && state[i] > 0 && state[j] < c2) out.push({ t: 'pour', i, j }); });
  });
  return out;
}
export function pourApply(caps, state, m) {
  const s = [...state];
  if (m.t === 'fill') s[m.i] = caps[m.i];
  if (m.t === 'empty') s[m.i] = 0;
  if (m.t === 'pour') { const x = Math.min(s[m.i], caps[m.j] - s[m.j]); s[m.i] -= x; s[m.j] += x; }
  return s;
}
// Самое короткое решение (поиск в ширину): число ходов или -1
export function pourSolve(p) {
  const start = p.start || p.caps.map(() => 0), seen = new Map([[start.join(), 0]]), q = [start];
  while (q.length) {
    const s = q.shift(), d = seen.get(s.join());
    if (s.includes(p.target)) return d;
    for (const m of pourMoves(p.caps, s, p.tap !== false)) {
      const n = pourApply(p.caps, s, m), k = n.join();
      if (!seen.has(k)) { seen.set(k, d + 1); q.push(n); }
    }
  }
  return -1;
}

// ---------- переправа ----------
// items — кто на левом берегу; boat — сколько пассажиров кроме Бита; bad — пары «нельзя оставлять вдвоём без Бита».
export function riverSafe(p, side) { return !p.bad.some(([a, b]) => side.includes(a) && side.includes(b)); }
export function riverStep(p, st, take) {
  // st: { left: [...], right: [...], bit: 'L'|'R' }; take — кого везти (массив, может быть пустым)
  const from = st.bit === 'L' ? 'left' : 'right', to = from === 'left' ? 'right' : 'left';
  if (take.length > p.boat || take.some(x => !st[from].includes(x))) return { ok: false, why: 'Так нельзя посадить в лодку.' };
  const n = { [from]: st[from].filter(x => !take.includes(x)), [to]: [...st[to], ...take], bit: st.bit === 'L' ? 'R' : 'L' };
  const left = n[from];
  if (!riverSafe(p, left)) { const pair = p.bad.find(([a, b]) => left.includes(a) && left.includes(b)); return { ok: false, why: `${p.names[pair[0]]} и ${p.names[pair[1]]} остались одни!`, state: n }; }
  return { ok: true, state: n, win: n.left.length === 0 && n.bit === 'R' };
}
export function riverSolve(p) {
  const key = s => [...s.left].sort().join() + '|' + s.bit;
  const start = { left: [...p.items], right: [], bit: 'L' }, seen = new Map([[key(start), 0]]), q = [start];
  while (q.length) {
    const s = q.shift(), d = seen.get(key(s));
    if (!s.left.length && s.bit === 'R') return d;
    const here = s.bit === 'L' ? s.left : s.right;
    const combos = [[]];
    for (const a of here) { combos.push([a]); if (p.boat >= 2) for (const b of here) if (a < b) combos.push([a, b]); }
    for (const take of combos) {
      const r = riverStep(p, s, take);
      if (r.ok && !seen.has(key(r.state))) { seen.set(key(r.state), d + 1); q.push(r.state); }
    }
  }
  return -1;
}

// ---------- весы ----------
// n монет, одна тяжелее. Противник не выбирает фальшивую заранее: он держит всех подозреваемых
// и на каждое взвешивание отвечает так, чтобы подозреваемых осталось как можно больше. Угадать случайно нельзя.
export function newScales(n) { return { n, cand: Array.from({ length: n }, (_, i) => i), used: 0 }; }
export function weigh(st, left, right) {
  if (left.length !== right.length || !left.length) return { ok: false, why: 'На чашах должно быть поровну монет.' };
  const L = st.cand.filter(c => left.includes(c)), R = st.cand.filter(c => right.includes(c)), O = st.cand.filter(c => !left.includes(c) && !right.includes(c));
  const best = [['left', L], ['right', R], ['equal', O]].sort((a, b) => b[1].length - a[1].length)[0];
  return { ok: true, result: best[0], state: { ...st, cand: best[1], used: st.used + 1 } };
}
// Сколько взвешиваний хватит в лучшем случае
export const scalesNeed = n => { let k = 0, m = 1; while (m < n) { m *= 3; k++; } return k; };

// ---------- «бери 1–3» ----------
// Кто берёт последний предмет — выигрывает. Компьютер играет идеально.
export const nimWinning = (n, max) => n % (max + 1) !== 0; // выигрывает тот, кто ходит
export function nimBot(n, max) {
  const r = n % (max + 1);
  return r === 0 ? 1 : r; // в проигрышной позиции берёт 1 и ждёт ошибки
}

// ---------- рыцари и лжецы ----------
// people — имена; says — функции от назначения (true = говорит правду) → значение утверждения.
export function knightsSolutions(people, says) {
  const out = [];
  for (let mask = 0; mask < 1 << people.length; mask++) {
    const a = people.map((_, i) => !!(mask & (1 << i)));
    if (says.every((f, i) => !f || f(a) === a[i])) out.push(a);
  }
  return out;
}
