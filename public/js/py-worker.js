// Python в отдельном потоке (Pyodide), чтобы вечный цикл не повесил страницу: её можно остановить,
// просто завершив поток. Ввод для input() приходит заранее, строками из поля «Ввод».
let py = null;
async function load() {
  for (const base of ['/vendor/pyodide/', 'https://cdn.jsdelivr.net/npm/pyodide@314.0.8/']) {
    try { const { loadPyodide } = await import(base + 'pyodide.mjs'); py = await loadPyodide({ indexURL: base }); return; }
    catch (e) { /* пробуем следующий адрес */ }
  }
  throw new Error('Не удалось загрузить Python. Проверь интернет.');
}
self.onmessage = async e => {
  const { code, input = '' } = e.data;
  try {
    if (!py) { postMessage({ t: 'status', text: 'Загружаю Python (первый раз — несколько секунд)…' }); await load(); }
    postMessage({ t: 'status', text: 'Выполняю…' });
    const lines = input.split('\n'); let i = 0;
    py.setStdin({ stdin: () => (i < lines.length && !(i === lines.length - 1 && lines[i] === '') ? lines[i++] : undefined) });
    py.setStdout({ batched: s => postMessage({ t: 'out', text: s }) });
    py.setStderr({ batched: s => postMessage({ t: 'err', text: s }) });
    await py.runPythonAsync(code);
    postMessage({ t: 'done' });
  } catch (err) {
    postMessage({ t: 'error', text: String(err?.message || err) });
  }
};
