// Подготовка кода JavaScript для песочницы. Чистые функции без DOM — их проверяют тесты.
// 1) В каждый цикл for / while / do вставляем вызов __lg(): если один кусок программы крутится дольше 1,5 секунды,
//    он останавливается с понятной ошибкой, а не вешает вкладку.
// 2) Документ для iframe: CSP запрещает любую загрузку из интернета (fetch, картинки с чужих сайтов, шрифты),
//    разрешены только встроенные скрипты и стили. console.log, alert и ошибки пересылаются родителю через postMessage.

// Пропустить строку, шаблон или комментарий, начиная с позиции i. Возвращает позицию после них или -1.
function skipLiteral(code, i) {
  const c = code[i], n = code[i + 1];
  if (c === '/' && n === '/') { const e = code.indexOf('\n', i); return e < 0 ? code.length : e; }
  if (c === '/' && n === '*') { const e = code.indexOf('*/', i + 2); return e < 0 ? code.length : e + 2; }
  if (c === '"' || c === "'" || c === '`') {
    let j = i + 1;
    while (j < code.length && code[j] !== c) { if (code[j] === '\\') j++; if (c !== '`' && code[j] === '\n') break; j++; }
    return j + 1;
  }
  return -1;
}

const isWord = ch => /[\w$]/.test(ch || '');

export function addLoopGuards(code) {
  let out = '', i = 0;
  while (i < code.length) {
    const lit = skipLiteral(code, i);
    if (lit > i) { out += code.slice(i, lit); i = lit; continue; }
    const m = !isWord(code[i - 1]) && /^(for|while|do)\b/.exec(code.slice(i, i + 6));
    if (!m) { out += code[i++]; continue; }
    const kw = m[1];
    let j = i + kw.length;
    if (kw !== 'do') {
      while (/\s/.test(code[j] || '')) j++;
      if (code[j] !== '(') { out += code.slice(i, j); i = j; continue; }
      // найти парную скобку условия цикла
      let depth = 0;
      for (; j < code.length; j++) {
        const l = skipLiteral(code, j);
        if (l > j) { j = l - 1; continue; }
        if (code[j] === '(') depth++;
        else if (code[j] === ')' && --depth === 0) { j++; break; }
      }
    }
    let k = j;
    while (/\s/.test(code[k] || '')) k++;
    if (code[k] === '{') { out += code.slice(i, k + 1) + ' __lg();'; i = k + 1; }
    else if (code[k] === ';' || k >= code.length || (kw === 'while' && out.trimEnd().endsWith('}'))) { out += code.slice(i, j); i = j; } // while (...) после } — конец do…while
    else { out += code.slice(i, j) + ' { __lg(); '; i = j; out += readStatement(); out += ' }'; }
  }
  return out;
  // тело цикла без фигурных скобок: одна команда до ; или конца строки
  function readStatement() {
    let s = '';
    while (i < code.length) {
      const lit = skipLiteral(code, i);
      if (lit > i) { s += code.slice(i, lit); i = lit; continue; }
      const ch = code[i++]; s += ch;
      if (ch === ';' || ch === '\n') break;
    }
    return s;
  }
}

// Только код внутри <script>…</script> получает защиту от бесконечных циклов
export const guardHtml = html => String(html).replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (_, a, body, b) => a + addLoopGuards(body) + b);

// Подсказки к частым ошибкам — на понятном языке
export function explainError(msg) {
  const m = String(msg || '');
  if (/бесконечный цикл/i.test(m)) return 'Проверь условие цикла: оно должно когда-нибудь стать ложным.';
  if (/is not defined/.test(m)) return 'Такого имени нет. Проверь, создана ли переменная или функция, и не перепутаны ли большие и маленькие буквы.';
  if (/is not a function/.test(m)) return 'Это не функция. Проверь название команды и скобки.';
  if (/of null|of undefined/.test(m)) return 'Элемент не найден: querySelector вернул null. Проверь id или тег в кавычках.';
  if (/Unexpected token|missing \)|Unexpected end|Invalid or unexpected/.test(m)) return 'Опечатка в коде: проверь скобки, кавычки и запятые.';
  if (/Assignment to constant/.test(m)) return 'В const нельзя положить новое значение. Используй let.';
  return '';
}

const HARNESS = `(()=>{const P=(t,a)=>{let m;try{m=a.map(x=>typeof x==='string'?x:x instanceof Error?x.message:JSON.stringify(x)??String(x)).join(' ')}catch(e){m=a.map(String).join(' ')}try{parent.postMessage({lvjs:1,t,m:m.slice(0,500)},'*')}catch(e){}};
['log','info','warn','error'].forEach(k=>{console[k]=(...a)=>P(k==='info'?'log':k,a)});
window.alert=x=>P('alert',[x]);window.prompt=()=>{P('warn',['prompt тут не работает: используй поле <input> и кнопку']);return null};window.confirm=()=>true;
addEventListener('error',e=>P('error',[e.message||'Ошибка']));addEventListener('unhandledrejection',e=>P('error',[String(e.reason)]));
let n=0,t0=0;window.__lg=()=>{if(!n++){t0=Date.now();setTimeout(()=>{n=0})}if(n%1000===0&&Date.now()-t0>1500){n=0;throw new Error('Похоже на бесконечный цикл: программа крутится слишком долго')}};})();`;

export function jsDoc(html, imgOrigin) {
  const csp = `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src ${imgOrigin} data:; font-src 'none'; connect-src 'none'; form-action 'none'`;
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><script>${HARNESS}</script><style>body{font-family:sans-serif}</style></head><body>${guardHtml(html)}</body></html>`;
}
