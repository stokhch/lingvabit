// Курс «PostgreSQL с нуля». Все примеры работают на учебной базе «Кофейня Бита» (pg-demo.js).
//
// Раздел (unit): theory — короткое объяснение, items — «слова» курса, tasks — особые задания.
// Item: q — что сделать, a — команда/запрос, h — пояснение, alt — другие верные ответы,
//       norun — не запускать на учебной базе (команды psql, терминала и фрагменты).
// Task types: query (написать запрос к настоящему Postgres; check — запрос для проверки изменений),
//   output (что вернёт запрос), bug (найти строку с ошибкой), order (собрать по порядку),
//   choice (вопрос на понимание).
// Тест tests/course.test.js прогоняет каждый запрос курса на настоящем Postgres (PGlite).

export const COURSE = {
  id: 'pg',
  title: 'PostgreSQL',
  short: 'PostgreSQL',
  hero: 'PostgreSQL с нуля',
  ci: true, // регистр ключевых слов не важен
  about: 'Самая любимая открытая СУБД: от первого SELECT до JOIN, оконных функций, JSONB и транзакций.',
  units: [
    {
      id: 'psql',
      title: 'Знакомство с psql',
      goal: 'Подключиться к серверу, найти базы и таблицы',
      theory: [
        'PostgreSQL (коротко Postgres) — сервер баз данных. Он хранит таблицы и отвечает на вопросы, заданные на языке SQL.',
        '`psql` — консольный клиент: ты пишешь команду, Postgres отвечает. Команды самого psql начинаются с обратной косой черты (`\\dt`, `\\q`), а SQL-команды заканчиваются точкой с запятой.',
        'Пока точки с запятой нет, psql ждёт продолжения: приглашение меняется с `shop=#` на `shop-#`.'
      ],
      items: [
        { q: 'Подключиться к Postgres под пользователем postgres', a: 'psql -U postgres', h: 'psql — консольный клиент. Флаг -U задаёт имя пользователя.', norun: true },
        { q: 'Показать список баз данных', a: '\\l', h: '\\l — list: все базы на сервере.', norun: true },
        { q: 'Подключиться к базе shop', a: '\\c shop', h: '\\c — connect: переключиться на другую базу.', norun: true },
        { q: 'Показать таблицы текущей базы', a: '\\dt', h: '\\dt — describe tables.', norun: true },
        { q: 'Посмотреть устройство таблицы products', a: '\\d products', h: '\\d покажет столбцы, их типы, ключи и индексы.', norun: true },
        { q: 'Выйти из psql', a: '\\q', alt: ['exit', 'quit'], h: '\\q — quit. В новых версиях работают и слова exit и quit.', norun: true },
        { q: 'Справка по SQL-команде SELECT', a: '\\h SELECT', h: '\\h — help по SQL, а \\? — по командам самого psql.', norun: true },
        { q: 'Узнать версию сервера', a: 'SELECT version();', h: 'Первый настоящий SQL-запрос. Обрати внимание на точку с запятой.' },
        { q: 'Создать базу данных shop', a: 'CREATE DATABASE shop;', h: 'Одна программа-сервер может хранить много баз.', norun: true },
        { q: 'Удалить базу test', a: 'DROP DATABASE test;', h: 'DROP удаляет без корзины и без вопросов. Осторожно!', norun: true }
      ],
      tasks: [
        { type: 'choice', q: 'Чем должна заканчиваться SQL-команда в psql?', a: 'Точкой с запятой', no: ['Точкой', 'Двоеточием', 'Ничем, хватит Enter'], h: 'Без ; psql решит, что команда продолжается на следующей строке.' },
        { type: 'choice', q: 'Как отличить команду psql от SQL?', a: 'Команды psql начинаются с \\', no: ['Они пишутся заглавными буквами', 'Они заканчиваются на ;', 'Никак'], h: '\\dt, \\d, \\q — это psql. SELECT, CREATE — это SQL.' },
        { type: 'query', task: 'Выполни первый запрос на настоящем Postgres: выведи всё меню кофейни (таблица products).', sol: 'SELECT * FROM products' },
        { type: 'choice', q: 'Ты написал SELECT * FROM products и нажал Enter, а приглашение стало shop-#. Что случилось?', a: 'psql ждёт продолжения: забыта точка с запятой', no: ['Таблица пустая', 'Сервер упал', 'Нет прав на таблицу'], h: 'Допиши ; и нажми Enter.' }
      ]
    },
    {
      id: 'select',
      title: 'SELECT: достаём данные',
      goal: 'Выбирать нужные столбцы и считать прямо в запросе',
      theory: [
        '`SELECT что FROM откуда` — главная команда SQL. Звёздочка `*` значит «все столбцы».',
        'Столбцы перечисляются через запятую. В выводе их можно переименовать словом `AS` и даже посчитать: `price * 2`.',
        'В Postgres `FROM` можно не писать вовсе: `SELECT 2 + 2` работает как калькулятор.'
      ],
      items: [
        { q: 'Выбрать все столбцы и строки из products', a: 'SELECT * FROM products;', h: '* — все столбцы.' },
        { q: 'Выбрать только названия товаров', a: 'SELECT title FROM products;', h: 'Пиши только нужные столбцы: так быстрее и понятнее.' },
        { q: 'Выбрать название и цену', a: 'SELECT title, price FROM products;', h: 'Столбцы — через запятую.' },
        { q: 'Показать название в столбце с именем name', a: 'SELECT title AS name FROM products;', h: 'AS задаёт псевдоним столбца в выводе. Сама таблица не меняется.' },
        { q: 'Посчитать цену двух порций', a: 'SELECT title, price * 2 FROM products;', h: 'В SELECT можно считать: + - * /.' },
        { q: 'Посчитать 2 + 2 без таблицы', a: 'SELECT 2 + 2;', h: 'В Postgres FROM необязателен.' },
        { q: 'Узнать текущие дату и время', a: 'SELECT now();', h: 'now() — функция. Скобки обязательны даже без аргументов.' },
        { q: 'Список категорий без повторов', a: 'SELECT DISTINCT category FROM products;', h: 'DISTINCT убирает одинаковые строки.' },
        { q: 'Названия заглавными буквами', a: 'SELECT upper(title) FROM products;', h: 'upper() и lower() меняют регистр.' },
        { q: 'Склеить название и категорию через тире', a: "SELECT title || ' — ' || category FROM products;", h: '|| склеивает строки.' }
      ],
      tasks: [
        { type: 'query', task: 'Выведи имена и города всех гостей (таблица customers).', sol: 'SELECT name, city FROM customers' },
        { type: 'query', task: 'Выведи название товара и цену со скидкой 10% (price * 0.9).', sol: 'SELECT title, price * 0.9 FROM products' },
        { type: 'output', code: 'SELECT 7 / 2;', a: '3', no: ['3.5', '4', 'ошибка'], h: 'Целое делится на целое нацело. Чтобы получить 3.5, пиши 7 / 2.0.' },
        { type: 'bug', q: 'Хотели увидеть название и цену, а получили один столбец. Где ошибка?', lines: ['SELECT title', '       price', 'FROM products;'], bad: 0, h: 'После title нет запятой. Postgres понял price как псевдоним для title: ошибки нет, но и цены нет.' },
        { type: 'query', task: 'Выведи все города гостей без повторов.', sol: 'SELECT DISTINCT city FROM customers' }
      ]
    },
    {
      id: 'where',
      title: 'WHERE: фильтруем строки',
      goal: 'Находить только нужные строки',
      theory: [
        '`WHERE условие` оставляет строки, для которых условие истинно. Сравнения: `=`, `<>`, `<`, `>`, `<=`, `>=`.',
        'Строки пишутся в одинарных кавычках: `\'кофе\'`. Двойные кавычки в Postgres — для имён столбцов и таблиц.',
        'Условия соединяются через `AND`, `OR`, `NOT`. Для поиска по шаблону — `LIKE` и постгресовский `ILIKE` без учёта регистра.',
        'Пустое значение `NULL` нельзя сравнить через `=`: пиши `IS NULL` или `IS NOT NULL`.'
      ],
      items: [
        { q: 'Товары дороже 200 ₽', a: 'SELECT * FROM products WHERE price > 200;', h: 'WHERE идёт после FROM.' },
        { q: 'Только кофе', a: "SELECT * FROM products WHERE category = 'кофе';", h: 'Текст — в одинарных кавычках.' },
        { q: 'Кофе дешевле 200 ₽', a: "SELECT * FROM products WHERE category = 'кофе' AND price < 200;", h: 'AND — оба условия сразу.' },
        { q: 'Чай или выпечка', a: "SELECT * FROM products WHERE category = 'чай' OR category = 'выпечка';", h: 'OR — хотя бы одно из условий.' },
        { q: 'Чай или выпечка, короче — через IN', a: "SELECT * FROM products WHERE category IN ('чай', 'выпечка');", h: 'IN (список) — короткая запись для нескольких OR.' },
        { q: 'Цена от 150 до 250 включительно', a: 'SELECT * FROM products WHERE price BETWEEN 150 AND 250;', h: 'BETWEEN включает обе границы.' },
        { q: 'Названия, которые начинаются на «К»', a: "SELECT * FROM products WHERE title LIKE 'К%';", h: '% — любое число любых символов, _ — ровно один символ.' },
        { q: 'Найти «чай» в названии без учёта регистра', a: "SELECT * FROM products WHERE title ILIKE '%чай%';", h: 'ILIKE — как LIKE, но «Чай» и «чай» для него одно и то же.' },
        { q: 'Гости без e-mail', a: 'SELECT * FROM customers WHERE email IS NULL;', h: 'email = NULL никогда не бывает истинным. Только IS NULL.' },
        { q: 'Всё, кроме кофе', a: "SELECT * FROM products WHERE category <> 'кофе';", alt: ["SELECT * FROM products WHERE category != 'кофе';"], h: '<> и != означают «не равно».' }
      ],
      tasks: [
        { type: 'query', task: 'Найди всех гостей из Казани.', sol: "SELECT * FROM customers WHERE city = 'Казань'" },
        { type: 'query', task: 'Выведи названия товаров, которых нет в наличии (in_stock — ложь).', sol: 'SELECT title FROM products WHERE NOT in_stock' },
        { type: 'bug', q: 'Запрос ничего не находит, хотя гости без почты есть. Где ошибка?', lines: ['SELECT name', 'FROM customers', 'WHERE email = NULL;'], bad: 2, h: 'Сравнение с NULL через = даёт NULL, а не true. Нужно WHERE email IS NULL.' },
        { type: 'output', code: "SELECT 'Кот' LIKE 'к%';", a: 'false', no: ['true', 'NULL', 'ошибка'], h: 'LIKE учитывает регистр: «К» и «к» — разные буквы. ILIKE вернул бы true.' },
        { type: 'query', task: 'Гости с указанным e-mail, родившиеся после 1 января 2000 года. Выведи имена.', sol: "SELECT name FROM customers WHERE email IS NOT NULL AND born > '2000-01-01'" }
      ]
    },
    {
      id: 'order',
      title: 'ORDER BY и LIMIT',
      goal: 'Сортировать и показывать по частям',
      theory: [
        'Без `ORDER BY` порядок строк не гарантирован — даже если сегодня он выглядит «правильным».',
        '`ORDER BY столбец` сортирует по возрастанию, `DESC` — по убыванию. Можно сортировать по нескольким столбцам.',
        '`LIMIT n` оставляет первые n строк, `OFFSET k` пропускает k строк. Так делают страницы и «топ-3».'
      ],
      items: [
        { q: 'Товары от дешёвых к дорогим', a: 'SELECT * FROM products ORDER BY price;', h: 'По умолчанию — по возрастанию (ASC).' },
        { q: 'Товары от дорогих к дешёвым', a: 'SELECT * FROM products ORDER BY price DESC;', h: 'DESC — descending, по убыванию.' },
        { q: 'По категории, а внутри категории — по цене', a: 'SELECT * FROM products ORDER BY category, price;', h: 'Второй столбец сортировки работает внутри одинаковых значений первого.' },
        { q: 'Три самых дорогих товара', a: 'SELECT * FROM products ORDER BY price DESC LIMIT 3;', h: 'Сначала отсортировать, потом обрезать.' },
        { q: 'Вторая страница по 3 товара', a: 'SELECT * FROM products ORDER BY id LIMIT 3 OFFSET 3;', h: 'OFFSET пропускает строки первой страницы.' },
        { q: 'Самые молодые гости первыми, без даты рождения — в конце', a: 'SELECT * FROM customers ORDER BY born DESC NULLS LAST;', h: 'При DESC Postgres ставит NULL первыми. NULLS LAST отправляет их в конец.' },
        { q: 'Сортировать по второму столбцу вывода', a: 'SELECT title, price FROM products ORDER BY 2;', h: 'Номер — позиция столбца в SELECT. Удобно, но в больших запросах лучше писать имя.' },
        { q: 'Самый дешёвый товар', a: 'SELECT * FROM products ORDER BY price LIMIT 1;', h: 'ORDER BY + LIMIT 1 — классический поиск минимума со всей строкой.' }
      ],
      tasks: [
        { type: 'order', q: 'Собери запрос: два самых дорогих кофе.', parts: ['SELECT title', 'FROM products', "WHERE category = 'кофе'", 'ORDER BY price DESC', 'LIMIT 2'], h: 'Порядок частей в SQL всегда такой: SELECT → FROM → WHERE → ORDER BY → LIMIT.' },
        { type: 'query', task: 'Выведи 5 самых новых заказов: сначала последние.', sol: 'SELECT * FROM orders ORDER BY created_at DESC LIMIT 5', ordered: true },
        { type: 'query', task: 'Имена гостей по алфавиту.', sol: 'SELECT name FROM customers ORDER BY name', ordered: true },
        { type: 'choice', q: 'В каком порядке вернутся строки без ORDER BY?', a: 'В любом: порядок не гарантирован', no: ['По id', 'По алфавиту', 'В порядке добавления'], h: 'Postgres волен вернуть строки как удобнее ему. Нужен порядок — пиши ORDER BY.' }
      ]
    },
    {
      id: 'agg',
      title: 'Агрегаты и GROUP BY',
      goal: 'Считать количество, суммы и средние по группам',
      theory: [
        'Агрегатные функции сворачивают много строк в одно число: `count`, `sum`, `avg`, `min`, `max`.',
        '`GROUP BY столбец` делит строки на группы и считает агрегат для каждой.',
        '`WHERE` фильтрует строки до группировки, `HAVING` — группы после неё.'
      ],
      items: [
        { q: 'Сколько всего товаров в меню', a: 'SELECT count(*) FROM products;', h: 'count(*) считает строки.' },
        { q: 'Сколько гостей указали e-mail', a: 'SELECT count(email) FROM customers;', h: 'count(столбец) пропускает NULL.' },
        { q: 'Из скольких разных городов гости', a: 'SELECT count(DISTINCT city) FROM customers;', h: 'DISTINCT внутри count считает уникальные значения.' },
        { q: 'Средняя цена товара', a: 'SELECT avg(price) FROM products;', h: 'avg — среднее арифметическое.' },
        { q: 'Средняя цена, округлённая до рубля', a: 'SELECT round(avg(price)) FROM products;', h: 'round(x) — до целого, round(x, 2) — до копеек.' },
        { q: 'Самая низкая и самая высокая цена', a: 'SELECT min(price), max(price) FROM products;', h: 'Несколько агрегатов в одном запросе — можно.' },
        { q: 'Сколько всего порций продано', a: 'SELECT sum(qty) FROM order_items;', h: 'sum складывает значения столбца.' },
        { q: 'Число товаров в каждой категории', a: 'SELECT category, count(*) FROM products GROUP BY category;', h: 'Одна строка результата — одна группа.' },
        { q: 'Категории, где больше двух товаров', a: 'SELECT category, count(*) FROM products GROUP BY category HAVING count(*) > 2;', h: 'HAVING — условие для групп.' },
        { q: 'Средняя цена по категориям', a: 'SELECT category, avg(price) FROM products GROUP BY category;', h: 'Агрегат считается отдельно в каждой группе.' }
      ],
      tasks: [
        { type: 'query', task: 'Сколько гостей в каждом городе?', sol: 'SELECT city, count(*) FROM customers GROUP BY city' },
        { type: 'query', task: 'Сколько заказов в каждом статусе (столбец status)?', sol: 'SELECT status, count(*) FROM orders GROUP BY status' },
        { type: 'bug', q: 'Postgres выдаёт ошибку. В какой строке причина?', lines: ['SELECT category, title, count(*)', 'FROM products', 'GROUP BY category;'], bad: 0, h: 'title нет в GROUP BY и он не внутри агрегата: Postgres не знает, какое из названий группы показать.' },
        { type: 'choice', q: 'Чем HAVING отличается от WHERE?', a: 'HAVING фильтрует группы после GROUP BY, WHERE — строки до него', no: ['Ничем, это синонимы', 'HAVING работает только с текстом', 'WHERE нельзя писать вместе с GROUP BY'], h: 'Порядок: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.' },
        { type: 'output', code: 'SELECT count(email) FROM customers;  -- 8 гостей, у 2 нет почты', a: '6', no: ['8', '2', 'NULL'], h: 'count(столбец) не считает NULL.' }
      ]
    },
    {
      id: 'ddl',
      title: 'Создаём таблицы',
      goal: 'Проектировать таблицы, типы и ограничения',
      theory: [
        '`CREATE TABLE имя (столбец тип ограничения, ...)` создаёт таблицу.',
        'Главные типы: `integer`, `text`, `numeric` (точные числа и деньги), `boolean`, `date`, `timestamptz` (время с часовым поясом), `jsonb`.',
        'Ограничения защищают данные: `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `CHECK`, `DEFAULT`.',
        'Для ключа с автонумерацией в современном Postgres пишут `GENERATED ALWAYS AS IDENTITY` вместо старого `serial`.'
      ],
      items: [
        { q: 'Создать таблицу notes с одним текстовым столбцом body', a: 'CREATE TABLE notes (body text);', h: 'text — строка любой длины. В Postgres он не медленнее varchar.' },
        { q: 'Столбец-ключ id с автонумерацией', a: 'id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY', h: 'Современная замена serial: номер выдаёт сама база.', norun: true },
        { q: 'Обязательный текстовый столбец title', a: 'title text NOT NULL', h: 'NOT NULL — значение обязательно.', norun: true },
        { q: 'Цена с двумя знаками после запятой', a: 'price numeric(8,2)', h: 'numeric считает деньги точно, а float может дать 0.30000000000000004.', norun: true },
        { q: 'Флажок «в наличии», по умолчанию — да', a: 'in_stock boolean DEFAULT true', h: 'DEFAULT подставится, если значение не указали.', norun: true },
        { q: 'Время создания с часовым поясом, по умолчанию — сейчас', a: 'created_at timestamptz DEFAULT now()', h: 'timestamptz хранит момент времени без путаницы с поясами.', norun: true },
        { q: 'E-mail без повторов', a: 'email text UNIQUE', h: 'UNIQUE не даст записать два одинаковых значения.', norun: true },
        { q: 'Цена обязательно больше нуля', a: 'CHECK (price > 0)', h: 'CHECK — своё правило для значений.', norun: true },
        { q: 'Добавить столбец phone в таблицу customers', a: 'ALTER TABLE customers ADD COLUMN phone text;', h: 'ALTER TABLE меняет существующую таблицу.' },
        { q: 'Удалить таблицу order_items', a: 'DROP TABLE order_items;', h: 'Удаляет таблицу со всеми данными.' }
      ],
      tasks: [
        { type: 'query', task: 'Создай таблицу reviews: id (ключ с автонумерацией), product_id integer и stars integer.', sol: 'CREATE TABLE reviews (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, product_id integer, stars integer)', check: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'reviews' ORDER BY ordinal_position", ordered: true },
        { type: 'choice', q: 'Какой тип выбрать для цены в рублях с копейками?', a: 'numeric', no: ['real', 'double precision', 'text'], h: 'real и double precision — приближённые числа, на деньгах копейки «уплывают».' },
        { type: 'output', code: 'SELECT 0.1::float8 + 0.2::float8 = 0.3;', a: 'false', no: ['true', 'NULL', 'ошибка'], h: 'Числа с плавающей точкой хранятся приближённо. С numeric было бы true.' },
        { type: 'choice', q: 'Что такое PRIMARY KEY?', a: 'Столбец, который однозначно определяет строку: уникальный и не NULL', no: ['Первый столбец таблицы', 'Пароль к таблице', 'Самый важный индекс в базе'], h: 'По ключу на строку ссылаются другие таблицы.' },
        { type: 'query', task: 'Добавь в таблицу products столбец calories с типом integer.', sol: 'ALTER TABLE products ADD COLUMN calories integer', check: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'products' ORDER BY ordinal_position", ordered: true }
      ]
    },
    {
      id: 'dml',
      title: 'Меняем данные',
      goal: 'Добавлять, исправлять и удалять строки',
      theory: [
        '`INSERT INTO таблица (столбцы) VALUES (значения)` добавляет строки. Можно сразу несколько: `VALUES (...), (...)`.',
        '`UPDATE таблица SET столбец = значение WHERE ...` меняет строки, `DELETE FROM таблица WHERE ...` удаляет.',
        'Главное правило: в `UPDATE` и `DELETE` всегда пиши `WHERE`. Без него изменится вся таблица.',
        'Фишки Postgres: `RETURNING` сразу возвращает изменённые строки, `ON CONFLICT` решает, что делать с дубликатом.'
      ],
      items: [
        { q: 'Добавить в меню какао за 170 ₽ в категорию «напитки»', a: "INSERT INTO products (title, category, price) VALUES ('Какао', 'напитки', 170);", h: 'Остальные столбцы получат значения по умолчанию.' },
        { q: 'Добавить двух гостей одной командой', a: "INSERT INTO customers (name, city) VALUES ('Ира', 'Уфа'), ('Кирилл', 'Омск');", h: 'Несколько строк — через запятую.' },
        { q: 'Поставить капучино цену 200 ₽', a: "UPDATE products SET price = 200 WHERE title = 'Капучино';", h: 'SET — что поменять, WHERE — где.' },
        { q: 'Поднять цены на весь кофе на 10%', a: "UPDATE products SET price = price * 1.1 WHERE category = 'кофе';", h: 'Новое значение можно вычислить из старого.' },
        { q: 'Снять с продажи товар с id 8', a: 'UPDATE products SET in_stock = false WHERE id = 8;', h: 'Часто вместо удаления строку просто помечают.' },
        { q: 'Удалить гостя с id 6', a: 'DELETE FROM customers WHERE id = 6;', h: 'Если на строку ссылаются другие таблицы, Postgres не даст её удалить.' },
        { q: 'Добавить товар и сразу получить его id', a: "INSERT INTO products (title, category, price) VALUES ('Матча', 'чай', 270) RETURNING id;", h: 'RETURNING возвращает строки, которые изменила команда.' },
        { q: 'Добавить гостя, а если такой e-mail уже есть — ничего не делать', a: "INSERT INTO customers (name, city, email) VALUES ('Аня', 'Казань', 'anya@example.com') ON CONFLICT (email) DO NOTHING;", h: 'ON CONFLICT нужен уникальный столбец.' },
        { q: 'Добавить или обновить город по e-mail (upsert)', a: "INSERT INTO customers (name, city, email) VALUES ('Аня', 'Уфа', 'anya@example.com') ON CONFLICT (email) DO UPDATE SET city = EXCLUDED.city;", h: 'EXCLUDED — строка, которую пытались вставить.' },
        { q: 'Быстро очистить таблицу целиком', a: 'TRUNCATE order_items;', h: 'TRUNCATE быстрее DELETE без WHERE, но отменить его можно только в транзакции.' }
      ],
      tasks: [
        { type: 'query', task: 'Раф снова в наличии: поставь ему in_stock = true.', sol: "UPDATE products SET in_stock = true WHERE title = 'Раф'", check: 'SELECT title, in_stock FROM products ORDER BY id', ordered: true },
        { type: 'query', task: 'Добавь гостя: Лев из Казани (без почты).', sol: "INSERT INTO customers (name, city) VALUES ('Лев', 'Казань')", check: 'SELECT name, city, email FROM customers ORDER BY id', ordered: true },
        { type: 'bug', q: 'Хотели сделать скидку на эспрессо, а подешевело всё меню. Где ошибка?', lines: ['UPDATE products', 'SET price = 99;'], bad: 1, h: 'Нет WHERE: новая цена досталась всем строкам. Нужно SET price = 99 WHERE title = \'Эспрессо\'.' },
        { type: 'choice', q: 'Что делает RETURNING в INSERT?', a: 'Возвращает добавленные строки, например новый id', no: ['Отменяет вставку', 'Повторяет вставку', 'Возвращает число строк в таблице'], h: 'Не нужен лишний SELECT, чтобы узнать id.' },
        { type: 'query', task: 'Подними цену всей выпечки на 20 ₽.', sol: "UPDATE products SET price = price + 20 WHERE category = 'выпечка'", check: 'SELECT title, price FROM products ORDER BY id', ordered: true }
      ]
    },
    {
      id: 'join',
      title: 'Связи и JOIN',
      goal: 'Соединять данные из нескольких таблиц',
      theory: [
        'Таблицы связываются ключами: в `orders.customer_id` лежит `id` гостя из `customers`. `REFERENCES` не даёт сослаться на несуществующую строку.',
        '`JOIN ... ON условие` склеивает строки двух таблиц, у которых совпали ключи.',
        '`LEFT JOIN` сохраняет все строки левой таблицы, даже если пары нет: недостающие столбцы будут `NULL`.',
        'Короткие псевдонимы таблиц (`orders o`, `customers c`) делают запросы читаемыми.'
      ],
      items: [
        { q: 'Столбец, который ссылается на гостя', a: 'customer_id integer REFERENCES customers(id)', h: 'Внешний ключ: в столбце могут быть только существующие id гостей.', norun: true },
        { q: 'Номера заказов с именами гостей', a: 'SELECT orders.id, customers.name FROM orders JOIN customers ON customers.id = orders.customer_id;', h: 'ON — по какому правилу склеивать строки.' },
        { q: 'То же с короткими псевдонимами', a: 'SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;', h: 'o и c — псевдонимы таблиц.' },
        { q: 'Все гости и их заказы, даже гости без заказов', a: 'SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;', h: 'У гостей без заказов o.id будет NULL.' },
        { q: 'Гости, у которых нет ни одного заказа', a: 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;', h: 'LEFT JOIN + IS NULL — поиск «тех, у кого нет пары».' },
        { q: 'Сколько заказов у каждого гостя', a: 'SELECT c.name, count(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.name;', h: 'count(o.id), а не count(*): иначе гость без заказов получит 1.' },
        { q: 'Строки заказов с названиями товаров', a: 'SELECT oi.order_id, p.title, oi.qty FROM order_items oi JOIN products p ON p.id = oi.product_id;', h: 'order_items — таблица связи «многие ко многим».' },
        { q: 'Сумма каждого заказа', a: 'SELECT oi.order_id, sum(oi.qty * p.price) FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY oi.order_id;', h: 'JOIN, потом GROUP BY — частый рецепт отчётов.' }
      ],
      tasks: [
        { type: 'query', task: 'Выведи имя гостя и время каждого его заказа (created_at).', sol: 'SELECT c.name, o.created_at FROM orders o JOIN customers c ON c.id = o.customer_id' },
        { type: 'query', task: 'Какие товары заказывала Аня? Названия без повторов.', sol: "SELECT DISTINCT p.title FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE c.name = 'Аня'" },
        { type: 'query', task: 'Найди товары, которые ни разу не заказывали.', sol: 'SELECT p.title FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id WHERE oi.product_id IS NULL' },
        { type: 'choice', q: 'Чем LEFT JOIN отличается от обычного JOIN?', a: 'LEFT JOIN оставляет строки левой таблицы без пары', no: ['LEFT JOIN быстрее', 'LEFT JOIN соединяет только по id', 'Ничем'], h: 'Обычный (INNER) JOIN выкидывает строки без пары.' },
        { type: 'bug', q: 'Гость без заказов в отчёте получил 1 заказ. Где ошибка?', lines: ['SELECT c.name, count(*)', 'FROM customers c', 'LEFT JOIN orders o ON o.customer_id = c.id', 'GROUP BY c.name;'], bad: 0, h: 'count(*) считает и строку с NULL от LEFT JOIN. Нужно count(o.id).' }
      ]
    },
    {
      id: 'sub',
      title: 'Подзапросы, CTE и окна',
      goal: 'Строить сложные отчёты по шагам',
      theory: [
        'Подзапрос — запрос в скобках внутри другого: `WHERE price > (SELECT avg(price) FROM products)`.',
        '`WITH имя AS (...)` (CTE) даёт подзапросу имя: длинный отчёт читается сверху вниз, как рецепт.',
        'Оконные функции считают по «окну» соседних строк, не схлопывая их: `row_number() OVER (ORDER BY price)`, `rank() OVER (PARTITION BY category ...)`.',
        '`CASE WHEN ... THEN ... ELSE ... END` — «если-то» прямо в запросе.'
      ],
      items: [
        { q: 'Товары дороже средней цены', a: 'SELECT title FROM products WHERE price > (SELECT avg(price) FROM products);', h: 'Подзапрос вернул одно число — его можно сравнивать.' },
        { q: 'Гости, у которых есть заказы (через IN)', a: 'SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders);', h: 'Подзапрос вернул список id.' },
        { q: 'То же через EXISTS', a: 'SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);', h: 'EXISTS проверяет, нашлась ли хоть одна строка.' },
        { q: 'Дать подзапросу имя coffee и выбрать из него', a: "WITH coffee AS (SELECT * FROM products WHERE category = 'кофе') SELECT title FROM coffee;", h: 'CTE — как переменная внутри запроса.' },
        { q: 'Пронумеровать товары по возрастанию цены', a: 'SELECT title, row_number() OVER (ORDER BY price) FROM products;', h: 'OVER превращает функцию в оконную.' },
        { q: 'Место товара по цене внутри своей категории', a: 'SELECT title, category, rank() OVER (PARTITION BY category ORDER BY price DESC) FROM products;', h: 'PARTITION BY — своё окно для каждой категории.' },
        { q: 'Нарастающий итог проданных порций', a: 'SELECT order_id, sum(qty) OVER (ORDER BY order_id) FROM order_items;', h: 'sum с OVER (ORDER BY) копит сумму от строки к строке.' },
        { q: 'Подписать каждый товар: «дёшево» или «дорого»', a: "SELECT title, CASE WHEN price < 200 THEN 'дёшево' ELSE 'дорого' END FROM products;", h: 'CASE возвращает значение по первому подходящему условию.' }
      ],
      tasks: [
        { type: 'query', task: 'Найди гостей, которые ни разу ничего не заказывали. Выведи имена.', sol: 'SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)' },
        { type: 'query', task: 'Самый дорогой товар в каждой категории: категория и название.', sol: 'SELECT DISTINCT ON (category) category, title FROM products ORDER BY category, price DESC' },
        { type: 'choice', q: 'Чем оконная функция отличается от GROUP BY?', a: 'Она считает по группе, но не схлопывает строки', no: ['Она работает только с датами', 'Она быстрее любой другой функции', 'Ничем'], h: 'После GROUP BY от группы остаётся одна строка, а с OVER остаются все.' },
        { type: 'query', task: 'Выведи название и цену товаров, которые дороже среднего по меню.', sol: 'SELECT title, price FROM products WHERE price > (SELECT avg(price) FROM products)' },
        { type: 'order', q: 'Собери запрос с CTE: средняя цена по категориям, только выше 200.', parts: ['WITH avg_price AS (', '  SELECT category, avg(price) AS a FROM products GROUP BY category', ')', 'SELECT category FROM avg_price', 'WHERE a > 200;'], h: 'Сначала WITH с подзапросом, потом основной запрос, который им пользуется.' }
      ]
    },
    {
      id: 'pgfeat',
      title: 'Фишки Postgres: JSONB, массивы, даты',
      goal: 'Пользоваться тем, за что Postgres любят',
      theory: [
        '`jsonb` хранит JSON внутри строки таблицы. `->` достаёт значение как JSON, `->>` — как текст, `@>` проверяет «содержит ли».',
        'Массивы: `text[]`, проверка `\'тег\' = ANY(tags)`, развёртка в строки `unnest(tags)`.',
        'Даты и время: `interval \'7 days\'`, `date_trunc(\'day\', ...)`, сравнение с датами в кавычках.',
        'Полезное: `coalesce` подставляет значение вместо NULL, `string_agg` склеивает строки группы, `generate_series` делает ряды чисел и дат.'
      ],
      items: [
        { q: 'Объём напитка из jsonb-поля info как текст', a: "SELECT title, info->>'volume' FROM products;", h: '->> возвращает текст, -> возвращает jsonb.' },
        { q: 'Товары с молоком по полю info', a: "SELECT title FROM products WHERE info @> '{\"milk\": true}';", h: '@> — «содержит этот кусок JSON». Его ускоряет индекс GIN.' },
        { q: 'Товары с тегом «холодное»', a: "SELECT title FROM products WHERE 'холодное' = ANY(tags);", h: 'ANY проверяет каждый элемент массива.' },
        { q: 'Сколько тегов у каждого товара', a: 'SELECT title, cardinality(tags) FROM products;', h: 'cardinality — число элементов массива.' },
        { q: 'Развернуть теги в отдельные строки', a: 'SELECT title, unnest(tags) FROM products;', h: 'unnest превращает массив в строки.' },
        { q: 'Заказы за ноябрь 2026 года', a: "SELECT * FROM orders WHERE created_at >= '2026-11-01' AND created_at < '2026-12-01';", h: 'Полуоткрытый интервал [начало, конец) не теряет последний день.' },
        { q: 'Число заказов по дням', a: "SELECT date_trunc('day', created_at), count(*) FROM orders GROUP BY 1;", h: 'date_trunc обрезает время до дня, месяца, года.' },
        { q: 'Дата и время через неделю', a: "SELECT now() + interval '7 days';", h: 'К дате можно прибавлять interval.' },
        { q: 'Подставить «нет почты» вместо NULL', a: "SELECT name, coalesce(email, 'нет почты') FROM customers;", h: 'coalesce возвращает первое значение, которое не NULL.' },
        { q: 'Все названия категории в одной строке через запятую', a: "SELECT category, string_agg(title, ', ') FROM products GROUP BY category;", h: 'string_agg — агрегат, который склеивает текст.' },
        { q: 'Ряд чисел от 1 до 5', a: 'SELECT generate_series(1, 5);', h: 'Удобно для тестовых данных и календарей.' }
      ],
      tasks: [
        { type: 'query', task: 'Выведи названия товаров с тегом «сладкое».', sol: "SELECT title FROM products WHERE 'сладкое' = ANY(tags)" },
        { type: 'query', task: 'Товары, у которых объём в info больше 300. Выведи названия.', sol: "SELECT title FROM products WHERE (info->>'volume')::int > 300" },
        { type: 'output', code: "SELECT '{\"a\": 1}'::jsonb ->> 'a';", a: '1', no: ['{"a": 1}', 'a', 'NULL'], h: '->> вернул значение ключа a как текст.' },
        { type: 'choice', q: 'Чем -> отличается от ->>?', a: '-> возвращает jsonb, ->> возвращает текст', no: ['-> работает только с массивами', '->> быстрее и всё', 'Ничем'], h: 'Для сравнения с текстом и приведения к числу нужен ->>.' },
        { type: 'query', task: 'Выведи гостей и e-mail; где почты нет, покажи «—».', sol: "SELECT name, coalesce(email, '—') FROM customers" }
      ]
    },
    {
      id: 'tx',
      title: 'Индексы, транзакции, права',
      goal: 'Делать базу быстрой, надёжной и безопасной',
      theory: [
        'Индекс — как алфавитный указатель в книге: `CREATE INDEX` ускоряет поиск, но немного замедляет запись.',
        '`EXPLAIN` показывает план запроса: `Seq Scan` — чтение всей таблицы, `Index Scan` — поиск по индексу. `EXPLAIN ANALYZE` ещё и выполняет запрос.',
        'Транзакция `BEGIN ... COMMIT` выполняется целиком или не выполняется вовсе. `ROLLBACK` отменяет всё, что было после BEGIN.',
        'Роли и права: `CREATE ROLE`, `GRANT`, `REVOKE`. Резервная копия — `pg_dump` в терминале.'
      ],
      items: [
        { q: 'Создать индекс по городу гостей', a: 'CREATE INDEX customers_city_idx ON customers (city);', h: 'Имя индекса принято собирать из таблицы и столбца.' },
        { q: 'Посмотреть план запроса', a: "EXPLAIN SELECT * FROM customers WHERE city = 'Казань';", h: 'EXPLAIN не выполняет запрос, а только показывает план.' },
        { q: 'Выполнить запрос и показать реальное время', a: "EXPLAIN ANALYZE SELECT * FROM customers WHERE city = 'Казань';", h: 'ANALYZE по-настоящему выполняет запрос. С UPDATE и DELETE — осторожно!' },
        { q: 'Начать транзакцию', a: 'BEGIN;', h: 'Всё, что дальше, станет одним целым.', norun: true },
        { q: 'Сохранить изменения транзакции', a: 'COMMIT;', h: 'После COMMIT изменения видят все.', norun: true },
        { q: 'Отменить изменения транзакции', a: 'ROLLBACK;', h: 'Как будто ничего и не было.', norun: true },
        { q: 'Поставить точку отката внутри транзакции', a: 'SAVEPOINT before_delete;', h: 'ROLLBACK TO before_delete откатит только часть.', norun: true },
        { q: 'Создать роль для входа с паролем', a: "CREATE ROLE reader LOGIN PASSWORD 'secret';", h: 'Роль — это и пользователь, и группа.' },
        { q: 'Разрешить роли reader читать меню', a: 'GRANT SELECT ON products TO reader;', h: 'Давай ровно те права, которые нужны.', norun: true },
        { q: 'Сделать резервную копию базы shop в файл', a: 'pg_dump shop > shop.sql', h: 'pg_dump запускается в терминале, а не внутри psql.', norun: true }
      ],
      tasks: [
        { type: 'order', q: 'Собери перевод 100 ₽ со счёта 1 на счёт 2.', parts: ['BEGIN;', 'UPDATE accounts SET balance = balance - 100 WHERE id = 1;', 'UPDATE accounts SET balance = balance + 100 WHERE id = 2;', 'COMMIT;'], h: 'Если между двумя UPDATE что-то сломается, транзакция откатится и деньги не пропадут.' },
        { type: 'choice', q: 'Что значит Seq Scan в выводе EXPLAIN?', a: 'Postgres читает таблицу целиком, строку за строкой', no: ['Поиск по индексу', 'Запрос выполнен с ошибкой', 'Таблица пустая'], h: 'На маленьких таблицах это нормально и даже быстрее индекса.' },
        { type: 'choice', q: 'Что означает буква A в ACID?', a: 'Атомарность: транзакция выполняется целиком или не выполняется вовсе', no: ['Автоматическое резервное копирование', 'Асинхронность запросов', 'Авторизация пользователей'], h: 'Ещё есть C — согласованность, I — изоляция, D — долговечность.' },
        { type: 'choice', q: 'Чем платят за индекс?', a: 'Местом на диске и более медленной записью', no: ['Ничем', 'Более медленным чтением', 'Потерей данных'], h: 'При каждом INSERT и UPDATE индекс тоже нужно обновить.' },
        { type: 'query', task: 'Создай индекс products_category_idx по столбцу category таблицы products.', sol: 'CREATE INDEX products_category_idx ON products (category)', check: "SELECT indexname FROM pg_indexes WHERE tablename = 'products' ORDER BY indexname", ordered: true }
      ]
    }
  ]
};

// Будущие курсы: показываются на витрине как «скоро».
export const SOON = [
  { id: 'linux', title: 'Терминал Linux', about: 'Команды, файлы, права и конвейеры' },
  { id: 'git', title: 'Git', about: 'Коммиты, ветки и командная работа' },
  { id: 'python', title: 'Python', about: 'Переменные, условия, циклы и функции' },
  { id: 'web', title: 'HTML и CSS', about: 'Как устроены веб-страницы' },
  { id: 'net', title: 'Сети и интернет', about: 'IP, DNS, HTTP и что происходит при открытии сайта' }
];
