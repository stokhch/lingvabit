// Учебный симулятор git для песочницы: настоящий git в браузере не запустить, поэтому
// здесь маленькая модель репозитория — файлы, индекс, коммиты, ветки, HEAD — и самые частые команды.
// Чистые функции без DOM (их проверяют тесты). exec(repo, line) → { out, repo } (repo меняется на месте).

export function newRepo() {
  return { init: false, files: {}, index: {}, commits: {}, order: [], branches: {}, head: 'main', detached: null, seq: 0, remote: null };
}
const hash = n => ((0x1a2b3c + n * 0x9e3779) % 0xfffffff).toString(16).padStart(7, '0');
const tree = (r, id) => id ? r.commits[id].tree : {};
const headId = r => r.detached || r.branches[r.head] || null;
const parse = line => (line.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(t => t.replace(/^["']|["']$/g, ''));

function status(r) {
  const base = tree(r, headId(r)), staged = [], changed = [], untracked = [];
  const all = new Set([...Object.keys(base), ...Object.keys(r.index), ...Object.keys(r.files)]);
  for (const f of [...all].sort()) {
    const inBase = f in base, inIdx = f in r.index, inWork = f in r.files;
    if (inIdx && r.index[f] !== base[f]) staged.push((inBase ? 'modified:   ' : 'new file:   ') + f);
    if (!inIdx && inBase && !inWork) continue;
    if (inWork && !inIdx && !inBase) untracked.push(f);
    else if (inWork && (inIdx ? r.files[f] !== r.index[f] : r.files[f] !== base[f])) changed.push('modified:   ' + f);
    else if (!inWork && (inIdx || inBase)) changed.push('deleted:    ' + f);
  }
  return { staged, changed, untracked };
}

function commit(r, msg) {
  const id = hash(++r.seq);
  const parents = [headId(r)].filter(Boolean);
  r.commits[id] = { id, msg, parents, tree: { ...r.index }, branch: r.detached ? null : r.head, n: r.seq };
  r.order.push(id);
  if (r.detached) r.detached = id; else r.branches[r.head] = id;
  return id;
}
const ancestors = (r, id, seen = new Set()) => { if (!id || seen.has(id)) return seen; seen.add(id); r.commits[id].parents.forEach(p => ancestors(r, p, seen)); return seen; };
function resolve(r, ref) {
  if (!ref || ref === 'HEAD') return headId(r);
  const m = ref.match(/^(.+?)~(\d+)$/);
  if (m) { let id = resolve(r, m[1]); for (let i = 0; i < Number(m[2]) && id; i++) id = r.commits[id].parents[0] || null; return id; }
  if (r.branches[ref]) return r.branches[ref];
  return r.order.find(id => id.startsWith(ref) && ref.length >= 4) || null;
}
function checkout(r, target) {
  r.files = { ...tree(r, target.id) }; r.index = { ...r.files };
  if (target.branch) { r.head = target.branch; r.detached = null; } else r.detached = target.id;
}

export const HELP = `Команды песочницы:
  git init, git status, git add <файл>|., git commit -m "сообщение"
  git log [--oneline], git branch [имя], git branch -d имя
  git switch имя | git switch -c имя | git checkout [-b] имя
  git merge ветка, git diff, git restore <файл>, git reset --hard HEAD~1
  git remote add origin <url>, git push, git pull
Файлы: touch файл, echo "текст" > файл, echo "текст" >> файл, cat файл, ls, rm файл
clear — очистить экран, reset — начать заново`;

export function exec(r, line) {
  const t = parse(line.trim());
  if (!t.length) return { out: '' };
  const [cmd, ...a] = t;
  const need = () => r.init ? null : 'fatal: not a git repository (сначала git init)';
  // ---- файлы ----
  if (cmd === 'help') return { out: HELP };
  if (cmd === 'ls') return { out: Object.keys(r.files).sort().join('  ') };
  if (cmd === 'touch') { for (const f of a) if (!(f in r.files)) r.files[f] = ''; return { out: '' }; }
  if (cmd === 'cat') return a[0] in r.files ? { out: r.files[a[0]] } : { out: `cat: ${a[0]}: нет такого файла`, err: true };
  if (cmd === 'rm') { delete r.files[a[0]]; return { out: '' }; }
  if (cmd === 'echo') {
    const op = a.findIndex(x => x === '>' || x === '>>');
    if (op < 0) return { out: a.join(' ') };
    const text = a.slice(0, op).join(' '), f = a[op + 1];
    if (!f) return { out: 'нужно имя файла после >', err: true };
    r.files[f] = a[op] === '>>' && r.files[f] ? r.files[f] + '\n' + text : text;
    return { out: '' };
  }
  if (cmd !== 'git') return { out: `${cmd}: команда не найдена. Напиши help, чтобы увидеть список.`, err: true };
  const [sub, ...b] = a;
  if (sub === 'init') { const again = r.init; r.init = true; return { out: again ? 'Reinitialized existing Git repository' : 'Initialized empty Git repository in /project/.git/' }; }
  if (sub === '--version') return { out: 'git version 2.47.0 (симулятор Лингвабита)' };
  const e = need(); if (e) return { out: e, err: true };
  switch (sub) {
    case 'status': {
      const s = status(r);
      const lines = [r.detached ? `HEAD detached at ${r.detached}` : `On branch ${r.head}`];
      if (!headId(r)) lines.push('', 'No commits yet');
      if (s.staged.length) lines.push('', 'Changes to be committed:', ...s.staged.map(x => '\t' + x));
      if (s.changed.length) lines.push('', 'Changes not staged for commit:', ...s.changed.map(x => '\t' + x));
      if (s.untracked.length) lines.push('', 'Untracked files:', ...s.untracked.map(x => '\t' + x));
      if (!s.staged.length && !s.changed.length && !s.untracked.length) lines.push(headId(r) ? 'nothing to commit, working tree clean' : 'nothing to commit (create/copy files and use "git add" to track)');
      return { out: lines.join('\n') };
    }
    case 'add': {
      if (!b.length) return { out: 'Nothing specified, nothing added. Подсказка: git add .', err: true };
      const list = b.includes('.') || b.includes('-A') ? [...new Set([...Object.keys(r.files), ...Object.keys(r.index)])] : b;
      for (const f of list) {
        if (f in r.files) r.index[f] = r.files[f];
        else if (f in r.index) delete r.index[f];
        else return { out: `fatal: pathspec '${f}' did not match any files`, err: true };
      }
      return { out: '' };
    }
    case 'commit': {
      const m = b.findIndex(x => x === '-m' || x === '-am');
      if (m < 0 || !b[m + 1]) return { out: 'Нужно сообщение: git commit -m "что сделал"', err: true };
      if (b.includes('-a') || b.includes('-am')) for (const f of Object.keys(r.index)) if (f in r.files) r.index[f] = r.files[f];
      if (!status(r).staged.length) return { out: 'nothing to commit (сначала git add)', err: true };
      const n = status(r).staged.length, id = commit(r, b[m + 1]);
      return { out: `[${r.detached ? 'detached HEAD' : r.head} ${id}] ${b[m + 1]}\n ${n} file${n > 1 ? 's' : ''} changed` };
    }
    case 'log': {
      const ids = [...ancestors(r, headId(r))].sort((x, y) => r.commits[y].n - r.commits[x].n);
      if (!ids.length) return { out: `fatal: your current branch '${r.head}' does not have any commits yet`, err: true };
      const deco = id => { const names = Object.entries(r.branches).filter(([, v]) => v === id).map(([k]) => (k === r.head && !r.detached ? 'HEAD -> ' : '') + k); return names.length ? ` (${names.join(', ')})` : ''; };
      return { out: ids.map(id => b.includes('--oneline') ? `${id}${deco(id)} ${r.commits[id].msg}` : `commit ${id}${deco(id)}\n    ${r.commits[id].msg}\n`).join('\n') };
    }
    case 'branch': {
      if (!b.length) return { out: Object.keys(r.branches).sort().map(k => (k === r.head && !r.detached ? '* ' : '  ') + k).join('\n') || `* ${r.head}` };
      if (b[0] === '-d' || b[0] === '-D') {
        if (b[1] === r.head) return { out: `error: нельзя удалить ветку '${b[1]}', на которой ты стоишь`, err: true };
        if (!r.branches[b[1]]) return { out: `error: branch '${b[1]}' not found`, err: true };
        delete r.branches[b[1]]; return { out: `Deleted branch ${b[1]}.` };
      }
      if (!headId(r)) return { out: `fatal: Not a valid object name: '${r.head}' (сначала сделай коммит)`, err: true };
      if (r.branches[b[0]]) return { out: `fatal: a branch named '${b[0]}' already exists`, err: true };
      r.branches[b[0]] = headId(r); return { out: '' };
    }
    case 'switch': case 'checkout': {
      const create = b[0] === '-c' || b[0] === '-b', name = create ? b[1] : b[0];
      if (!name) return { out: 'Укажи ветку: git switch имя', err: true };
      if (sub === 'checkout' && name === '--' || (sub === 'checkout' && !create && !r.branches[name] && name in tree(r, headId(r)))) { const f = b[b.length - 1]; r.files[f] = r.index[f] ?? tree(r, headId(r))[f]; return { out: `Updated 1 path` }; }
      if (create) {
        if (r.branches[name]) return { out: `fatal: a branch named '${name}' already exists`, err: true };
        if (headId(r)) r.branches[name] = headId(r);
        r.head = name; r.detached = null; return { out: `Switched to a new branch '${name}'` };
      }
      const s = status(r);
      if (s.staged.length || s.changed.length) return { out: 'error: есть незакоммиченные изменения. Сделай commit (или git stash в настоящем git).', err: true };
      if (r.branches[name]) { checkout(r, { branch: name, id: r.branches[name] }); return { out: `Switched to branch '${name}'` }; }
      const id = resolve(r, name);
      if (id && sub === 'checkout') { checkout(r, { id }); return { out: `HEAD is now at ${id} ${r.commits[id].msg}\n(detached HEAD — создай ветку: git switch -c имя)` }; }
      return { out: `fatal: invalid reference: ${name}`, err: true };
    }
    case 'merge': {
      const other = r.branches[b[0]];
      if (!other) return { out: `merge: ${b[0]} - not something we can merge`, err: true };
      const cur = headId(r);
      if (ancestors(r, cur).has(other)) return { out: 'Already up to date.' };
      if (!cur || ancestors(r, other).has(cur)) { r.branches[r.head] = other; r.files = { ...tree(r, other) }; r.index = { ...r.files }; return { out: `Updating ${cur || '0000000'}..${other}\nFast-forward` }; }
      const mine = tree(r, cur), theirs = tree(r, other);
      const conflicts = Object.keys(theirs).filter(f => f in mine && mine[f] !== theirs[f]);
      if (conflicts.length) {
        for (const f of conflicts) r.files[f] = `<<<<<<< HEAD\n${mine[f]}\n=======\n${theirs[f]}\n>>>>>>> ${b[0]}`;
        return { out: `CONFLICT (content): Merge conflict in ${conflicts.join(', ')}\nAutomatic merge failed; fix conflicts and then commit the result.\n(Поправь файл: echo "итог" > ${conflicts[0]}, потом git add и git commit)`, err: true };
      }
      r.index = { ...mine, ...theirs }; r.files = { ...r.index };
      const id = hash(++r.seq);
      r.commits[id] = { id, msg: `Merge branch '${b[0]}'`, parents: [cur, other], tree: { ...r.index }, branch: r.head, n: r.seq };
      r.order.push(id); r.branches[r.head] = id;
      return { out: `Merge made by the 'ort' strategy.` };
    }
    case 'diff': {
      const s = [];
      for (const f of Object.keys(r.files)) { const was = r.index[f] ?? tree(r, headId(r))[f]; if (was !== undefined && was !== r.files[f]) s.push(`--- a/${f}\n+++ b/${f}\n-${was}\n+${r.files[f]}`); }
      return { out: s.join('\n') };
    }
    case 'restore': {
      const staged = b[0] === '--staged', f = b[b.length - 1];
      if (staged) { const base = tree(r, headId(r)); if (f in base) r.index[f] = base[f]; else delete r.index[f]; return { out: '' }; }
      const was = r.index[f] ?? tree(r, headId(r))[f];
      if (was === undefined) return { out: `error: pathspec '${f}' did not match any file(s) known to git`, err: true };
      r.files[f] = was; return { out: '' };
    }
    case 'reset': {
      const id = resolve(r, b.find(x => !x.startsWith('--')) || 'HEAD');
      if (!id) return { out: 'fatal: такого коммита нет', err: true };
      if (r.detached) r.detached = id; else r.branches[r.head] = id;
      r.index = { ...tree(r, id) };
      if (b.includes('--hard')) r.files = { ...r.index };
      return { out: `HEAD is now at ${id} ${r.commits[id].msg}` };
    }
    case 'remote': {
      if (b[0] === 'add' && b[1] && b[2]) { r.remote = { name: b[1], url: b[2], branches: {} }; return { out: '' }; }
      if (b[0] === '-v') return { out: r.remote ? `${r.remote.name}\t${r.remote.url} (fetch)\n${r.remote.name}\t${r.remote.url} (push)` : '' };
      return { out: 'git remote add origin https://github.com/имя/проект.git', err: true };
    }
    case 'push': {
      if (!r.remote) return { out: "fatal: No configured push destination. (git remote add origin <url>)", err: true };
      if (!headId(r)) return { out: 'error: src refspec main does not match any (сначала коммит)', err: true };
      r.remote.branches[r.head] = headId(r);
      return { out: `To ${r.remote.url}\n   ${r.head} -> ${r.head}` };
    }
    case 'pull': return r.remote ? { out: 'Already up to date.' } : { out: 'fatal: no remote repository specified', err: true };
    case 'stash': return { out: 'stash в симуляторе не поддерживается — сделай коммит.', err: true };
  }
  return { out: `git: '${sub}' is not a git command в этой песочнице. Напиши help.`, err: true };
}

// Граф коммитов для рисования: у каждой ветки своя дорожка (lane)
export function graph(r) {
  const lanes = {};
  let next = 0;
  const laneOf = c => { const k = c.branch || '(detached)'; if (!(k in lanes)) lanes[k] = next++; return lanes[k]; };
  const nodes = r.order.map((id, i) => ({ id, x: i, lane: laneOf(r.commits[id]), msg: r.commits[id].msg, parents: r.commits[id].parents }));
  const labels = Object.entries(r.branches).map(([name, id]) => ({ name, id, head: name === r.head && !r.detached }));
  return { nodes, labels, lanes: Object.keys(lanes), head: headId(r) };
}
