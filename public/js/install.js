// Ярлык на главный экран телефона (PWA). На сайте Chrome присылает beforeinstallprompt — тогда ставим одной кнопкой.
// Внутри чужой страницы (во фрейме) свой ярлык сделать нельзя — подсказываем открыть сайт.
const SITE = 'https://lingvabit.onrender.com/';
let deferred = null;

export const inFrame = () => { try { return window.top !== window.self; } catch { return true; } };
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export function initInstall(onChange) {
  if ('serviceWorker' in navigator && !inFrame() && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; onChange?.(); });
  addEventListener('appinstalled', () => { deferred = null; onChange?.(); });
}

export async function promptInstall() {
  if (!deferred) return false;
  deferred.prompt();
  const r = await deferred.userChoice.catch(() => null);
  deferred = null;
  return r?.outcome === 'accepted';
}

export function installCardHtml() {
  if (installed()) return '';
  const ios = /iphone|ipad/i.test(navigator.userAgent);
  const how = inFrame()
    ? `Здесь Лингвабит открыт внутри другой страницы, и свой значок отсюда не поставить. Откройте сайт <a href="${SITE}" target="_blank" rel="noopener">lingvabit.onrender.com</a> и сделайте ярлык там — прогресс сохранится, если войти в аккаунт.`
    : ios ? 'В Safari нажмите «Поделиться», затем «На экран „Домой“».'
    : 'В Chrome нажмите меню ⋮ и выберите «Добавить на главный экран» или «Установить приложение».';
  return `<div class="card install-card"><h3>📲 Лингвабит на экран телефона</h3><p class="small">Значок на главном экране открывает Лингвабит как приложение, без адресной строки.</p>
    ${deferred && !inFrame() ? '<button class="btn" id="do-install">Установить</button>' : `<p class="small">${how}</p>`}</div>`;
}
