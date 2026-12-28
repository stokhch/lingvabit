import test from 'node:test';
import assert from 'node:assert/strict';
import * as git from '../public/js/sim/gitsim.js';
import * as pve from '../public/js/sim/pvesim.js';
import { randomMaze, run, parse, parseLevel } from '../public/js/kids/maze.js';

const sh = (r, lines, ex) => lines.split('\n').map(l => ex(r, l));

test('симулятор git: коммит, ветка, слияние, граф', () => {
  const r = git.newRepo();
  assert.ok(git.exec(r, 'git status').err);
  sh(r, 'git init\necho "# Кофейня" > README.md', git.exec);
  assert.match(git.exec(r, 'git status').out, /Untracked files:\n\tREADME.md/);
  git.exec(r, 'git add README.md');
  assert.match(git.exec(r, 'git status').out, /new file:   README.md/);
  assert.match(git.exec(r, 'git commit -m "Первый коммит"').out, /\[main \w{7}\] Первый коммит/);
  assert.match(git.exec(r, 'git status').out, /working tree clean/);
  sh(r, 'git switch -c menu\necho "Капучино" > menu.txt\ngit add .\ngit commit -m "Меню"\ngit switch main', git.exec);
  assert.equal(git.exec(r, 'ls').out, 'README.md');
  assert.match(git.exec(r, 'git merge menu').out, /Fast-forward/);
  assert.equal(git.exec(r, 'ls').out, 'README.md  menu.txt');
  const g = git.graph(r);
  assert.equal(g.nodes.length, 2); assert.equal(g.lanes.length, 2);
  assert.match(git.exec(r, 'git log --oneline').out, /HEAD -> main/);
});

test('симулятор git: конфликт и его решение, reset', () => {
  const r = git.newRepo();
  sh(r, 'git init\necho "Кофе 100" > menu.txt\ngit add .\ngit commit -m "Меню"\ngit switch -c price\necho "Кофе 200" > menu.txt\ngit commit -am "Цена"\ngit switch main\necho "Кофе 250" > menu.txt\ngit commit -am "Другая цена"', git.exec);
  const m = git.exec(r, 'git merge price');
  assert.ok(m.err); assert.match(m.out, /CONFLICT/);
  assert.match(git.exec(r, 'cat menu.txt').out, /<<<<<<< HEAD/);
  sh(r, 'echo "Кофе 220" > menu.txt\ngit add menu.txt', git.exec);
  assert.ok(!git.exec(r, 'git commit -m "Решили конфликт"').err);
  assert.match(git.exec(r, 'git reset --hard HEAD~1').out, /HEAD is now at/);
  assert.equal(git.exec(r, 'cat menu.txt').out, 'Кофе 250');
});

test('симулятор Proxmox: ВМ, контейнер, снимок, бэкап, кластер', () => {
  const n = pve.newNode();
  assert.match(pve.exec(n, 'qm list').out, /100\s+kassa\s+stopped/);
  assert.ok(!pve.exec(n, 'qm create 101 --name test --memory 4096').err);
  assert.ok(pve.exec(n, 'qm create 101 --name again').err);
  pve.exec(n, 'qm start 101');
  assert.ok(pve.exec(n, 'qm destroy 101').err);
  pve.exec(n, 'qm stop 101');
  assert.ok(!pve.exec(n, 'qm destroy 101').err);
  assert.ok(!pve.exec(n, 'pct create 201 local:vztmpl/debian-12-standard_12.7-1_amd64.tar.zst --hostname web').err);
  assert.match(pve.exec(n, 'pct list').out, /201\s+stopped\s+web/);
  pve.exec(n, 'qm snapshot 100 before');
  assert.match(pve.exec(n, 'qm listsnapshot 100').out, /before/);
  assert.match(pve.exec(n, 'vzdump 100').out, /Finished Backup of VM 100/);
  assert.ok(pve.exec(n, 'pvecm status').err);
  pve.exec(n, 'pvecm create lab'); pve.exec(n, 'pvecm add 10.0.0.2');
  assert.match(pve.exec(n, 'pvecm status').out, /Nodes: 2/);
  assert.ok(pve.exec(n, 'rm -rf /').err);
});

test('случайный лабиринт песочницы всегда проходим правилом правой руки', () => {
  const sol = parse('{U: (?right: R F | (?ahead: F | L))}');
  for (let seed = 1; seed <= 30; seed++) {
    const level = { grid: randomMaze(seed, 9), dir: 1 };
    const m = parseLevel(level);
    assert.ok(m.start && m.goal);
    assert.equal(run(level, sol).result, 'win', 'seed ' + seed);
  }
});
