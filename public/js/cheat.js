// Шпаргалка раздела на один экран: команда или понятие, что делает, короткий пример.
// Собирается из карточек раздела, поэтому есть у каждой тропы. Её открывают перед уроком и прямо во время вопроса.
import { esc } from './ui.js';
import { itemKind } from './lesson.js';
import { TECH_INFO } from './data/techinfo.js';

export const hasTech = id => !!TECH_INFO[id];

// Страница «Что это за технология»: что это, зачем, где применяют, пример из жизни, главные слова
export function techHtml(course) {
  const t = TECH_INFO[course.id];
  if (!t) return '';
  return `<div class="tech-page"><div class="unit-n">Что это за технология</div><h2>${esc(course.title)}</h2>
    <p class="lead">${esc(t.what)}</p>
    <h3>Зачем это нужно</h3><p>${esc(t.why)}</p>
    <h3>Где применяют</h3><ul>${t.where.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
    <div class="tech-pic"><b>Как это выглядит в жизни.</b> ${esc(t.pic)}</div>
    <h3>Главные слова</h3><dl>${t.words.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
    <button class="btn" data-close>Понятно</button></div>`;
}

const firstSentence = t => { const m = String(t || '').match(/^.*?[.!?](\s|$)/); return (m ? m[0] : String(t || '')).trim(); };

export function cheatHtml(unit, n, course) {
  const rows = unit.items.map(i => {
    const code = itemKind(i) === 'code';
    return `<li><div class="ch-a">${code ? `<code>${esc(i.a)}</code>` : `<b>${esc(i.a)}</b>`}</div><div class="ch-q">${esc(i.q)}${i.h ? `<small>${esc(firstSentence(i.h))}</small>` : ''}</div></li>`;
  }).join('');
  return `<div class="cheat-sheet"><div class="unit-n">Шпаргалка${n ? ` · раздел ${n}` : ''}</div><h2>${esc(unit.title)}</h2>${course && TECH_INFO[course.id] ? '<button class="btn ghost small ch-tech" data-tech>Что это за технология?</button>' : ''}<ul>${rows}</ul><button class="btn" data-close>Понятно</button></div>`;
}
