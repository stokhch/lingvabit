// Словарик и сообщения для песочницы «Английский для ИТ». Чистые функции без DOM.

export const GLOSSARY = {
  'access denied': 'доступ запрещён', 'not found': 'не найдено', 'try again': 'попробуй ещё раз', 'log in': 'войти', 'sign up': 'зарегистрироваться',
  'please': 'пожалуйста', 'error': 'ошибка', 'warning': 'предупреждение', 'failed': 'не удалось', 'invalid': 'неверный', 'required': 'обязательно',
  'file': 'файл', 'files': 'файлы', 'save': 'сохранить', 'saved': 'сохранено', 'open': 'открыть', 'delete': 'удалить', 'deleted': 'удалено',
  'password': 'пароль', 'username': 'имя пользователя', 'email': 'почта', 'download': 'скачивание', 'upload': 'загрузка', 'connection': 'соединение',
  'lost': 'потеряно', 'battery': 'батарея', 'low': 'низкий', 'update': 'обновление', 'available': 'доступно', 'restart': 'перезапустить', 'now': 'сейчас',
  'later': 'позже', 'is': 'есть / является', 'are': 'есть (мн. ч.)', 'the': '(артикль)', 'a': '(артикль)', 'this': 'этот', 'you': 'ты / вы', 'your': 'твой / ваш',
  'do': 'делать', 'not': 'не', "don't": 'не (делай)', 'have': 'иметь', 'permission': 'разрешение', 'to': 'чтобы / к', 'changes': 'изменения',
  'want': 'хотеть', 'unsaved': 'несохранённые', 'disk': 'диск', 'full': 'полный', 'page': 'страница', 'field': 'поле', 'wrong': 'неправильный',
  'too': 'слишком', 'short': 'короткий', 'at': 'на / в', 'least': 'наименее', 'characters': 'символов', 'loading': 'загрузка', 'wait': 'ждать',
  'no': 'нет', 'internet': 'интернет', 'check': 'проверь', 'network': 'сеть', 'success': 'успех', 'completed': 'завершено', 'are you sure': 'ты уверен?',
  'cancel': 'отмена', 'ok': 'хорошо', 'new': 'новый', 'version': 'версия', 'syntax': 'синтаксис', 'line': 'строка', 'name': 'имя', 'defined': 'определено',
  'must': 'должен', 'be': 'быть', 'on': 'на'
};

export const MESSAGES = [
  { text: 'File not found', meaning: 'Файл не найден', no: ['Файл сохранён', 'Файл слишком большой'] },
  { text: 'Access denied', meaning: 'Доступ запрещён', no: ['Доступ открыт', 'Пароль сохранён'] },
  { text: 'Download failed. Try again', meaning: 'Скачивание не удалось. Попробуй ещё раз', no: ['Скачивание завершено', 'Скачай позже другой файл'] },
  { text: 'Invalid password', meaning: 'Неверный пароль', no: ['Новый пароль', 'Пароль сохранён'] },
  { text: 'This field is required', meaning: 'Это поле обязательно', no: ['Это поле лишнее', 'Это поле заполнено'] },
  { text: 'Battery low', meaning: 'Батарея садится', no: ['Батарея заряжена', 'Батарея сломана'] },
  { text: 'Update available. Restart now?', meaning: 'Есть обновление. Перезапустить сейчас?', no: ['Обновление удалено. Выключить?', 'Нет интернета. Проверить?'] },
  { text: 'You have unsaved changes', meaning: 'Есть несохранённые изменения', no: ['Все изменения сохранены', 'Изменений нет'] },
  { text: 'No internet connection. Check your network', meaning: 'Нет интернета. Проверь сеть', no: ['Интернет быстрый', 'Сеть сохранена'] },
  { text: 'Password is too short', meaning: 'Пароль слишком короткий', no: ['Пароль слишком длинный', 'Пароль верный'] },
  { text: 'Disk is full', meaning: 'Диск заполнен', no: ['Диск пуст', 'Диск удалён'] },
  { text: 'Syntax error on line 3', meaning: 'Ошибка в записи кода на строке 3', no: ['Строка 3 сохранена', 'В строке 3 предупреждение о батарее'] },
  { text: "Name 'score' is not defined", meaning: 'Имя score не определено (переменную не создали)', no: ['Счёт сохранён', 'Имя слишком короткое'] }
];

// Разбить сообщение на слова и фразы из словарика (сначала длинные фразы).
export function tokens(text) {
  const keys = Object.keys(GLOSSARY).filter(k => k.includes(' ')).sort((a, b) => b.length - a.length);
  const out = [];
  let rest = text;
  while (rest.length) {
    const sp = rest.match(/^[\s.,?!:'"]+/);
    if (sp) { out.push({ w: sp[0] }); rest = rest.slice(sp[0].length); continue; }
    const low = rest.toLowerCase();
    const phrase = keys.find(k => low.startsWith(k) && !/[a-z]/i.test(low[k.length] || ''));
    if (phrase) { out.push({ w: rest.slice(0, phrase.length), ru: GLOSSARY[phrase] }); rest = rest.slice(phrase.length); continue; }
    const m = rest.match(/^[^\s.,?!:"]+/)[0].replace(/^'+|'+$/g, '') || rest[0];
    const len = rest.indexOf(m) + m.length;
    out.push({ w: rest.slice(0, len), ru: GLOSSARY[m.toLowerCase()] || (/^\d+$/.test(m) ? m : '') });
    rest = rest.slice(len);
  }
  return out;
}

export const shuffle = (arr, rnd = Math.random) => arr.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
