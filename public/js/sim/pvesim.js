// Учебный симулятор консоли Proxmox VE для песочницы. Настоящий гипервизор в браузере не запустить,
// поэтому здесь модель узла: ВМ (qm), контейнеры (pct), хранилища, снимки, бэкапы и кластер.
// Чистые функции без DOM. exec(node, line) → { out, err }.

export function newNode() {
  return {
    name: 'pve1',
    vms: { 100: { id: 100, name: 'kassa', status: 'stopped', mem: 2048, cores: 2, disk: 32, snaps: [] } },
    cts: { 200: { id: 200, name: 'site', status: 'running', mem: 512, cores: 1, disk: 8, template: 'debian-12-standard', snaps: [] } },
    backups: [],
    storage: [{ name: 'local', type: 'dir', total: 100, used: 12, content: 'iso,vztmpl,backup' }, { name: 'local-lvm', type: 'lvmthin', total: 400, used: 40, content: 'images,rootdir' }],
    templates: ['debian-12-standard_12.7-1_amd64.tar.zst', 'ubuntu-24.04-standard_24.04-2_amd64.tar.zst', 'alpine-3.20-default_20240908_amd64.tar.xz'],
    cluster: null
  };
}
const parse = line => (line.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(t => t.replace(/^["']|["']$/g, ''));
const opt = (a, name, def) => { const i = a.indexOf('--' + name); return i >= 0 && a[i + 1] !== undefined ? a[i + 1] : def; };
const pad = (s, n) => String(s).padEnd(n);
const used = n => Object.values(n.vms).reduce((s, v) => s + v.disk, 0) + Object.values(n.cts).reduce((s, c) => s + c.disk, 0);

export const HELP = `Команды песочницы Proxmox (это симулятор, ничего настоящего не ломается):
  qm list | qm create ID --name имя [--memory 2048 --cores 2] | qm start/stop/shutdown/reboot ID
  qm config ID | qm set ID --memory 4096 | qm snapshot ID имя | qm listsnapshot ID | qm rollback ID имя
  qm clone ID НОВЫЙ --name имя | qm destroy ID | qm migrate ID pve2
  pct list | pct create ID local:vztmpl/шаблон --hostname имя | pct start/stop/enter ID | pct destroy ID
  pveam available | pveam list local | pvesm status
  vzdump ID [--mode snapshot] | qmrestore файл НОВЫЙ_ID
  pvecm status | pvecm create имя | pvecm add IP | pveversion | clear | reset`;

function vmOrCt(n, kind, id) { return (kind === 'qm' ? n.vms : n.cts)[id]; }

export function exec(n, line) {
  const t = parse(line.trim());
  if (!t.length) return { out: '' };
  const [cmd, sub, ...a] = t;
  const E = out => ({ out, err: true });
  if (cmd === 'help') return { out: HELP };
  if (cmd === 'pveversion') return { out: 'pve-manager/8.3.0 (симулятор Лингвабита)' };
  if (cmd === 'qm' || cmd === 'pct') {
    const list = cmd === 'qm' ? n.vms : n.cts, what = cmd === 'qm' ? 'VM' : 'CT';
    const id = Number(a[0] ?? NaN);
    if (sub === 'list') {
      const rows = Object.values(list).sort((x, y) => x.id - y.id);
      return { out: cmd === 'qm'
        ? [`${pad('VMID', 6)}${pad('NAME', 14)}${pad('STATUS', 10)}${pad('MEM(MB)', 9)}BOOTDISK(GB)`, ...rows.map(v => `${pad(v.id, 6)}${pad(v.name, 14)}${pad(v.status, 10)}${pad(v.mem, 9)}${v.disk}`)].join('\n')
        : [`${pad('VMID', 6)}${pad('Status', 10)}Name`, ...rows.map(c => `${pad(c.id, 6)}${pad(c.status, 10)}${c.name}`)].join('\n') };
    }
    if (sub === 'create') {
      if (!id || id < 100) return E(`Нужен номер ${what} от 100: ${cmd} create 101 ...`);
      if (n.vms[id] || n.cts[id]) return E(`unable to create ${what} ${id}: config file already exists`);
      if (cmd === 'qm') { n.vms[id] = { id, name: opt(a, 'name', 'vm' + id), status: 'stopped', mem: Number(opt(a, 'memory', 2048)), cores: Number(opt(a, 'cores', 1)), disk: 32, snaps: [] }; return { out: `Создана ВМ ${id} (${n.vms[id].name})` }; }
      const tpl = a[1] || '';
      if (!tpl.includes('vztmpl/')) return E('Укажи шаблон: pct create 201 local:vztmpl/debian-12-standard_12.7-1_amd64.tar.zst --hostname web');
      n.cts[id] = { id, name: opt(a, 'hostname', 'ct' + id), status: 'stopped', mem: Number(opt(a, 'memory', 512)), cores: Number(opt(a, 'cores', 1)), disk: 8, template: tpl.split('/').pop(), snaps: [] };
      return { out: `extracting archive '${tpl}'\nTotal bytes read: 524288000\nСоздан контейнер ${id} (${n.cts[id].name})` };
    }
    const x = vmOrCt(n, cmd, id);
    if (!x && sub !== 'listsnapshot') return E(`Configuration file 'nodes/${n.name}/${cmd === 'qm' ? 'qemu-server' : 'lxc'}/${a[0]}.conf' does not exist`);
    switch (sub) {
      case 'start': if (x.status === 'running') return E(`${what} ${id} already running`); x.status = 'running'; return { out: '' };
      case 'stop': case 'shutdown': if (x.status !== 'running') return E(`${what} ${id} not running`); x.status = 'stopped'; return { out: '' };
      case 'reboot': if (x.status !== 'running') return E(`${what} ${id} not running`); return { out: `${what} ${id} перезагружена` };
      case 'enter': if (cmd !== 'pct') break; if (x.status !== 'running') return E(`CT ${id} not running`); return { out: `root@${x.name}:~# (в симуляторе внутрь не зайти — exit)` };
      case 'config': return { out: `name: ${x.name}\nmemory: ${x.mem}\ncores: ${x.cores}\n${cmd === 'qm' ? `scsi0: local-lvm:vm-${id}-disk-0,size=${x.disk}G\nnet0: virtio,bridge=vmbr0` : `rootfs: local-lvm:vm-${id}-disk-0,size=${x.disk}G\nostemplate: ${x.template}\nnet0: name=eth0,bridge=vmbr0,ip=dhcp`}` };
      case 'set': x.mem = Number(opt(a, 'memory', x.mem)); x.cores = Number(opt(a, 'cores', x.cores)); x.name = opt(a, 'name', x.name); return { out: '' };
      case 'snapshot': if (!a[1]) return E('Укажи имя снимка: qm snapshot 100 before-update'); x.snaps.push(a[1]); return { out: `Снимок '${a[1]}' создан` };
      case 'listsnapshot': return x ? { out: [...x.snaps.map(s => `\`-> ${s}`), '`-> current'].join('\n') } : E('нет такой ВМ');
      case 'rollback': if (!x.snaps.includes(a[1])) return E(`snapshot '${a[1]}' does not exist`); return { out: `Откат к снимку '${a[1]}'` };
      case 'clone': {
        const nid = Number(a[1]);
        if (!nid || n.vms[nid] || n.cts[nid]) return E('Укажи свободный новый номер: qm clone 100 101 --name copy');
        list[nid] = { ...structuredClone(x), id: nid, name: opt(a, 'name', x.name + '-copy'), status: 'stopped', snaps: [] };
        return { out: `create full clone of drive scsi0\nВМ ${nid} готова` };
      }
      case 'destroy': if (x.status === 'running') return E(`${what} ${id} is running - destroy failed (сначала stop)`); delete list[id]; return { out: `${what} ${id} удалена` };
      case 'migrate': if (!n.cluster) return E('no such cluster node — сначала создай кластер (pvecm create)'); return { out: `migration finished successfully: ${what} ${id} → ${a[1]}` };
    }
    return E(`${cmd}: неизвестная команда '${sub}'. Напиши help.`);
  }
  if (cmd === 'pveam') {
    if (sub === 'available' || sub === 'update') return { out: n.templates.map(x => `system          ${x}`).join('\n') };
    if (sub === 'list') return { out: n.templates.map(x => `local:vztmpl/${x}`).join('\n') };
    return E('pveam available | pveam list local');
  }
  if (cmd === 'pvesm' && sub === 'status') {
    const u = { 'local-lvm': used(n), local: 12 + n.backups.length * 2 };
    return { out: [`${pad('Name', 12)}${pad('Type', 10)}${pad('Status', 9)}${pad('Total(GB)', 11)}${pad('Used(GB)', 10)}`, ...n.storage.map(s => `${pad(s.name, 12)}${pad(s.type, 10)}${pad('active', 9)}${pad(s.total, 11)}${pad(u[s.name], 10)}`)].join('\n') };
  }
  if (cmd === 'vzdump') {
    const id = Number(sub), x = n.vms[id] || n.cts[id];
    if (!x) return E(`unable to find VM ${sub}`);
    const file = `vzdump-${n.vms[id] ? 'qemu' : 'lxc'}-${id}-2026_01_01-03_00_00.${n.vms[id] ? 'vma.zst' : 'tar.zst'}`;
    n.backups.push({ id, file });
    return { out: `INFO: starting new backup job: vzdump ${id} --mode ${opt(a, 'mode', 'snapshot')}\nINFO: creating archive '/var/lib/vz/dump/${file}'\nINFO: Finished Backup of VM ${id}` };
  }
  if (cmd === 'qmrestore' || (cmd === 'pct' && sub === 'restore')) {
    const file = cmd === 'qmrestore' ? sub : a[1], nid = Number(cmd === 'qmrestore' ? a[0] : a[0]);
    const b = n.backups.find(x => file && file.includes(x.file.slice(0, 20)));
    if (!b) return E('Нет такого бэкапа. Сначала vzdump ID, имя файла будет в выводе.');
    if (!nid || n.vms[nid] || n.cts[nid]) return E('Укажи свободный номер для восстановления');
    const src = n.vms[b.id] || n.cts[b.id] || { name: 'restored', mem: 1024, cores: 1, disk: 8, snaps: [] };
    n.vms[nid] = { ...structuredClone(src), id: nid, status: 'stopped', snaps: [] };
    return { out: `restore vma archive: ${b.file}\nВосстановлено как ${nid}` };
  }
  if (cmd === 'pvecm') {
    if (sub === 'status') return n.cluster ? { out: `Cluster information\nName: ${n.cluster.name}\nNodes: ${n.cluster.nodes.length}\nQuorate: ${n.cluster.nodes.length >= 2 || n.cluster.nodes.length === 1 ? 'Yes' : 'No'}\n${n.cluster.nodes.map((x, i) => `  ${i + 1}  ${x}`).join('\n')}` } : E('Error: Corosync config does not exist — is this node part of a cluster? (pvecm create имя)');
    if (sub === 'create') { if (n.cluster) return E('cluster config already exists'); n.cluster = { name: a[0] || 'lab', nodes: [n.name] }; return { out: `Кластер '${n.cluster.name}' создан` }; }
    if (sub === 'add') { if (!n.cluster) n.cluster = { name: 'lab', nodes: [n.name] }; n.cluster.nodes.push(`pve${n.cluster.nodes.length + 1} (${a[0] || '10.0.0.2'})`); return { out: 'successfully added node to cluster' }; }
    if (sub === 'nodes') return n.cluster ? { out: n.cluster.nodes.join('\n') } : E('нет кластера');
  }
  return E(`${cmd}: команда не найдена в симуляторе. Напиши help.`);
}
