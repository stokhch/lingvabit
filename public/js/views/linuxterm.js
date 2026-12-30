// Песочница тропы Linux: учебный терминал с виртуальными файлами и миссиями справа.
import { esc } from '../ui.js';
import { renderTerm } from './term.js';
import * as lx from '../sim/linuxsim.js';

function side(s) {
  const n = lx.missionsDone(s), next = lx.MISSIONS.findIndex(m => !m.ok(s));
  return `<b>Миссии: ${n} из ${lx.MISSIONS.length}</b>
    <div class="lx-bar"><i style="width:${Math.round(n / lx.MISSIONS.length * 100)}%"></i></div>
    <ol class="lx-missions">${lx.MISSIONS.map((m, i) => `<li class="${m.ok(s) ? 'done' : i === next ? 'now' : ''}">${m.ok(s) ? '✓ ' : ''}${esc(m.t)}${i === next ? `<div class="small muted">Подсказка: <code>${esc(m.hint)}</code></div>` : ''}</li>`).join('')}</ol>
    ${n === lx.MISSIONS.length ? '<p><b>Все миссии пройдены! Ты настоящий админ.</b> Попробуй sudo apt install sl и команду sl.</p>' : ''}`;
}

export function renderLinuxSandbox(view) {
  renderTerm(view, {
    key: 'linux', title: 'Учебный терминал Linux',
    lead: 'Настоящая командная строка, только понарошку: файлы, папки, права, процессы и пакеты живут в памяти браузера. Ломай смело — reset вернёт всё как было.',
    prompt: lx.prompt,
    sim: { make: lx.make, exec: lx.exec },
    welcome: 'Привет! Это учебный терминал Linux. Выполняй миссии (они рядом с терминалом) или напиши help.',
    side,
    examples: [
      ['Где я и что тут', 'pwd\nls -l'],
      ['Прогулка по папкам', 'cd games\nls\ncd ..\ntree'],
      ['Файл своими руками', 'mkdir -p ~/project\necho Мой первый файл > ~/project/note.txt\ncat ~/project/note.txt'],
      ['Поиск и конвейер', 'grep молоко ~/docs/shopping.txt\ncat ~/docs/shopping.txt | wc -l'],
      ['Права и скрипт', 'ls -l ~/hello.sh\nchmod +x ~/hello.sh\n~/hello.sh'],
      ['Процессы', 'ps\ntop']
    ]
  });
}
