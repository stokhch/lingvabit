// Открытая раньше страница узнаёт о новой версии: при возвращении во вкладку и раз в 15 минут
// сравниваем отпечаток главных файлов с тем, что загрузили при старте. Изменились — предлагаем обновить.
const FILES = ['js/app.js', 'js/data/courses.js', 'js/data/worlds.js'];
let first = null, shown = false;

async function stamp() {
  const texts = await Promise.all(FILES.map(f => fetch(f, { cache: 'no-store' }).then(r => r.ok ? r.text() : '')));
  let h = 0;
  for (const t of texts) for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return h;
}

async function check() {
  if (shown || document.hidden) return;
  try {
    const s = await stamp();
    if (first === null) { first = s; return; }
    if (s !== first) show();
  } catch { /* нет сети — проверим позже */ }
}

function show() {
  shown = true;
  const bar = document.createElement('div');
  bar.className = 'update-bar';
  bar.setAttribute('role', 'status');
  bar.innerHTML = '<span>Вышла новая версия Лингвабита</span><button class="btn small">Обновить</button>';
  bar.querySelector('button').onclick = () => location.reload();
  document.body.append(bar);
}

export function watchUpdates() {
  if (location.protocol === 'file:') return;
  check();
  document.addEventListener('visibilitychange', check);
  setInterval(check, 15 * 60 * 1000);
}
