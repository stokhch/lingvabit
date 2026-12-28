// Анимированная теория: маленькие сцены, которые показывают идею раздела в движении.
// Чистые SVG + CSS-анимации (без JS-таймеров), поэтому плавно на телефоне и сами останавливаются
// при системной настройке «Уменьшить движение» (тогда виден первый кадр).
const INK = '#16302c';

const robot = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-22" y="-16" width="44" height="30" rx="8" fill="#0f8f7a" stroke="${INK}" stroke-width="3"/>
  <circle cx="-12" cy="16" r="7" fill="#495057" stroke="${INK}" stroke-width="3"/><circle cx="12" cy="16" r="7" fill="#495057" stroke="${INK}" stroke-width="3"/>
  <rect x="16" y="-8" width="10" height="12" rx="3" fill="#4f86f7" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="-8" cy="-4" r="3" fill="#fff"/><circle cx="4" cy="-4" r="3" fill="#fff"/></g>`;

const SCENES = {
  // почувствуй — реши — сделай: подсветка бегает по кругу
  cycle: { cap: 'Робот всё время повторяет: почувствуй → реши → сделай', svg: `
    <g font-family="Nunito,sans-serif" font-weight="900" font-size="15" text-anchor="middle">
      <g class="an-step s1"><circle cx="160" cy="40" r="30"/><text x="160" y="45">почувствуй</text></g>
      <g class="an-step s2"><circle cx="250" cy="130" r="30"/><text x="250" y="135">реши</text></g>
      <g class="an-step s3"><circle cx="70" cy="130" r="30"/><text x="70" y="135">сделай</text></g>
    </g>
    <path d="M192 52 Q240 70 245 98M220 140 Q160 170 100 140M75 98 Q85 60 128 48" stroke="${INK}" stroke-width="3" fill="none" stroke-dasharray="6 6" class="an-dash"/>` },
  // мигалка: светодиод и подсветка строк кода
  blink: { cap: 'loop() повторяется: включить, подождать, выключить, подождать', svg: `
    <g font-family="monospace" font-size="13">
      <rect x="6" y="14" width="222" height="140" rx="10" fill="#16302c"/>
      <text x="22" y="38" fill="#7ef0d4">void loop() {</text>
      <rect class="an-hl h1" x="11" y="46" width="212" height="20" rx="4"/><text x="32" y="60" fill="#fff">digitalWrite(13, HIGH);</text>
      <rect class="an-hl h2" x="11" y="68" width="212" height="20" rx="4"/><text x="32" y="82" fill="#fff">delay(1000);</text>
      <rect class="an-hl h3" x="11" y="90" width="212" height="20" rx="4"/><text x="32" y="104" fill="#fff">digitalWrite(13, LOW);</text>
      <rect class="an-hl h4" x="11" y="112" width="212" height="20" rx="4"/><text x="32" y="126" fill="#fff">delay(1000);</text>
      <text x="22" y="146" fill="#7ef0d4">}</text>
    </g>
    <path d="M262 120v30M282 120v30" stroke="${INK}" stroke-width="4"/>
    <circle class="an-glow" cx="272" cy="90" r="36" fill="#ffe066"/>
    <path d="M250 120v-30a22 22 0 0 1 44 0v30z" class="an-led" stroke="${INK}" stroke-width="4"/>` },
  // датчик расстояния: волны летят к стене и обратно
  sense: { cap: 'Датчик посылает звук и ловит эхо: чем быстрее эхо, тем ближе стена', svg: `
    <rect x="270" y="10" width="30" height="150" fill="#5b6475" rx="4"/>
    ${robot(60, 100)}
    <g class="an-wave"><path d="M92 80q8 12 0 24" stroke="#4f86f7" stroke-width="4" fill="none"/><path d="M100 74q12 18 0 36" stroke="#4f86f7" stroke-width="4" fill="none" opacity=".6"/></g>
    <g class="an-echo"><path d="M262 80q-8 12 0 24" stroke="#ff6a4d" stroke-width="4" fill="none"/></g>
    <text x="180" y="150" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="${INK}">d = 40 см</text>` },
  // моторы: колесо крутится, серво качается
  motor: { cap: 'Мотор крутится без остановки, а серво поворачивается на нужный угол', svg: `
    <g transform="translate(90 90)"><g class="an-spin">
      <circle r="48" fill="#495057" stroke="${INK}" stroke-width="4"/><circle r="30" fill="#adb5bd" stroke="${INK}" stroke-width="3"/>
      <path d="M0-30V30M-30 0H30M-21-21L21 21M21-21L-21 21" stroke="${INK}" stroke-width="4"/><circle r="7" fill="${INK}"/></g></g>
    <text x="90" y="166" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="14">analogWrite(5, 255)</text>
    <g transform="translate(240 110)"><rect x="-30" y="-10" width="60" height="40" rx="6" fill="#4f86f7" stroke="${INK}" stroke-width="3"/>
      <g class="an-servo"><rect x="-6" y="-70" width="12" height="66" rx="6" fill="#ffc94a" stroke="${INK}" stroke-width="3"/></g><circle r="8" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
    <text x="240" y="166" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="14">arm.write(0…180)</text>` },
  // умный робот: едет к стене, видит её и поворачивает
  smart: { cap: 'Если стена ближе 20 см — поворот, иначе — вперёд', svg: `
    <rect x="286" y="10" width="24" height="150" fill="#5b6475" rx="4"/>
    <g class="an-drive">${robot(0, 0)}</g>
    <text class="an-say" x="160" y="30" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="#e0742b">d &lt; 20 → turnLeft()</text>` },
  // нейросеть: сигналы бегут по слоям
  nn: { cap: 'Сигнал идёт от входа через скрытые слои к ответу. Толстые связи — большие веса', svg: (() => {
    const L = [[40, [40, 85, 130]], [140, [30, 70, 110, 150]], [230, [50, 90, 130]], [300, [70, 110]]];
    let lines = '', dots = '', k = 0;
    for (let i = 0; i < L.length - 1; i++) for (const y1 of L[i][1]) for (const y2 of L[i + 1][1]) {
      const w = ((y1 * 7 + y2 * 3) % 5) + 1;
      lines += `<path d="M${L[i][0]} ${y1}L${L[i + 1][0]} ${y2}" stroke="#adb5bd" stroke-width="${w * 0.8}"/>`;
      if (w > 3) dots += `<circle r="4" fill="#ffc94a" class="an-sig" style="--x1:${L[i][0]}px;--y1:${y1}px;--x2:${L[i + 1][0]}px;--y2:${y2}px;animation-delay:${i * 0.6 + (k++ % 3) * 0.15}s"/>`;
    }
    const nodes = L.map(([x, ys], i) => ys.map(y => `<circle cx="${x}" cy="${y}" r="11" fill="${i === 0 ? '#4f86f7' : i === L.length - 1 ? '#16a36a' : '#0f8f7a'}" stroke="${INK}" stroke-width="3"/>`).join('')).join('');
    return lines + dots + nodes + `<text x="300" y="150" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="13">ответ</text><text x="40" y="164" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="13">вход</text>`;
  })() },
  // обучение: примеры летят в модель, ответы сверяются
  learn: { cap: 'Пример → модель угадывает → сравниваем с подписью → модель чуть-чуть исправляется', svg: `
    <g class="an-card"><rect x="-26" y="-22" width="52" height="44" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/><text y="6" text-anchor="middle" font-size="22">🍎</text></g>
    <rect x="130" y="40" width="80" height="80" rx="16" fill="#0f8f7a" stroke="${INK}" stroke-width="4"/>
    <text x="170" y="86" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="#fff">модель</text>
    <g class="an-gear" transform="translate(170 52)"><circle r="7" fill="#ffc94a" stroke="${INK}" stroke-width="2"/></g>
    <g class="an-verdict" font-family="Nunito,sans-serif" font-weight="900" font-size="15"><text x="280" y="70" text-anchor="middle">«груша»?</text><text x="280" y="100" text-anchor="middle" fill="#e03131" class="v1">✗ это яблоко</text><text x="280" y="130" text-anchor="middle" fill="#16a36a" class="v2">✓ яблоко!</text></g>` },
  // чат-бот: слова появляются по одному
  chat: { cap: 'Чат-бот пишет ответ по одному слову: каждый раз угадывает следующее', svg: `
    <rect x="20" y="20" width="280" height="130" rx="16" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <g font-family="Nunito,sans-serif" font-weight="800" font-size="18">${['Небо', 'голубое,', 'потому', 'что', 'воздух', 'рассеивает', 'синий', 'свет.'].map((w, i) =>
      `<text class="an-tok" x="${[40, 96, 186, 254, 40, 120, 232, 40][i]}" y="${[60, 60, 60, 60, 92, 92, 92, 124][i]}" style="animation-delay:${i * 0.45}s">${w}</text>`).join('')}</g>
    <rect class="an-caret" x="36" y="134" width="10" height="4" fill="${INK}"/>` },
  // цикл: Бит повторяет шаг, счётчик растёт
  loop: { cap: 'Цикл повторяет одни и те же команды, пока не выполнит нужное число раз', svg: `
    <g font-family="monospace" font-size="15"><rect x="10" y="20" width="182" height="120" rx="10" fill="#16302c"/>
      <text x="26" y="50" fill="#7ef0d4">for i in range(3):</text><text x="44" y="78" fill="#fff">шаг()</text>
      <text x="26" y="120" fill="#ffc94a">i =</text>${[0, 1, 2].map(n => `<text class="an-cnt c${n}" x="62" y="120" fill="#ffc94a">${n}</text>`).join('')}</g>
    <path d="M200 120h120" stroke="#adb5bd" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
    <g class="an-step3"><circle cx="0" cy="0" r="14" fill="#0f8f7a" stroke="${INK}" stroke-width="3"/><circle cx="-4" cy="-3" r="2.5" fill="#fff"/><circle cx="4" cy="-3" r="2.5" fill="#fff"/></g>` },
  // условие: развилка
  branch: { cap: 'if проверяет условие: да — одна дорожка, нет — другая (else)', svg: `
    <path d="M40 90H140M140 90L240 40M140 90L240 140" stroke="#adb5bd" stroke-width="10" stroke-linecap="round" fill="none"/>
    <rect x="110" y="70" width="60" height="40" rx="8" fill="#ffc94a" stroke="${INK}" stroke-width="3"/><text x="140" y="96" text-anchor="middle" font-family="monospace" font-weight="700" font-size="15">if?</text>
    <text x="265" y="45" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="#16a36a">да</text><text x="265" y="145" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="#e03131">нет</text>
    <circle class="an-ball" r="10" fill="#4f86f7" stroke="${INK}" stroke-width="3"/>` },
  // переменная: в коробку кладут значение
  box: { cap: 'Переменная — коробочка с именем: score = 10 кладёт в неё 10', svg: `
    <path d="M110 80h100v70H110z" fill="#ffc94a" stroke="${INK}" stroke-width="4"/><path d="M110 80l-14-22h100l14 22" fill="#ffe066" stroke="${INK}" stroke-width="4"/>
    <text x="160" y="125" text-anchor="middle" font-family="monospace" font-weight="700" font-size="18">score</text>
    <text class="an-drop" x="160" y="0" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="28" fill="#4f86f7">10</text>` }
};

// Какая сцена у какого раздела
const BY_UNIT = {
  'rb-what': 'cycle', 'rb-blink': 'blink', 'rb-sense': 'sense', 'rb-move': 'motor', 'rb-smart': 'smart',
  'ai-learn': 'learn', 'ai-nn': 'nn', 'ai-chat': 'chat',
  'py-vars': 'box', 'py-if': 'branch', 'py-loops': 'loop'
};

export function animFor(unitId) {
  const s = SCENES[BY_UNIT[unitId]];
  if (!s) return '';
  return `<figure class="an-scene an-${BY_UNIT[unitId]}"><svg viewBox="0 0 320 170" role="img" aria-label="${s.cap}">${s.svg}</svg><figcaption>${s.cap}</figcaption></figure>`;
}
export const ANIM_UNITS = Object.keys(BY_UNIT);
