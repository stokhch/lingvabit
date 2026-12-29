// Для кого каждая тропа: возраст, уровень подготовки и что полезно знать заранее.
// level: 0 — с нуля, 1 — начальный, 2 — средний, 3 — опытный.
export const LEVELS = ['С нуля', 'Начальный', 'Средний', 'Опытный'];

export const AUDIENCE = {
  kids:  { age: '10–12 лет', level: 0, need: 'Ничего: программа собирается из блоков, код писать не нужно.' },
  think: { age: '10+ лет',   level: 0, need: 'Ничего: подходит и детям, и взрослым, сложность растёт постепенно.' },
  games: { age: '10+ лет',   level: 0, need: 'Ничего: правила игры собираются из готовых блоков «когда → сделай».' },
  ai:    { age: '10+ лет',   level: 0, need: 'Ничего: программировать не нужно.' },
  rb:    { age: '10+ лет',   level: 0, need: 'Полезно пройти «Бит в лабиринте»: там те же шаги, циклы и условия.' },
  sky:   { age: '9+ лет',    level: 0, need: 'Ничего: только любопытство.' },
  web:   { age: '10+ лет',   level: 0, need: 'Ничего: хватит умения печатать на клавиатуре.' },
  py:    { age: '11+ лет',   level: 0, need: 'Полезно пройти «Бит в лабиринте» или «HTML и CSS», но можно и без них.' },
  git:   { age: '13+ лет',   level: 1, need: 'Уметь писать простые программы, например после тропы Python.' },
  pg:    { age: '14+ лет',   level: 1, need: 'Уверенно пользоваться компьютером. Программировать не обязательно.' },
  pve:   { age: '16+ лет',   level: 2, need: 'Основы Linux и сетей: командная строка, IP-адреса.' },
  ora:   { age: 'Взрослым',  level: 3, need: 'Опыт работы с Oracle: тропа объясняет Postgres через отличия.' },
};

export function audienceTags(id) {
  const a = AUDIENCE[id];
  if (!a) return '';
  return `<span class="aud"><span class="aud-age">${a.age}</span><span class="aud-lvl l${a.level}">${LEVELS[a.level]}</span></span>`;
}
export function audienceNeed(id) {
  const a = AUDIENCE[id];
  return a ? `<span class="aud-need"><b>Что нужно знать:</b> ${a.need}</span>` : '';
}
