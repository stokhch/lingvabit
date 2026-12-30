// Свои проекты ученика: программа на Python, программа для лабиринта, «мозг» робота-пылесоса, обученная модель.
// Проект сохраняется в прогрессе, а поделиться им можно ссылкой: весь проект лежит прямо в адресе после #p=,
// поэтому сервер не нужен. Личных данных в ссылке нет: только название, ник (необязательно) и сама работа.
// Чужая ссылка — недоверенные данные, поэтому decodeProject строго проверяет каждое поле.
// Чистые функции без DOM — их проверяют тесты.

import { cleanGame } from './games/engine.js';

export const MAX_PROJECTS = 20;
export const LIMITS = { title: 60, author: 24, code: 3000, html: 6000, points: 80, blocks: 60 };

export const KINDS = {
  py: { title: 'Программа на Python', course: 'py', icon: 'term', brief: 'Сделай свою игру или полезную программу: викторину, угадайку, калькулятор, генератор имён для героев.' },
  web: { title: 'Своя страница', course: 'web', icon: 'code', brief: 'Страница о себе, питомце или любимой игре: заголовки, картинки, цвета, карточки в ряд. Без фамилии, адреса и школы!' },
  maze: { title: 'Программа для лабиринта', course: 'kids', icon: 'grid', brief: 'Собери программу, которая проведёт Бита через лабиринт. Сможешь сделать такую, что пройдёт любой?' },
  robot: { title: 'Робот-пылесос', course: 'rb', icon: 'bolt', brief: 'Придумай «мозг» робота: чтобы он не врезался и убрал как можно больше пола.' },
  ai: { title: 'Обученная модель', course: 'ai', icon: 'bulb', brief: 'Научи модель отличать одно от другого на своих примерах и проверь, где она ошибается.' },
  js: { title: 'Программа на JavaScript', course: 'js', icon: 'bolt', brief: 'Оживи страницу: кликер, кубик, «Угадай число» или своя идея. Друг откроет ссылку и запустит.' },
  game: { title: 'Своя игра', course: 'games', icon: 'play', brief: 'Змейка или звездопад по твоим правилам: скорость, стены, враги, цель. Друг откроет ссылку и сыграет.' }
};
export const kindForCourse = id => Object.keys(KINDS).find(k => KINDS[k].course === id) || null;

const NEAR = [0, 10, 20, 30, 50], CLOSE = ['left', 'right', 'random', 'stop'], FAR = ['forward', 'stop'];
const DS = ['fruit', 'pets'];
const BLOCKS = ['fwd', 'left', 'right', 'repeat', 'until', 'if'], CONDS = ['ahead', 'left', 'right'];

const str = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, max) : '';
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi ? v : null;
const unit = v => typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, Math.round(v * 1000) / 1000)) : null;

// Программа лабиринта: только известные блоки, ограниченная вложенность и размер
function cleanProg(list, depth = 0, count = { n: 0 }) {
  if (!Array.isArray(list) || depth > 4) return [];
  const out = [];
  for (const b of list) {
    if (!b || typeof b !== 'object' || !BLOCKS.includes(b.t) || ++count.n > LIMITS.blocks) continue;
    const x = { t: b.t };
    if (b.t === 'repeat') { x.n = int(b.n, 2, 9) ?? 2; x.body = cleanProg(b.body, depth + 1, count); }
    if (b.t === 'until') x.body = cleanProg(b.body, depth + 1, count);
    if (b.t === 'if') { x.c = CONDS.includes(b.c) ? b.c : 'ahead'; x.body = cleanProg(b.body, depth + 1, count); x.else = cleanProg(b.else, depth + 1, count); }
    out.push(x);
  }
  return out;
}

// Проверить данные проекта своего вида. Возвращает чистую копию или null.
export function cleanData(kind, d) {
  if (!d || typeof d !== 'object') return null;
  if (kind === 'py') { const code = str(d.code, LIMITS.code); return code.trim() ? { code } : null; }
  if (kind === 'maze') return { seed: int(d.seed, 1, 2 ** 31) ?? 1, prog: cleanProg(d.prog) };
  if (kind === 'robot') return {
    seed: int(d.seed, 1, 2 ** 31) ?? 1,
    rule: { near: NEAR.includes(d.rule?.near) ? d.rule.near : 20, close: CLOSE.includes(d.rule?.close) ? d.rule.close : 'random', far: FAR.includes(d.rule?.far) ? d.rule.far : 'forward' }
  };
  if (kind === 'game') return cleanGame(d);
  if (kind === 'js') { const code = str(d.code, LIMITS.html); return code.trim() ? { code } : null; }
  if (kind === 'web') { const code = str(d.code, LIMITS.html); return code.trim() ? { code } : null; }
  if (kind === 'ai') {
    const pts = (Array.isArray(d.pts) ? d.pts : []).slice(0, LIMITS.points)
      .map(p => Array.isArray(p) ? [unit(p[0]), unit(p[1]), p[2] === 1 ? 1 : p[2] === 0 ? 0 : null] : null)
      .filter(p => p && p.every(v => v !== null));
    return { ds: DS.includes(d.ds) ? d.ds : 'fruit', pts };
  }
  return null;
}

export function cleanProject(p) {
  if (!p || typeof p !== 'object' || !KINDS[p.k]) return null;
  const d = cleanData(p.k, p.d);
  if (!d) return null;
  return { k: p.k, t: str(p.t, LIMITS.title).trim() || KINDS[p.k].title, a: str(p.a, LIMITS.author).trim(), d };
}

// ---------- ссылка ----------
const toB64 = s => { const bytes = new TextEncoder().encode(s); let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64 = s => { const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))); };

export function encodeProject(p) {
  const c = cleanProject(p);
  return c ? toB64(JSON.stringify({ v: 1, ...c })) : '';
}
export function decodeProject(s) {
  if (typeof s !== 'string' || !s || s.length > 12000 || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
  try { return cleanProject(JSON.parse(fromB64(s))); } catch { return null; }
}
export function shareUrl(p, base) {
  return `${base.split('#')[0]}#p=${encodeProject(p)}`;
}

// ---------- мои проекты ----------
export function saveProject(s, p, now = Date.now()) {
  const c = cleanProject(p);
  if (!c) return { ok: false };
  s.projects = Array.isArray(s.projects) ? s.projects : [];
  let item = p.id && s.projects.find(x => x.id === p.id);
  if (item) Object.assign(item, c, { at: now });
  else {
    if (s.projects.length >= MAX_PROJECTS) return { ok: false, full: true };
    item = { id: 'p' + now.toString(36) + Math.floor(Math.random() * 1296).toString(36), ...c, at: now };
    s.projects.unshift(item);
  }
  s.projectKinds = s.projectKinds || {};
  const first = !s.projectKinds[c.k];
  if (first) s.projectKinds[c.k] = now;
  return { ok: true, item, first };
}
export function deleteProject(s, id) {
  s.projects = (s.projects || []).filter(p => p.id !== id);
}
