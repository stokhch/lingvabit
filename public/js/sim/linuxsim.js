// Учебный терминал Linux для песочницы: виртуальная файловая система в памяти, процессы, права и пакеты.
// Ничего настоящего не выполняется. Чистые функции без DOM — их проверяют тесты.
// make() → состояние, exec(state, line) → { out, err }. Миссии проверяются по состоянию.

const HOME = '/home/bit';
const D = (mode = 'rwxr-xr-x', owner = 'bit') => ({ t: 'd', mode, owner });
const F = (c, mode = 'rw-r--r--', owner = 'bit') => ({ t: 'f', c, mode, owner });

export function make() {
  return {
    cwd: HOME, prev: HOME,
    fs: {
      '/': D('rwxr-xr-x', 'root'), '/bin': D('rwxr-xr-x', 'root'), '/etc': D('rwxr-xr-x', 'root'), '/home': D('rwxr-xr-x', 'root'),
      '/tmp': D('rwxrwxrwt', 'root'), '/usr': D('rwxr-xr-x', 'root'), '/var': D('rwxr-xr-x', 'root'), '/root': D('rwx------', 'root'),
      '/etc/hostname': F('lingvabit\n', 'rw-r--r--', 'root'),
      '/etc/os-release': F('NAME="Учебный Linux Лингвабита"\nVERSION="1.0"\n', 'rw-r--r--', 'root'),
      '/root/secret.txt': F('Сюда может заглянуть только root.\n', 'rw-------', 'root'),
      '/var/log': D('rwxr-xr-x', 'root'),
      '/var/log/system.log': F('09:00 система запущена\n09:01 сеть подключена\n09:05 ошибка: диск почти заполнен\n09:07 бит вошёл в систему\n', 'rw-r--r--', 'root'),
      [HOME]: D(),
      [HOME + '/readme.txt']: F('Привет! Это учебный терминал.\nНапиши help, чтобы увидеть команды.\nМиссии — рядом с терминалом.\n'),
      [HOME + '/hello.sh']: F('echo Привет из скрипта!\necho Скрипт — это команды, записанные в файл.\n'),
      [HOME + '/games']: D(),
      [HOME + '/games/snake.txt']: F('Змейка: рекорд 42\n'),
      [HOME + '/games/secret.txt']: F('Пароль от сундука: ЖУК-2026\nНикому не говори!\n'),
      [HOME + '/docs']: D(),
      [HOME + '/docs/shopping.txt']: F('хлеб\nмолоко\nсыр\nяблоки\nмолоко шоколадное\n'),
      [HOME + '/docs/.hidden']: F('Ты нашёл скрытый файл! Имена скрытых файлов начинаются с точки.\n')
    },
    procs: [{ pid: 1, cmd: 'systemd', user: 'root', cpu: 0.1 }, { pid: 412, cmd: 'sshd', user: 'root', cpu: 0.0 }, { pid: 873, cmd: 'music-player', user: 'bit', cpu: 1.2 }, { pid: 1337, cmd: 'zombie-game', user: 'bit', cpu: 99.0 }],
    pkgs: [], flags: {}, ran: []
  };
}

export const HELP = `Команды учебного терминала (настоящая система не пострадает):
  pwd · ls [-l] [-a] [папка] · cd папка · cd .. · cd ~ · tree
  mkdir [-p] папка · touch файл · cat файл · head/tail [-n N] файл · wc [-l] файл
  echo текст · echo текст > файл · echo текст >> файл
  cp что куда · mv что куда · rm [-r] что · rmdir папка
  grep [-i] [-c] слово файл · команда | grep слово · команда | wc -l
  chmod +x файл · chmod 644 файл · ./скрипт.sh · whoami · sudo команда
  ps · top · kill PID · apt install пакет · man команда · ssh имя@сервер
  history · date · clear · reset`;

const MAN = {
  ls: 'ls — показать файлы в папке. -l подробно (права, владелец, размер), -a вместе со скрытыми.',
  cd: 'cd — перейти в папку. cd .. — на уровень выше, cd ~ — домой, cd / — в корень, cd - — назад.',
  pwd: 'pwd — print working directory: показать, в какой папке ты сейчас.',
  cat: 'cat — показать содержимое файла. Название от слова concatenate — «склеить».',
  grep: 'grep — найти строки со словом. -i без учёта больших букв, -c только посчитать.',
  chmod: 'chmod — поменять права. +x — разрешить запуск. 644 = rw-r--r--, 755 = rwxr-xr-x.',
  rm: 'rm — удалить файл. rm -r — удалить папку со всем содержимым. Корзины нет — осторожно!',
  mkdir: 'mkdir — создать папку. -p — создать сразу всю цепочку папок.',
  sudo: 'sudo — выполнить команду от имени администратора (root). Нужен для установки программ и системных файлов.',
  kill: 'kill — остановить процесс по номеру PID. Номер можно узнать командой ps.',
  apt: 'apt — менеджер пакетов: apt install имя устанавливает программу (нужен sudo).',
  echo: 'echo — напечатать текст. > записать в файл (старое содержимое пропадёт), >> дописать в конец.',
  ps: 'ps — список запущенных процессов с номерами PID.',
  man: 'man — справка по команде. Выход из настоящего man — клавиша q.'
};

const PKGS = { cowsay: 'корова, которая говорит', sl: 'паровоз, который едет по экрану', fortune: 'случайная мудрость', htop: 'красивый диспетчер процессов', tree: 'дерево папок' };
const FORTUNES = ['Лучший способ научиться — попробовать.', 'Ошибка — это просто подсказка.', 'Сохраняй файлы почаще.', 'Компьютер делает ровно то, что ты написал.'];

const base = p => p.split('/').filter(Boolean).pop() || '/';
const parent = p => { const a = p.split('/').filter(Boolean); a.pop(); return '/' + a.join('/'); };
const join = (a, b) => (a === '/' ? '' : a) + '/' + b;
export function resolve(s, p) {
  if (!p || p === '~') return HOME;
  if (p === '-') return s.prev;
  const parts = (p.startsWith('/') ? p : p.startsWith('~/') ? HOME + p.slice(1) : s.cwd + '/' + p).split('/');
  const out = [];
  for (const x of parts) { if (!x || x === '.') continue; if (x === '..') out.pop(); else out.push(x); }
  return '/' + out.join('/');
}
const children = (s, dir) => Object.keys(s.fs).filter(k => k !== dir && parent(k) === dir).sort();
const canWrite = (s, path, root) => root || (s.fs[path]?.owner ?? s.fs[parent(path)]?.owner) === 'bit' || path.startsWith('/tmp/');
const canRead = (s, path, root) => root || !(s.fs[path] && s.fs[path].mode[6] !== 'r' && s.fs[path].owner !== 'bit') && !path.startsWith('/root');
const short = p => p === HOME ? '~' : p.startsWith(HOME + '/') ? '~' + p.slice(HOME.length) : p;
export const prompt = s => `bit@lingvabit:${short(s.cwd)}$ `;

const parse = line => (line.match(/"[^"]*"|'[^']*'|>>|>|\||[^\s|>]+/g) || []).map(t => /^["'].*["']$/.test(t) ? { q: t.slice(1, -1) } : t);
const txt = t => typeof t === 'string' ? t : t.q;
const modeNum = m => [0, 3, 6].map(i => (m[i] === 'r' ? 4 : 0) + (m[i + 1] === 'w' ? 2 : 0) + (m[i + 2] === 'x' || m[i + 2] === 't' ? 1 : 0)).join('');
const numMode = n => n.split('').map(d => (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-')).join('');

function cow(text) {
  const t = text || 'Му!'; const line = '-'.repeat(t.length + 2);
  return ` ${line}\n< ${t} >\n ${line}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||`;
}

export function exec(s, line) {
  s.ran = s.ran || []; s.flags = s.flags || {};
  const raw = line.trim();
  if (!raw) return { out: '' };
  s.hist = [...(s.hist || []), raw].slice(-50);
  // конвейер: вывод одной команды становится входом следующей
  const stages = [];
  let cur = [];
  for (const t of parse(raw)) { if (t === '|') { stages.push(cur); cur = []; } else cur.push(t); }
  stages.push(cur);
  let input = null, res = { out: '' };
  for (const [i, st] of stages.entries()) {
    if (!st.length) return { out: 'Ошибка: пустая часть конвейера рядом с |', err: true };
    res = one(s, st, input, i < stages.length - 1);
    if (res.err) return res;
    input = res.out;
  }
  return res;
}

function one(s, tokens, input, piped = false) {
  let root = false;
  if (tokens[0] === 'sudo') { root = true; tokens = tokens.slice(1); if (!tokens.length) return { out: 'sudo: какую команду выполнить?', err: true }; s.flags.sudo = true; }
  // перенаправление > и >>
  let redirect = null;
  const ri = tokens.findIndex(t => t === '>' || t === '>>');
  if (ri >= 0) { redirect = { mode: tokens[ri], file: txt(tokens[ri + 1] || '') }; tokens = tokens.slice(0, ri); if (!redirect.file) return { out: 'Ошибка: после > нужно имя файла', err: true }; }
  const [cmd0, ...rest] = tokens;
  const cmd = txt(cmd0);
  const flags = rest.filter(t => typeof t === 'string' && /^-[a-zA-Z]+$/.test(t)).join('').replace(/-/g, '');
  const args = rest.filter(t => !(typeof t === 'string' && /^-[a-zA-Z]+$/.test(t))).map(txt);
  const r = run(s, cmd, args, flags, root, input, rest.map(txt), piped || !!redirect);
  if (!r.err) s.ran = [...new Set([...s.ran, cmd])];
  if (redirect && !r.err) {
    const path = resolve(s, redirect.file);
    if (s.fs[path]?.t === 'd') return { out: `${redirect.file}: это папка`, err: true };
    if (!s.fs[parent(path)]) return { out: `${redirect.file}: нет такой папки`, err: true };
    if (!canWrite(s, path, root)) return { out: `${redirect.file}: нет прав на запись (попробуй sudo)`, err: true };
    const text = r.out ? r.out + '\n' : '';
    s.fs[path] = F(redirect.mode === '>>' && s.fs[path] ? s.fs[path].c + text : text, s.fs[path]?.mode, s.fs[path]?.owner || (root ? 'root' : 'bit'));
    return { out: '' };
  }
  return r;
}

function run(s, cmd, a, fl, root, input, rawArgs, piped) {
  const E = out => ({ out, err: true });
  const need = n => a.length < n;
  const file = p => s.fs[resolve(s, p)];
  const readFile = p => {
    const path = resolve(s, p), f = s.fs[path];
    if (!f) return [null, E(`${p}: нет такого файла или папки`)];
    if (f.t === 'd') return [null, E(`${p}: это папка, а не файл`)];
    if (!canRead(s, path, root)) return [null, E(`${p}: доступ запрещён (Permission denied)`)];
    return [f.c, null];
  };
  const textIn = () => { if (a.length) { const [c, e] = readFile(a[a.length - 1]); return [c, e]; } return input !== null ? [input + (input.endsWith('\n') ? '' : '\n'), null] : [null, E(`${cmd}: какой файл?`)]; };
  switch (cmd) {
    case 'help': return { out: HELP };
    case 'pwd': return { out: s.cwd };
    case 'whoami': return { out: root ? 'root' : 'bit' };
    case 'date': return { out: new Date().toLocaleString('ru-RU') };
    case 'history': return { out: (s.hist || []).map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n') };
    case 'man': return need(1) ? E('man: по какой команде справка? Например: man ls') : { out: MAN[a[0]] || `Справки по ${a[0]} в учебном терминале нет. Попробуй: ${Object.keys(MAN).join(', ')}` };
    case 'echo': return { out: a.join(' ') };
    case 'ls': {
      const path = resolve(s, a[0] || '.'), f = s.fs[path];
      if (!f) return E(`ls: ${a[0]}: нет такого файла или папки`);
      if (!canRead(s, path, root)) return E(`ls: ${a[0]}: доступ запрещён (Permission denied)`);
      const list = f.t === 'd' ? children(s, path).filter(k => fl.includes('a') || !base(k).startsWith('.')) : [path];
      if (fl.includes('a')) s.flags.hidden = true;
      if (!fl.includes('l')) return { out: list.map(k => base(k) + (s.fs[k].t === 'd' ? '/' : '')).join(piped ? '\n' : '  ') };
      return { out: list.map(k => { const x = s.fs[k]; return `${x.t === 'd' ? 'd' : '-'}${x.mode} ${x.owner.padEnd(4)} ${String(x.t === 'd' ? 4096 : new TextEncoder().encode(x.c).length).padStart(5)} ${base(k)}`; }).join('\n') || 'итого 0' };
    }
    case 'tree': {
      const walk = (dir, pre) => children(s, dir).filter(k => !base(k).startsWith('.')).map((k, i, arr) => { const last = i === arr.length - 1; return `${pre}${last ? '└── ' : '├── '}${base(k)}${s.fs[k].t === 'd' ? '/\n' + walk(k, pre + (last ? '    ' : '│   ')) : ''}`; }).join('\n').replace(/\n+$/, '');
      return { out: '.\n' + walk(s.cwd, '') };
    }
    case 'cd': {
      const path = resolve(s, a[0]);
      if (!s.fs[path]) return E(`cd: ${a[0]}: нет такой папки`);
      if (s.fs[path].t !== 'd') return E(`cd: ${a[0]}: это файл, а не папка`);
      if (!canRead(s, path, root)) return E(`cd: ${a[0]}: доступ запрещён (Permission denied)`);
      s.prev = s.cwd; s.cwd = path; return { out: '' };
    }
    case 'mkdir': {
      if (need(1)) return E('mkdir: как назвать папку?');
      for (const p of a) {
        const path = resolve(s, p);
        if (s.fs[path]) { if (fl.includes('p')) continue; return E(`mkdir: ${p}: уже существует`); }
        if (!s.fs[parent(path)] && !fl.includes('p')) return E(`mkdir: ${p}: нет папки ${short(parent(path))} (добавь -p)`);
        if (!canWrite(s, parent(path), root) && !path.startsWith(HOME)) return E(`mkdir: ${p}: нет прав (попробуй sudo)`);
        const chain = []; for (let q = path; !s.fs[q]; q = parent(q)) chain.unshift(q);
        for (const q of chain) s.fs[q] = D('rwxr-xr-x', root ? 'root' : 'bit');
      }
      return { out: '' };
    }
    case 'touch': {
      if (need(1)) return E('touch: как назвать файл?');
      for (const p of a) {
        const path = resolve(s, p);
        if (!s.fs[parent(path)]) return E(`touch: ${p}: нет такой папки`);
        if (!canWrite(s, path, root)) return E(`touch: ${p}: нет прав (попробуй sudo)`);
        if (!s.fs[path]) s.fs[path] = F('', 'rw-r--r--', root ? 'root' : 'bit');
      }
      return { out: '' };
    }
    case 'cat': {
      if (!a.length && input !== null) return { out: input };
      if (need(1)) return E('cat: какой файл показать?');
      const outs = [];
      for (const p of a) { const [c, e] = readFile(p); if (e) return e; outs.push(c); if (resolve(s, p) === HOME + '/games/secret.txt') s.flags.secret = true; if (base(p) === '.hidden') s.flags.hidden = true; }
      return { out: outs.join('').replace(/\n$/, '') };
    }
    case 'head': case 'tail': {
      const ni = rawArgs.indexOf('-n'), n = ni >= 0 ? Math.max(0, parseInt(rawArgs[ni + 1], 10) || 10) : 10;
      const files = ni >= 0 ? a.filter(x => x !== rawArgs[ni + 1]) : a;
      const [c, e] = files.length ? readFile(files[files.length - 1]) : textIn(); if (e) return e;
      const lines = c.replace(/\n$/, '').split('\n');
      return { out: (cmd === 'head' ? lines.slice(0, n) : lines.slice(-n)).join('\n') };
    }
    case 'wc': {
      const [c, e] = textIn(); if (e) return e;
      const lines = c ? c.replace(/\n$/, '').split('\n').length : 0;
      if (fl.includes('l')) { s.flags.wc = true; return { out: String(lines) }; }
      return { out: `${lines} строк, ${c.split(/\s+/).filter(Boolean).length} слов, ${c.length} символов` };
    }
    case 'grep': {
      if (need(1)) return E('grep: какое слово искать? Например: grep молоко docs/shopping.txt');
      const word = a[0];
      let c;
      if (a.length > 1) { const [x, e] = readFile(a[1]); if (e) return e; c = x; } else if (input !== null) c = input; else return E('grep: в каком файле искать?');
      const ci = fl.includes('i');
      const hits = c.replace(/\n$/, '').split('\n').filter(l => (ci ? l.toLowerCase().includes(word.toLowerCase()) : l.includes(word)));
      s.flags.grep = true;
      if (fl.includes('c')) return { out: String(hits.length) };
      return { out: hits.join('\n') };
    }
    case 'cp': case 'mv': {
      if (need(2)) return E(`${cmd}: что и куда? Например: ${cmd} readme.txt docs/`);
      const from = resolve(s, a[0]); let to = resolve(s, a[1]);
      if (!s.fs[from]) return E(`${cmd}: ${a[0]}: нет такого файла или папки`);
      if (s.fs[to]?.t === 'd') to = join(to, base(from));
      if (!s.fs[parent(to)]) return E(`${cmd}: ${a[1]}: нет такой папки`);
      if (!canWrite(s, to, root) || (cmd === 'mv' && !canWrite(s, from, root))) return E(`${cmd}: нет прав (попробуй sudo)`);
      if (s.fs[from].t === 'd' && cmd === 'cp' && !fl.includes('r')) return E(`cp: ${a[0]} — папка. Чтобы скопировать папку, добавь -r`);
      if (to === from || to.startsWith(from + '/')) return E(`${cmd}: нельзя положить папку саму в себя`);
      for (const k of Object.keys(s.fs).filter(k => k === from || k.startsWith(from + '/'))) {
        s.fs[to + k.slice(from.length)] = { ...s.fs[k] };
        if (cmd === 'mv') Reflect.deleteProperty(s.fs, k);
      }
      if (cmd === 'mv' && (s.cwd === from || s.cwd.startsWith(from + '/'))) s.cwd = to + s.cwd.slice(from.length);
      return { out: '' };
    }
    case 'rm': case 'rmdir': {
      if (need(1)) return E(`${cmd}: что удалить?`);
      for (const p of a) {
        const path = resolve(s, p), f = s.fs[path];
        if (path === '/' || path === HOME || path === '/home') return E(`${cmd}: ${p}: Лингвабит не даст удалить ${path === '/' ? 'всю систему' : 'домашнюю папку'}. В настоящем Linux так можно потерять всё!`);
        if (!f) return E(`${cmd}: ${p}: нет такого файла или папки`);
        if (!canWrite(s, path, root)) return E(`${cmd}: ${p}: нет прав (Permission denied)`);
        const kids = children(s, path);
        if (f.t === 'd' && cmd === 'rm' && !fl.includes('r')) return E(`rm: ${p} — папка. Для папки нужен rm -r (осторожно: удалит всё внутри)`);
        if (cmd === 'rmdir' && f.t !== 'd') return E(`rmdir: ${p}: это не папка`);
        if (cmd === 'rmdir' && kids.length) return E(`rmdir: ${p}: папка не пустая`);
        for (const k of Object.keys(s.fs).filter(k => k === path || k.startsWith(path + '/'))) Reflect.deleteProperty(s.fs, k);
        if (s.cwd === path || s.cwd.startsWith(path + '/')) s.cwd = parent(path);
      }
      return { out: '' };
    }
    case 'chmod': {
      if (need(2)) return E('chmod: какие права и какому файлу? Например: chmod +x hello.sh');
      const [m, p] = a, path = resolve(s, p), f = s.fs[path];
      if (!f) return E(`chmod: ${p}: нет такого файла`);
      if (!canWrite(s, path, root)) return E(`chmod: ${p}: это не твой файл (попробуй sudo)`);
      if (/^[0-7]{3}$/.test(m)) f.mode = numMode(m);
      else if (/^[ugoa]*[+-][rwx]+$/.test(m)) {
        const [who, ops] = m.split(/[+-]/), add = m.includes('+'), sets = !who || who.includes('a') ? [0, 1, 2] : [...who].map(c => ({ u: 0, g: 1, o: 2 })[c]);
        const arr = f.mode.split('');
        for (const i of sets) for (const o of ops) { const j = i * 3 + 'rwx'.indexOf(o); arr[j] = add ? o : '-'; }
        f.mode = arr.join('');
      } else return E(`chmod: непонятные права «${m}». Примеры: +x, -w, 644, 755`);
      return { out: '' };
    }
    case 'ps': return { out: '  PID ПОЛЬЗ. КОМАНДА\n' + s.procs.map(p => `${String(p.pid).padStart(5)} ${p.user.padEnd(6)} ${p.cmd}`).join('\n') };
    case 'top': case 'htop': {
      if (cmd === 'htop' && !s.pkgs.includes('htop')) return E('htop: команда не найдена. Установи: sudo apt install htop');
      return { out: 'Процессы (снимок, в настоящем top список обновляется, выход — q):\n  PID  CPU%  КОМАНДА\n' + [...s.procs].sort((x, y) => y.cpu - x.cpu).map(p => `${String(p.pid).padStart(5)} ${p.cpu.toFixed(1).padStart(5)}  ${p.cmd}`).join('\n') };
    }
    case 'kill': {
      if (need(1)) return E('kill: какой процесс? Напиши его номер PID из ps');
      const pid = Number(a[a.length - 1]), p = s.procs.find(x => x.pid === pid);
      if (!p) return E(`kill: процесса ${a[a.length - 1]} нет`);
      if (p.user === 'root' && !root) return E(`kill: ${pid}: это системный процесс, нет прав`);
      if (p.pid === 1) return E('kill: systemd — главный процесс системы, его не останавливают');
      s.procs = s.procs.filter(x => x !== p);
      return { out: `Процесс ${pid} (${p.cmd}) остановлен.` };
    }
    case 'apt': case 'apt-get': {
      if (a[0] === 'update') return root ? { out: 'Список пакетов обновлён.' } : E('apt: нужны права администратора. Попробуй: sudo apt update');
      if (a[0] === 'list') return { out: Object.entries(PKGS).map(([k, v]) => `${k} — ${v}${s.pkgs.includes(k) ? ' [установлен]' : ''}`).join('\n') };
      if (a[0] !== 'install' && a[0] !== 'remove') return E('apt: используй apt install имя, apt remove имя или apt list');
      if (!root) return E('apt: нужны права администратора (Permission denied). Попробуй: sudo apt install ' + (a[1] || 'имя'));
      const name = a[1];
      if (!name) return E('apt: какой пакет?');
      if (!PKGS[name]) return E(`apt: пакет ${name} не найден. Есть: ${Object.keys(PKGS).join(', ')}`);
      if (a[0] === 'remove') { s.pkgs = s.pkgs.filter(x => x !== name); return { out: `Пакет ${name} удалён.` }; }
      if (!s.pkgs.includes(name)) s.pkgs = [...s.pkgs, name];
      return { out: `Скачиваю ${name}… готово.\nУстанавливаю ${name} (${PKGS[name]})… готово.\nТеперь попробуй команду: ${name}` };
    }
    case 'cowsay': if (!s.pkgs.includes('cowsay')) return E('cowsay: команда не найдена. Установи: sudo apt install cowsay'); s.flags.cow = true; return { out: cow(a.join(' ') || (input || '').trim()) };
    case 'fortune': if (!s.pkgs.includes('fortune')) return E('fortune: команда не найдена. Установи: sudo apt install fortune'); return { out: FORTUNES[(s.hist?.length || 0) % FORTUNES.length] };
    case 'sl': if (!s.pkgs.includes('sl')) return E('sl: команда не найдена (может, ты хотел ls?). Или установи: sudo apt install sl'); return { out: '      ====        ________\n  _D _|  |_______/        \\__I_I_____===__\n   |(_)---  |   H\\________/ |   |        =|\n   /     |  |   H  |  |     |   |         |\n  |      |  |   H  |__--------------------|\n  | ________|___H__/__|_____/[][]~\\_______|\n  |/ |   |-----------I_____I [][] []  D   |\n__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___\n |/-=|___|=    ||    ||    ||    |_____/~\\\n  \\_/      \\O=====O=====O=====O_/      \\_/   Чух-чух!' };
    case 'ssh': {
      if (need(1) || !a[0].includes('@')) return E('ssh: куда подключиться? Например: ssh bit@server');
      return { out: `Подключаюсь к ${a[0].split('@')[1]}… (это учебный терминал, настоящего подключения нет)\nВ жизни ssh спросит пароль или использует ключ и откроет терминал удалённого компьютера. Выход — exit.` };
    }
    case 'exit': return { out: 'В настоящем терминале exit закрывает сеанс. Тут он ничего не делает.' };
    case 'nano': case 'vim': case 'vi': return { out: `${cmd} — текстовый редактор. В учебном терминале его нет: пиши в файл через echo текст > файл или echo текст >> файл.` };
    default: {
      if (cmd.startsWith('./') || cmd.startsWith('/') || cmd.startsWith('~/')) {
        const path = resolve(s, cmd), f = s.fs[path];
        if (!f) return E(`${cmd}: нет такого файла`);
        if (f.t === 'd') return E(`${cmd}: это папка`);
        if (f.mode[2] !== 'x') return E(`${cmd}: нет права на запуск (Permission denied). Дай его: chmod +x ${base(path)}`);
        const outs = [];
        for (const l of f.c.split('\n').filter(x => x.trim() && !x.startsWith('#'))) { const r = exec(s, l); outs.push(r.out); if (r.err) break; }
        s.flags.script = true;
        return { out: outs.filter(Boolean).join('\n') };
      }
      return E(`${cmd}: команда не найдена. Напиши help, чтобы увидеть список.`);
    }
  }
}

// Миссии песочницы: каждая проверяется по состоянию терминала
export const MISSIONS = [
  { t: 'Узнай, в какой ты папке', hint: 'pwd', ok: s => s.ran?.includes('pwd') },
  { t: 'Посмотри, какие тут файлы', hint: 'ls', ok: s => s.ran?.includes('ls') },
  { t: 'Зайди в папку games', hint: 'cd games', ok: s => s.cwd === HOME + '/games' || !!s.flags?.secret },
  { t: 'Прочитай секретный файл в games', hint: 'cat secret.txt', ok: s => !!s.flags?.secret },
  { t: 'Найди скрытый файл в docs', hint: 'ls -a ~/docs', ok: s => !!s.flags?.hidden },
  { t: 'Создай папку project', hint: 'mkdir ~/project', ok: s => Object.keys(s.fs).some(k => base(k) === 'project' && s.fs[k].t === 'd') },
  { t: 'Запиши текст в файл note.txt', hint: 'echo Привет > note.txt', ok: s => Object.keys(s.fs).some(k => base(k) === 'note.txt' && s.fs[k].c.trim()) },
  { t: 'Найди «молоко» в списке покупок', hint: 'grep молоко ~/docs/shopping.txt', ok: s => !!s.flags?.grep },
  { t: 'Запусти скрипт hello.sh', hint: 'chmod +x ~/hello.sh, потом ~/hello.sh', ok: s => !!s.flags?.script },
  { t: 'Останови зависшую игру', hint: 'ps, потом kill 1337', ok: s => !s.procs.some(p => p.cmd === 'zombie-game') },
  { t: 'Установи cowsay и заставь корову говорить', hint: 'sudo apt install cowsay, потом cowsay Привет', ok: s => !!s.flags?.cow }
];
export const missionsDone = s => MISSIONS.filter(m => m.ok(s)).length;
