// Песочница под текущую тропу: лабиринт — свободное поле с блоками, Python — настоящий Python в браузере,
// Git — симулятор репозитория с графом коммитов, Proxmox — симулятор консоли, PostgreSQL — SQL-консоль.
import { esc, icon, $, $$ } from '../ui.js';
import { renderTerm } from './term.js';
import * as git from '../sim/gitsim.js';
import * as pve from '../sim/pvesim.js';
import * as dk from '../sim/dockersim.js';

// ---------- Git: граф коммитов ----------
const LANE_COLORS = ['#0f8f7a', '#4f86f7', '#e0742b', '#8b5cf6', '#d6457a', '#2f9e44'];
export function gitGraphSvg(r) {
  const g = git.graph(r);
  if (!g.nodes.length) return `<div class="small muted">${r.init ? 'Коммитов пока нет. Создай файл, сделай git add и git commit — и здесь появится первый кружок.' : 'Сначала git init.'}</div>`;
  const dx = 46, dy = 38, W = Math.max(200, g.nodes.length * dx + 120), H = g.lanes.length * dy + 30;
  const pos = Object.fromEntries(g.nodes.map(n => [n.id, { x: 24 + n.x * dx, y: 22 + n.lane * dy, lane: n.lane }]));
  const lines = g.nodes.flatMap(n => n.parents.map(p => { const a = pos[p], b = pos[n.id]; return `<path d="M${a.x} ${a.y} C${a.x + dx / 2} ${a.y} ${b.x - dx / 2} ${b.y} ${b.x} ${b.y}" stroke="${LANE_COLORS[b.lane % 6]}" stroke-width="3" fill="none"/>`; })).join('');
  const dots = g.nodes.map(n => { const p = pos[n.id]; return `<g><title>${esc(n.id + ' ' + n.msg)}</title><circle cx="${p.x}" cy="${p.y}" r="${n.id === g.head ? 10 : 8}" fill="${LANE_COLORS[p.lane % 6]}" stroke="${n.id === g.head ? '#16302c' : '#fff'}" stroke-width="3"/></g>`; }).join('');
  const byId = {};
  for (const l of g.labels) (byId[l.id] = byId[l.id] || []).push(l);
  const labels = Object.entries(byId).map(([id, ls]) => { const p = pos[id]; return ls.map((l, i) => `<text x="${p.x + 14}" y="${p.y - 10 - i * 14}" font-size="12" font-weight="800" fill="${l.head ? '#d6457a' : 'currentColor'}">${l.head ? 'HEAD→' : ''}${esc(l.name)}</text>`).join(''); }).join('');
  return `<div class="small muted">Граф коммитов: кружок — коммит, цвет — ветка, обведённый — где ты сейчас (HEAD).</div>
    <div class="git-graph"><svg width="${W}" height="${H + 14}" viewBox="0 -10 ${W} ${H + 14}" role="img" aria-label="Граф коммитов">${lines}${dots}${labels}</svg></div>
    <ul class="git-files">${Object.keys(r.files).sort().map(f => `<li><code>${esc(f)}</code></li>`).join('') || '<li class="muted">Файлов пока нет</li>'}</ul>`;
}

export function renderGitSandbox(view) {
  renderTerm(view, {
    key: 'git', title: 'Песочница Git',
    lead: 'Учебный симулятор git прямо в браузере: создавай файлы, коммить, заводи ветки и сливай их. Рядом рисуется граф коммитов, как на GitHub. Ничего настоящего не сломается.',
    prompt: r => `~/project${r.init ? ` (${r.detached ? r.detached : r.head})` : ''} $ `,
    sim: { make: git.newRepo, exec: git.exec }, side: gitGraphSvg,
    welcome: 'Это симулятор git. Начни с git init или нажми пример ниже. help — список команд.',
    examples: [
      ['Первый коммит', 'git init\necho "# Сайт кофейни" > README.md\ngit add README.md\ngit commit -m "Первый коммит"'],
      ['Ветка и слияние', 'git switch -c menu\necho "Капучино" > menu.txt\ngit add .\ngit commit -m "Меню"\ngit switch main\ngit merge menu'],
      ['Конфликт', 'git switch -c price\necho "Кофе 200" > menu.txt\ngit commit -am "Цена"\ngit switch main\necho "Кофе 250" > menu.txt\ngit commit -am "Другая цена"\ngit merge price'],
      ['Лог', 'git log --oneline'],
      ['Статус', 'git status']
    ]
  });
}

export function renderDockerSandbox(view) {
  renderTerm(view, {
    key: 'docker', title: 'Песочница Docker',
    lead: 'Симулятор Docker: запускай контейнеры, пробрасывай порты, собирай образ, подключай тома и сети, поднимай проект через Compose. Настоящий Docker в браузере не работает, поэтому это модель, но вывод команд похож на настоящий.',
    prompt: () => 'you@laptop:~/shop$ ',
    sim: { make: dk.newHost, exec: dk.exec },
    welcome: 'Это симулятор Docker. Начни с docker run hello-world или нажми пример ниже. help — список команд.',
    examples: [
      ['Первый контейнер', 'docker run hello-world\ndocker ps -a'],
      ['Веб-сервер', 'docker run -d --name web -p 8080:80 nginx\ndocker ps\ncurl localhost:8080'],
      ['Перепутанный порт', 'docker run -d --name bad -p 80:8080 nginx\ncurl localhost:80'],
      ['Свой образ', 'cat Dockerfile\ndocker build -t shop-api .\ndocker images'],
      ['Сеть и имена', 'docker network create shop\ndocker run -d --name db --network shop -e POSTGRES_PASSWORD=secret postgres:17\ndocker run --rm --network shop busybox ping -c 1 db'],
      ['Compose', 'cat compose.yaml\ndocker compose up -d\ndocker compose ps\ndocker compose down']
    ]
  });
}

export function renderPveSandbox(view) {
  renderTerm(view, {
    key: 'pve', title: 'Песочница Proxmox',
    lead: 'Симулятор консоли узла Proxmox VE: создавай ВМ и контейнеры, делай снимки и бэкапы, собирай кластер. Настоящий гипервизор в браузере не запустить, но команды и ответы похожи на настоящие.',
    prompt: n => `root@${n.name}:~# `,
    sim: { make: pve.newNode, exec: pve.exec },
    welcome: 'Это симулятор Proxmox. Начни с qm list или нажми пример ниже. help — список команд.',
    examples: [
      ['Что на узле', 'qm list\npct list\npvesm status'],
      ['Новая ВМ', 'qm create 101 --name test --memory 2048 --cores 2\nqm start 101\nqm list'],
      ['Контейнер', 'pveam available\npct create 201 local:vztmpl/debian-12-standard_12.7-1_amd64.tar.zst --hostname web\npct start 201\npct list'],
      ['Снимок и бэкап', 'qm snapshot 100 before-update\nqm listsnapshot 100\nvzdump 100 --mode snapshot'],
      ['Кластер', 'pvecm create lab\npvecm add 10.0.0.2\npvecm status']
    ]
  });
}
