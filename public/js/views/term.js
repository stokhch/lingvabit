// Песочница-терминал для троп без настоящего движка в браузере (Git, Proxmox): учебный симулятор
// с историей команд (стрелки ↑/↓), примерами и боковой панелью (для Git — граф коммитов).
import { esc, icon, $, $$ } from '../ui.js';
import { bit } from '../mascot.js';
import { store } from '../store.js';
import { checkBadges } from '../game.js';
import { toast } from '../ui.js';

// opts: { title, lead, prompt: () => string, sim: { make(), exec(state, line) }, examples: [[подпись, команды]], side?(state) → html, key }
export function renderTerm(view, opts) {
  const saved = sessionStorage.getItem('lingvabit.sim.' + opts.key);
  let state = saved ? JSON.parse(saved) : opts.sim.make();
  const hist = []; let hpos = 0;
  view.innerHTML = `<section class="band term-wrap">
    <div class="row gap">${bit('think', 72)}<div><h1>${esc(opts.title)}</h1><p class="lead">${opts.lead}</p></div></div>
    <div class="term-grid">
      <div class="term" id="tm">
        <div class="tm-out" id="tm-out" aria-live="polite"></div>
        <form class="tm-line" id="tm-form"><span class="tm-ps" id="tm-ps"></span><input id="tm-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Команда" enterkeyhint="send"></form>
      </div>
      ${opts.side ? '<div class="term-side" id="tm-side"></div>' : ''}
    </div>
    <div class="tm-ex">${opts.examples.map(([t, c], i) => `<button class="chip" data-ex="${i}" title="${esc(c)}">${esc(t)}</button>`).join('')}
      <button class="chip" data-reset>${icon('repeat')} Начать заново</button></div>
  </section>`;
  const out = $('#tm-out', view), inp = $('#tm-in', view);
  const print = (text, cls = '') => { if (text === '') return; const d = document.createElement('pre'); d.className = cls; d.textContent = text; out.append(d); out.scrollTop = out.scrollHeight; };
  const redraw = () => { $('#tm-ps', view).textContent = opts.prompt(state); if (opts.side) $('#tm-side', view).innerHTML = opts.side(state); sessionStorage.setItem('lingvabit.sim.' + opts.key, JSON.stringify(state)); };
  function run(line) {
    print(opts.prompt(state) + line, 'tm-cmd');
    const l = line.trim();
    if (l === 'clear') { out.innerHTML = ''; return; }
    if (l === 'reset') { state = opts.sim.make(); out.innerHTML = ''; print('Всё сброшено. Начинаем с чистого листа.', 'tm-info'); redraw(); return; }
    const r = opts.sim.exec(state, line);
    print(r.out, r.err ? 'tm-err' : '');
    const S = store.state; S.stats.sandbox = (S.stats.sandbox || 0) + 1;
    checkBadges(S).forEach(b => toast(`${icon('trophy')} Достижение: <b>${esc(b.title)}</b>`));
    store.save();
    redraw();
  }
  $('#tm-form', view).onsubmit = e => { e.preventDefault(); const v = inp.value; if (!v.trim()) return; hist.push(v); hpos = hist.length; inp.value = ''; run(v); };
  inp.onkeydown = e => {
    if (e.key === 'ArrowUp' && hpos > 0) { inp.value = hist[--hpos]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { inp.value = hpos < hist.length - 1 ? hist[++hpos] : (hpos = hist.length, ''); e.preventDefault(); }
  };
  $$('[data-ex]', view).forEach(b => b.onclick = () => { for (const c of opts.examples[b.dataset.ex][1].split('\n')) run(c); inp.focus(); });
  $('[data-reset]', view).onclick = () => run('reset');
  $('#tm', view).onclick = e => { if (e.target === e.currentTarget || e.target.closest('.tm-out')) inp.focus(); };
  print(opts.welcome || 'Напиши help, чтобы увидеть команды.', 'tm-info');
  redraw();
  setTimeout(() => inp.focus({ preventScroll: true }), 50);
}
