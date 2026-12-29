// Правки кода песочницы HTML и CSS кнопками: поменять свойство в правиле CSS или вставить тег.
// Возвращают новый код и место изменения, чтобы подсветить строку. Чистые функции — их проверяют тесты.

// Селекторы, которые есть в коде: всегда body и h1, плюс найденные классы и теги из правил CSS
export function targets(code) {
  const out = ['body', 'h1'];
  const style = code.match(/<style[^>]*>([\s\S]*?)<\/style>/i)?.[1] || '';
  for (const m of style.matchAll(/([^{}]+)\{/g)) {
    const sel = m[1].trim();
    if (/^[.#]?[a-z][\w-]*$/i.test(sel) && !out.includes(sel)) out.push(sel);
  }
  for (const m of code.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) if (c && !out.includes('.' + c)) out.push('.' + c);
  return out.slice(0, 8);
}

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Поставить свойство prop: value в правило sel. Если нет <style> или правила — добавить.
export function setProp(code, sel, prop, value) {
  const decl = `${prop}: ${value};`;
  let src = code;
  if (!/<style[^>]*>[\s\S]*?<\/style>/i.test(src)) src = `<style>\n</style>\n\n${src}`;
  const st = src.match(/<style[^>]*>/i), from = st.index + st[0].length, to = src.indexOf('</style>', from) >= 0 ? src.toLowerCase().indexOf('</style>', from) : src.length;
  const css = src.slice(from, to);
  const rule = new RegExp(`(^|[}\\s])(${esc(sel)})\\s*\\{([^}]*)\\}`);
  const m = css.match(rule);
  if (!m) {
    const add = `  ${sel} { ${decl} }\n`;
    const pos = to;
    const pre = src.slice(0, pos), lead = pre.endsWith('\n') ? '' : '\n';
    return { code: pre + lead + add + src.slice(pos), at: pos + lead.length + 2 };
  }
  const bodyStart = from + m.index + m[0].indexOf('{') + 1, body = m[3];
  // color не должен цеплять background-color; background заменяет и background-color
  const re = prop === 'background' ? /(^|[\s;])(background(?:-color)?)\s*:[^;}]*;?/ : new RegExp(`(^|[\\s;])(${esc(prop)})\\s*:[^;}]*;?`);
  const d = body.match(re);
  if (d) {
    const s = bodyStart + d.index + d[1].length;
    return { code: src.slice(0, s) + decl + src.slice(s + d[0].length - d[1].length), at: s };
  }
  const trimmed = body.replace(/\s+$/, ''), multi = body.includes('\n');
  const semi = trimmed.trim() && !trimmed.trim().endsWith(';') ? ';' : '';
  const ins = semi + (multi ? `\n    ${decl}` : ` ${decl}`);
  const s = bodyStart + trimmed.length;
  return { code: src.slice(0, s) + ins + src.slice(s), at: s + semi.length + (multi ? 5 : 1) };
}

// Вставить строку с тегом: в место курсора (pos) или перед концом кода
export function insertLine(code, line, pos = null) {
  let p = pos == null || pos < 0 || pos > code.length ? code.length : pos;
  // в середину тега не вставляем: сдвигаемся к концу строки
  const eol = code.indexOf('\n', p);
  if (p > 0 && code[p - 1] !== '\n') p = eol < 0 ? code.length : eol;
  const before = code.slice(0, p), after = code.slice(p);
  const lead = before === '' || before.endsWith('\n') ? '' : '\n';
  const indent = (before.split('\n').pop().match(/^\s*/)?.[0]) || (lead ? (before.split('\n').pop().match(/^\s*/)?.[0] || '') : '');
  const text = lead + indent + line + (after.startsWith('\n') || after === '' ? '' : '\n');
  return { code: before + text + (after === '' ? '\n' : after), at: before.length + lead.length };
}

export const lineOf = (code, at) => code.slice(0, at).split('\n').length - 1;

// Свои картинки ученика хранятся только в этом браузере и в код попадают по короткому имени (photo1.jpg).
// Перед показом имя заменяется на саму картинку. В ссылку другу картинки не уходят.
export const PIC_RE = /\bsrc="(photo\d{1,2}\.jpg)"/g;
export function withPics(code, pics = {}) {
  return code.replace(PIC_RE, (m, n) => typeof pics[n] === 'string' && pics[n].startsWith('data:image/') ? `src="${pics[n]}"` : m);
}
export const nextPicName = pics => { for (let i = 1; i < 100; i++) if (!pics['photo' + i + '.jpg']) return 'photo' + i + '.jpg'; return null; };
