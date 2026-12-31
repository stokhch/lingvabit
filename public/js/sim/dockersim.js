// Учебный симулятор Docker для песочницы. Настоящий Docker в браузере не запустить,
// поэтому здесь модель: образы, контейнеры, порты, тома, сети, логи, сборка и Compose.
// Чистые функции без DOM. exec(host, line) → { out, err }.

const IMAGES = {
  'hello-world': { size: '13kB', logs: ['Hello from Docker!', 'This message shows that your installation appears to be working correctly.'], cmd: '"/hello"', exits: true },
  nginx: { size: '192MB', logs: ['/docker-entrypoint.sh: Configuration complete; ready for start up', 'start worker processes'], cmd: '"nginx -g daemon off;"', port: 80 },
  postgres: { size: '438MB', logs: ['PostgreSQL init process complete; ready for start up.', 'database system is ready to accept connections'], cmd: '"postgres"', port: 5432, needs: 'POSTGRES_PASSWORD' },
  redis: { size: '117MB', logs: ['Ready to accept connections tcp'], cmd: '"redis-server"', port: 6379 },
  ubuntu: { size: '78MB', logs: [], cmd: '"/bin/bash"', exits: true },
  python: { size: '124MB', logs: [], cmd: '"python3"', exits: true },
  busybox: { size: '4MB', logs: [], cmd: '"sh"', exits: true }
};
const BUILD_FILE = ['FROM python:3.13-slim', 'WORKDIR /app', 'COPY requirements.txt .', 'RUN pip install -r requirements.txt', 'COPY . .', 'CMD ["python", "app.py"]'];
const COMPOSE = ['services:', '  db:', '    image: postgres:17', '    environment: [POSTGRES_PASSWORD=secret]', '    volumes: [pgdata:/var/lib/postgresql/data]', '  api:', '    build: .', '    ports: ["8000:8000"]', '    depends_on: [db]', 'volumes:', '  pgdata:'];

export function newHost() {
  return { images: {}, containers: {}, volumes: { }, networks: { bridge: true, host: true, none: true }, seq: 0, built: false };
}
const parse = line => (line.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(t => t.replace(/^["']|["']$/g, ''));
const hex = n => ((n * 2654435761) >>> 0).toString(16).padStart(8, '0') + 'a1b2';
const pad = (s, n) => String(s).padEnd(n);
const NAMES = ['brave_turing', 'happy_lovelace', 'quiet_hopper', 'eager_knuth', 'jolly_ritchie', 'calm_babbage'];
const repo = img => img.split(':')[0].split('/').pop();
const tagOf = img => img.includes(':') ? img.split(':')[1] : 'latest';

export const HELP = `Команды песочницы Docker (это симулятор, ничего настоящего не запускается):
  docker run [-d] [-it] [--rm] [--name имя] [-p 8080:80] [-e КЛЮЧ=знач] [-v том:/путь] [--network сеть] образ
  docker ps [-a] | docker images | docker pull образ[:тег] | docker rmi образ
  docker stop/start/rm [-f] имя | docker logs имя | docker exec имя команда | docker inspect имя
  docker build -t имя . | cat Dockerfile | cat compose.yaml
  docker volume create/ls/rm | docker network create/ls
  docker compose up -d | docker compose ps | docker compose logs | docker compose down
  curl localhost:ПОРТ | clear | reset`;

function pull(h, img, out) {
  const r = repo(img), key = `${r}:${tagOf(img)}`;
  if (h.images[key]) return true;
  if (!IMAGES[r] && r !== 'shop-api') { out.push(`Error response from daemon: pull access denied for ${r}, repository does not exist`); return false; }
  out.push(`Unable to find image '${key}' locally`, `${tagOf(img)}: Pulling from library/${r}`, 'Pull complete', `Status: Downloaded newer image for ${key}`);
  h.images[key] = { repo: r, tag: tagOf(img), id: hex(++h.seq).slice(0, 12), size: IMAGES[r]?.size || '150MB' };
  return true;
}
function find(h, ref) { return Object.values(h.containers).find(c => c.name === ref || c.id.startsWith(ref)); }
function portsFree(h, ports) { return !ports.some(p => Object.values(h.containers).some(c => c.status === 'running' && c.ports.some(q => q.host === p.host))); }

function run(h, a, out, extra = {}) {
  const o = { d: false, it: false, rm: false, name: null, ports: [], env: [], vols: [], net: 'bridge' };
  let i = 0;
  for (; i < a.length; i++) {
    const t = a[i];
    if (t === '-d') o.d = true; else if (t === '-it' || t === '-ti') o.it = true; else if (t === '--rm') o.rm = true;
    else if (t === '--name') o.name = a[++i]; else if (t === '-p') { const [hp, cp] = String(a[++i]).split(':'); o.ports.push({ host: +hp, cont: +cp }); }
    else if (t === '-e') o.env.push(a[++i]); else if (t === '-v') o.vols.push(a[++i]); else if (t === '--network') o.net = a[++i];
    else if (t.startsWith('-')) return { err: true, out: `unknown flag: ${t}` };
    else break;
  }
  const img = a[i], cmd = a.slice(i + 1).join(' ');
  if (!img) return { err: true, out: '"docker run" requires at least 1 argument.' };
  if (o.name && find(h, o.name)) return { err: true, out: `docker: Error response from daemon: Conflict. The container name "/${o.name}" is already in use.` };
  if (!h.networks[o.net]) return { err: true, out: `docker: Error response from daemon: network ${o.net} not found.` };
  if (!pull(h, img, out)) return { err: true, out: out.join('\n') };
  if (!portsFree(h, o.ports)) return { err: true, out: out.concat(`docker: Error response from daemon: Bind for 0.0.0.0:${o.ports[0].host} failed: port is already allocated.`).join('\n') };
  for (const v of o.vols) { const name = v.split(':')[0]; if (!name.startsWith('.') && !name.startsWith('/')) h.volumes[name] = h.volumes[name] || { name }; }
  const r = repo(img), spec = IMAGES[r] || { logs: ['Uvicorn running on http://0.0.0.0:8000'], cmd: '"python app.py"', port: 8000 };
  const id = hex(++h.seq);
  const name = o.name || NAMES[h.seq % NAMES.length] + '_' + h.seq;
  let logs = [...spec.logs], status = 'running';
  if (spec.needs && !o.env.some(e => e.startsWith(spec.needs + '='))) { logs = [`Error: Database is uninitialized and superuser password is not specified.`, `       You must specify ${spec.needs} to a non-empty value.`]; status = 'exited (1)'; }
  else if (spec.exits && !(o.it && /bash|sh/.test(cmd || spec.cmd))) status = 'exited (0)';
  if (r === 'busybox' && /^ping/.test(cmd)) {
    const target = cmd.split(' ').pop(), peer = find(h, target);
    logs = peer && peer.net === o.net && o.net !== 'bridge' ? [`PING ${target} (172.18.0.${peer.ip}): 56 data bytes`, `64 bytes from 172.18.0.${peer.ip}: seq=0 ttl=64 time=0.08 ms`] : [`ping: bad address '${target}'`];
  }
  const c = { id, name, image: img.includes(':') ? img : img, cmd: cmd ? `"${cmd}"` : spec.cmd, status, ports: o.ports, env: o.env, vols: o.vols, net: o.net, ip: 2 + Object.keys(h.containers).length, logs, ...extra };
  if (o.it && status === 'running' && spec.exits) { out.push(`root@${id.slice(0, 12)}:/# (это симулятор: внутри контейнера команды не выполняются, контейнер остановлен)`); c.status = 'exited (0)'; }
  if (!o.d && c.status !== 'running') out.push(...logs);
  else if (o.d) out.push(id + hex(h.seq + 7) + hex(h.seq + 9).slice(0, 8));
  else out.push(...logs);
  if (!(o.rm && c.status !== 'running')) h.containers[id] = c;
  return { out: out.join('\n'), err: c.status.startsWith('exited (1)') && !o.d };
}

function ps(h, all) {
  const rows = Object.values(h.containers).filter(c => all || c.status === 'running');
  const head = pad('CONTAINER ID', 15) + pad('IMAGE', 18) + pad('COMMAND', 22) + pad('STATUS', 14) + pad('PORTS', 22) + 'NAMES';
  return [head, ...rows.map(c => pad(c.id.slice(0, 12), 15) + pad(c.image, 18) + pad(c.cmd.slice(0, 20), 22) + pad(c.status === 'running' ? 'Up 5 seconds' : c.status.replace('exited', 'Exited'), 14) + pad(c.ports.map(p => `0.0.0.0:${p.host}->${p.cont}/tcp`).join(','), 22) + c.name)].join('\n');
}

export function exec(h, line) {
  const t = parse(line.trim());
  if (!t.length) return { out: '' };
  const E = out => ({ out, err: true });
  if (t[0] === 'help') return { out: HELP };
  if (t[0] === 'cat' && t[1] === 'Dockerfile') return { out: BUILD_FILE.join('\n') };
  if (t[0] === 'cat' && /compose\.ya?ml/.test(t[1] || '')) return { out: COMPOSE.join('\n') };
  if (t[0] === 'curl') {
    const port = +String(t[1] || '').split(':').pop();
    const c = Object.values(h.containers).find(x => x.status === 'running' && x.ports.some(p => p.host === port));
    if (!c) return E(`curl: (7) Failed to connect to localhost port ${port}: Connection refused`);
    const inner = c.ports.find(p => p.host === port).cont, spec = IMAGES[repo(c.image)];
    if (spec && spec.port && spec.port !== inner) return E('curl: (56) Recv failure: Connection reset by peer — внутри контейнера на этом порту никто не слушает');
    return { out: repo(c.image) === 'nginx' ? '<h1>Welcome to nginx!</h1>' : '{"status": "ok", "service": "shop-api"}' };
  }
  if (t[0] !== 'docker') return E(`${t[0]}: команда не найдена. Напиши help.`);
  const [, cmd, ...a] = t;
  const out = [];
  switch (cmd) {
    case '--version': case 'version': return { out: 'Docker version 27.3.1 (симулятор Лингвабита)' };
    case 'info': return { out: `Containers: ${Object.keys(h.containers).length}\n Running: ${Object.values(h.containers).filter(c => c.status === 'running').length}\nImages: ${Object.keys(h.images).length}\nStorage Driver: overlay2` };
    case 'run': return run(h, a, out);
    case 'ps': return { out: ps(h, a.includes('-a')) };
    case 'images': return { out: [pad('REPOSITORY', 34) + pad('TAG', 12) + pad('IMAGE ID', 15) + 'SIZE', ...Object.values(h.images).map(i => pad(i.repo, 34) + pad(i.tag, 12) + pad(i.id, 15) + i.size)].join('\n') };
    case 'pull': if (!a[0]) return E('"docker pull" requires exactly 1 argument.'); return pull(h, a[0], out) ? { out: out.join('\n') || `${a[0]}: Image is up to date` } : E(out.join('\n'));
    case 'rmi': {
      const key = Object.keys(h.images).find(k => k === a[0] || k === `${a[0]}:latest` || h.images[k].repo === a[0]);
      if (!key) return E(`Error response from daemon: No such image: ${a[0]}`);
      const user = Object.values(h.containers).find(c => `${repo(c.image)}:${tagOf(c.image)}` === key);
      if (user) return E(`Error response from daemon: conflict: unable to remove repository reference "${key}" (must force) - container ${user.id.slice(0, 12)} is using its referenced image`);
      delete h.images[key]; return { out: `Untagged: ${key}\nDeleted: sha256:${hex(7)}` };
    }
    case 'stop': case 'start': case 'rm': case 'logs': case 'inspect': case 'exec': {
      const force = a.includes('-f'), ref = a.find(x => !x.startsWith('-')), c = ref && find(h, ref);
      if (!c) return E(`Error response from daemon: No such container: ${ref || ''}`);
      if (cmd === 'stop') { c.status = 'exited (0)'; return { out: c.name }; }
      if (cmd === 'start') { const spec = IMAGES[repo(c.image)]; if (spec?.exits) return { out: c.name }; if (!portsFree(h, c.ports)) return E('Error: port is already allocated'); c.status = 'running'; return { out: c.name }; }
      if (cmd === 'rm') { if (c.status === 'running' && !force) return E(`Error response from daemon: cannot remove container "/${c.name}": container is running: stop the container before removing or force remove`); delete h.containers[c.id]; return { out: c.name }; }
      if (cmd === 'logs') return { out: c.logs.join('\n') || '(контейнер ничего не написал)' };
      if (cmd === 'inspect') return { out: JSON.stringify({ Name: '/' + c.name, Image: c.image, State: { Status: c.status }, Config: { Env: c.env }, Mounts: c.vols, NetworkSettings: { Networks: { [c.net]: { IPAddress: `172.18.0.${c.ip}` } } } }, null, 2) };
      if (c.status !== 'running') return E(`Error response from daemon: container ${c.id.slice(0, 12)} is not running`);
      const rest = a.filter(x => x !== ref && !x.startsWith('-')).join(' ');
      if (/psql/.test(rest)) return { out: 'psql (17.2)\nType "help" for help.\npostgres=#  (это симулятор: SQL выполняют в песочнице PostgreSQL)' };
      return { out: /^(sh|bash)$/.test(rest) ? `/ # (это симулятор: внутри ${c.name} команды не выполняются)` : `(выполнено в ${c.name}: ${rest})` };
    }
    case 'build': {
      const ti = a.indexOf('-t'), name = ti >= 0 ? a[ti + 1] : null;
      if (a[a.length - 1] !== '.') return E('"docker build" requires exactly 1 argument: контекст сборки, обычно точка');
      const steps = BUILD_FILE.map((s, i) => `#${i + 2} [${i + 1}/${BUILD_FILE.length}] ${s}${h.built && i < 4 ? ' CACHED' : ''}`);
      h.built = true;
      const tag = name || '<none>';
      h.images[`${repo(tag)}:${tagOf(tag)}`] = { repo: repo(tag), tag: tagOf(tag), id: hex(++h.seq).slice(0, 12), size: '162MB' };
      return { out: ['#1 load build definition from Dockerfile', ...steps, `#9 naming to docker.io/library/${tag} done`].join('\n') };
    }
    case 'volume': {
      if (a[0] === 'create') { if (!a[1]) return E('укажите имя тома'); h.volumes[a[1]] = { name: a[1] }; return { out: a[1] }; }
      if (a[0] === 'ls') return { out: ['DRIVER    VOLUME NAME', ...Object.keys(h.volumes).map(v => 'local     ' + v)].join('\n') };
      if (a[0] === 'rm') { if (Object.values(h.containers).some(c => c.vols.some(v => v.startsWith(a[1] + ':')))) return E(`Error response from daemon: remove ${a[1]}: volume is in use`); delete h.volumes[a[1]]; return { out: a[1] }; }
      return E('docker volume create | ls | rm');
    }
    case 'network': {
      if (a[0] === 'create') { if (!a[1]) return E('укажите имя сети'); h.networks[a[1]] = true; return { out: hex(++h.seq) }; }
      if (a[0] === 'ls') return { out: ['NAME      DRIVER', ...Object.keys(h.networks).map(n => pad(n, 10) + (n === 'host' ? 'host' : n === 'none' ? 'null' : 'bridge'))].join('\n') };
      return E('docker network create | ls');
    }
    case 'compose': {
      const sub = a[0];
      if (sub === 'up') {
        h.networks.app_default = true; h.volumes.app_pgdata = { name: 'app_pgdata' };
        if (!find(h, 'app-db-1')) run(h, ['-d', '--name', 'app-db-1', '-e', 'POSTGRES_PASSWORD=secret', '-v', 'app_pgdata:/var/lib/postgresql/data', '--network', 'app_default', 'postgres:17'], []);
        else find(h, 'app-db-1').status = 'running';
        if (!find(h, 'app-api-1')) run(h, ['-d', '--name', 'app-api-1', '-p', '8000:8000', '--network', 'app_default', 'shop-api'], []);
        else find(h, 'app-api-1').status = 'running';
        return { out: ' ✔ Network app_default  Created\n ✔ Volume "app_pgdata"  Created\n ✔ Container app-db-1   Started\n ✔ Container app-api-1  Started' };
      }
      const mine = Object.values(h.containers).filter(c => c.name.startsWith('app-'));
      if (sub === 'ps') return { out: ['NAME        SERVICE   STATUS    PORTS', ...mine.map(c => pad(c.name, 12) + pad(c.name.split('-')[1], 10) + pad(c.status === 'running' ? 'running' : 'exited', 10) + c.ports.map(p => `0.0.0.0:${p.host}->${p.cont}/tcp`).join(','))].join('\n') };
      if (sub === 'logs') return { out: mine.flatMap(c => c.logs.map(l => `${c.name.split('-')[1].padEnd(4)}| ${l}`)).join('\n') || 'нет запущенных сервисов' };
      if (sub === 'down') { for (const c of mine) delete h.containers[c.id]; delete h.networks.app_default; return { out: ' ✔ Container app-api-1  Removed\n ✔ Container app-db-1   Removed\n ✔ Network app_default  Removed\n(том app_pgdata с данными остался)' }; }
      return E('docker compose up -d | ps | logs | down');
    }
  }
  return E(`docker: '${cmd}' is not a docker command. Напиши help.`);
}
