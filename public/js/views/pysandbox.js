// Песочница Python: настоящий Python 3 в браузере (Pyodide) в отдельном потоке.
import { esc, icon, $, $$, toast } from '../ui.js';
import { bit } from '../mascot.js';
import { store } from '../store.js';
import { checkBadges } from '../game.js';
import { saveBar } from './projects.js';

const EXAMPLES = [
  ['Привет', 'name = input("Как тебя зовут? ")\nprint(f"Привет, {name}! Я Бит.")'],
  ['Таблица умножения', 'for i in range(1, 10):\n    print(f"7 × {i} = {7 * i}")'],
  ['Угадай число', 'import random\nsecret = random.randint(1, 10)\nguess = 0\ntries = 0\nwhile guess != secret:\n    guess = int(input("Число от 1 до 10: "))\n    tries += 1\n    if guess < secret:\n        print("Больше!")\n    elif guess > secret:\n        print("Меньше!")\nprint(f"Угадал за {tries} попыток!")'],
  ['Список и цикл', 'bag = ["меч", "щит", "зелье"]\nbag.append("карта")\nfor i, thing in enumerate(bag):\n    print(i, thing)\nprint("Всего предметов:", len(bag))'],
  ['Своя функция', 'def stars(n):\n    return "★" * n\n\nfor level in range(1, 4):\n    print(f"Уровень {level}: {stars(level)}")']
];
// Подсказки к самым частым ошибкам — по последней строке ответа Python
const HINTS = [
  [/NameError: name '(.+?)' is not defined/, m => `Python не знает слова «${m[1]}». Может, опечатка, забыты кавычки у текста или переменная ещё не создана?`],
  [/IndentationError/, () => 'Проблема с отступом: строки внутри if, for, while и def пишутся с 4 пробелами в начале.'],
  [/SyntaxError/, () => 'Python не понял запись. Проверь двоеточие после if/for/def, закрытые скобки и кавычки.'],
  [/TypeError: can only concatenate str/, () => 'Нельзя склеить текст и число через +. Преврати число в текст: str(число), или используй f-строку.'],
  [/TypeError: '<' not supported|TypeError: '>' not supported/, () => 'Сравниваешь текст с числом. Не забыл int(input(...))?'],
  [/ValueError: invalid literal for int/, () => 'int() получил не число. Напиши в поле «Ввод» число.'],
  [/ZeroDivisionError/, () => 'Делить на ноль нельзя даже компьютеру.'],
  [/IndexError/, () => 'Такого номера в списке нет. Помни: счёт с нуля, последний — список[-1].'],
  [/EOFError/, () => 'Программа просит input(), а в поле «Ввод» строки закончились. Добавь ответы — по одному на строку.'],
  [/ModuleNotFoundError: No module named 'turtle'/, () => 'Черепашка рисует в отдельном окне, в браузере её нет. Попробуй её в Python на компьютере (Thonny или IDLE).']
];
const TIMEOUT = 8000;
let worker = null;

export const PY_TEMPLATE = `# Мой проект на Python
# Комментарий (строка после #) — заметка для людей, Python её пропускает.
# Идея: викторина. Поменяй вопросы и ответы на свои или придумай другую игру!

questions = [
    ("Сколько ног у жука?", "6"),
    ("Как зовут маскота Лингвабита?", "Бит"),
]
score = 0
for q, right in questions:
    answer = input(q + " ")
    if answer == right:
        print("Верно!")
        score += 1
    else:
        print("Правильный ответ:", right)
print(f"Счёт: {score} из {len(questions)}")
`;

// opts.project — открытый проект (свой или от друга), opts.initial — стартовый код нового проекта
export function renderPySandbox(view, opts = {}) {
  const S = store.state;
  const saved = sessionStorage.getItem('lingvabit.py');
  view.innerHTML = `<section class="band py-sb">
    <div class="row gap">${bit('think', 72)}<div><h1>Песочница Python</h1>
      <p class="lead">Настоящий Python 3 прямо в браузере. Пиши код и жми «Запустить». Если программа спрашивает input(), ответы заранее впиши в поле «Ввод», по одному на строку.</p></div></div>
    <div class="tm-ex">${EXAMPLES.map(([t], i) => `<button class="chip" data-ex="${i}">${esc(t)}</button>`).join('')}</div>
    <label class="sr" for="py-code">Код на Python</label>
    <textarea id="py-code" class="code-in py-code" rows="10" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
    <div class="py-io">
      <label>Ввод для input() <textarea id="py-in" class="code-in" rows="3" spellcheck="false" autocapitalize="off" placeholder="Бит&#10;5"></textarea></label>
      <div class="row gap"><button class="btn" id="py-run">${icon('run')} Запустить</button><button class="btn ghost" id="py-stop" hidden>Стоп</button><span class="small muted" id="py-st">Tab — отступ 4 пробела</span></div>
    </div>
    <div class="py-out" id="py-out" aria-live="polite"><span class="muted">Здесь появится результат.</span></div>
    <div id="pj-host"></div>
  </section>`;
  const code = $('#py-code', view), out = $('#py-out', view), st = $('#py-st', view), inp = $('#py-in', view);
  const start = opts.project?.d.code ?? opts.initial;
  code.value = start ?? saved ?? EXAMPLES[0][1];
  if (start) inp.value = '6\nБит'; else if (!saved) inp.value = 'Аня';
  saveBar($('#pj-host', view), 'py', () => ({ code: code.value }), opts.project);
  code.oninput = () => sessionStorage.setItem('lingvabit.py', code.value);
  code.onkeydown = e => {
    if (e.key === 'Tab') { e.preventDefault(); code.setRangeText('    ', code.selectionStart, code.selectionEnd, 'end'); code.oninput(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('#py-run', view).click();
  };
  $$('[data-ex]', view).forEach(b => b.onclick = () => {
    code.value = EXAMPLES[b.dataset.ex][1]; code.oninput();
    inp.value = b.dataset.ex === '0' ? 'Аня' : b.dataset.ex === '2' ? '5\n8\n3\n7\n2\n9\n1\n4\n6\n10' : '';
  });
  let timer = null;
  const finish = () => { clearTimeout(timer); $('#py-run', view).disabled = false; $('#py-stop', view).hidden = true; };
  const kill = msg => { worker?.terminate(); worker = null; finish(); if (msg) { out.insertAdjacentHTML('beforeend', `<pre class="tm-err">${esc(msg)}</pre>`); st.textContent = ''; } };
  $('#py-stop', view).onclick = () => kill('Остановлено.');
  $('#py-run', view).onclick = () => {
    out.innerHTML = ''; $('#py-run', view).disabled = true; $('#py-stop', view).hidden = false;
    if (!worker) worker = new Worker(new URL('../py-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = e => {
      const m = e.data;
      if (m.t === 'status') { st.textContent = m.text; if (m.text.startsWith('Выполняю')) timer = setTimeout(() => kill(`Программа работает дольше ${TIMEOUT / 1000} секунд — похоже на вечный цикл. Остановил.`), TIMEOUT); }
      if (m.t === 'out' || m.t === 'err') out.insertAdjacentHTML('beforeend', `<pre class="${m.t === 'err' ? 'tm-err' : ''}">${esc(m.text)}</pre>`);
      if (m.t === 'done') { finish(); st.textContent = 'Готово'; if (!out.textContent.trim()) out.innerHTML = '<span class="muted">Программа ничего не вывела. Добавь print(...).</span>'; count(); }
      if (m.t === 'error') {
        finish(); st.textContent = 'Ошибка';
        const last = m.text.trim().split('\n').pop();
        const h = HINTS.find(([re]) => re.test(m.text));
        out.insertAdjacentHTML('beforeend', `<pre class="tm-err">${esc(last)}</pre>${h ? `<div class="py-hint">${bit('oops', 40)}<span>${esc(h[1](m.text.match(h[0])))}</span></div>` : ''}<details class="small"><summary>Полный ответ Python</summary><pre>${esc(m.text)}</pre></details>`);
        count();
      }
    };
    worker.onerror = () => kill('Не удалось запустить Python в этом браузере.');
    worker.postMessage({ code: code.value, input: inp.value });
  };
  function count() {
    S.stats.sandbox = (S.stats.sandbox || 0) + 1;
    checkBadges(S).forEach(b => toast(`${icon('trophy')} Достижение: <b>${esc(b.title)}</b>`));
    store.save();
  }
}
