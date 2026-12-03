// Тропа «PostgreSQL для знатоков Oracle»: не с нуля, а через различия.
// В каждом items: q — как это делается в Oracle, a — как в Postgres. Формат тот же, что в postgres.js.
// Все запросы прогоняются тестом на настоящем Postgres на учебной базе «Кофейня Бита».

export const ORACLE_COURSE = {
  id: 'ora',
  title: 'Postgres для знатоков Oracle',
  short: 'Oracle → PG',
  icon: 'map',
  hero: 'Postgres для знатоков Oracle',
  ci: true,
  about: 'Для тех, кто годами пишет на Oracle: что в Postgres так же, что иначе и где грабли. DUAL, NVL, DECODE, ROWNUM, (+), последовательности, MERGE, PL/SQL → PL/pgSQL, словарь данных.',
  units: [
    {
      id: 'o-basics',
      title: 'Без DUAL: типы и пустые строки',
      goal: 'Перенести привычные типы и не попасть на NULL',
      theory: [
        'В Postgres нет таблицы `DUAL`: `SELECT 1` работает без `FROM`.',
        'Типы: `VARCHAR2` → `varchar` или просто `text` (в Postgres они одинаково быстрые), `NUMBER(p,s)` → `numeric(p,s)`, целые `NUMBER` → `integer`/`bigint`, `CLOB` → `text`, `BLOB` → `bytea`.',
        'Главная ловушка: `DATE` в Oracle хранит и время, а `date` в Postgres — только дату. Для даты со временем берите `timestamp` или лучше `timestamptz`.',
        'Вторая ловушка: в Oracle пустая строка — это `NULL`. В Postgres `\'\'` и `NULL` — разные вещи, и `\'abc\' || NULL` даёт `NULL`.'
      ],
      items: [
        { q: 'Oracle: SELECT 1 FROM dual', a: 'SELECT 1;', h: 'FROM в Postgres необязателен, DUAL не нужен.' },
        { q: 'Oracle: SELECT SYSDATE FROM dual', a: 'SELECT now();', alt: ['SELECT current_timestamp;'], h: 'now() — время начала транзакции. Точное «сейчас» внутри длинной транзакции — clock_timestamp().' },
        { q: 'Oracle: SELECT TRUNC(SYSDATE) FROM dual', a: 'SELECT current_date;', h: 'current_date — сегодняшняя дата без времени.' },
        { q: 'Oracle: name VARCHAR2(100)', a: 'name varchar(100)', alt: ['name text'], h: 'Длина считается в символах, а не байтах. Без ограничения — просто text.', norun: true },
        { q: 'Oracle: price NUMBER(10,2)', a: 'price numeric(10,2)', h: 'numeric — точные числа, как NUMBER.', norun: true },
        { q: 'Oracle: id NUMBER(18)', a: 'id bigint', h: 'Целые NUMBER лучше переводить в integer/bigint: они быстрее numeric.', norun: true },
        { q: 'Oracle: created DATE (с временем)', a: 'created timestamp(0)', alt: ['created timestamptz'], h: 'date в Postgres — только дата! timestamp(0) — дата и время с точностью до секунды, как DATE в Oracle.', norun: true },
        { q: 'Oracle: body CLOB', a: 'body text', h: 'text хранит до 1 ГБ, отдельный тип для больших строк не нужен.', norun: true },
        { q: 'Oracle: photo BLOB', a: 'photo bytea', h: 'bytea — двоичные данные.', norun: true },
        { q: 'Oracle: SELECT 7/2 FROM dual (= 3.5)', a: 'SELECT 7 / 2.0;', alt: ['SELECT 7::numeric / 2;'], h: 'В Postgres целое делится на целое нацело: 7 / 2 = 3. Нужен хотя бы один numeric.' }
      ],
      tasks: [
        { type: 'output', code: "SELECT '' IS NULL;", a: 'false', no: ['true', 'NULL', 'ошибка'], h: 'В Postgres пустая строка — не NULL. При миграции проверьте все WHERE col IS NULL.' },
        { type: 'output', code: "SELECT 'abc' || NULL;", a: 'NULL', no: ['abc', "'abc'", 'ошибка'], h: 'Oracle молча считает NULL пустой строкой, а в Postgres склейка с NULL даёт NULL. Используйте concat() или coalesce.' },
        { type: 'choice', q: 'Перенесли столбец DATE из Oracle в date Postgres. Что потеряли?', a: 'Время: в date Postgres только дата', no: ['Ничего', 'Часовой пояс', 'Год'], h: 'Для DATE из Oracle нужен timestamp(0).' },
        { type: 'query', task: "Перепиши на Postgres: SELECT name || ' (' || email || ')' FROM customers — так, чтобы гости без почты не превратились в NULL.", sol: "SELECT name || ' (' || coalesce(email, '') || ')' FROM customers" },
        { type: 'output', code: 'SELECT 7 / 2;', a: '3', no: ['3.5', '4', 'ошибка'], h: 'Целочисленное деление — частый сюрприз после Oracle.' }
      ]
    },
    {
      id: 'o-func',
      title: 'NVL, DECODE и функции',
      goal: 'Найти замену привычным функциям Oracle',
      theory: [
        '`NVL` → `coalesce` (стандарт SQL, принимает любое число аргументов). `NVL2` и `DECODE` → `CASE`.',
        'Многие функции совпадают: `substr`, `to_char`, `to_date`, `upper`, `trim`, `round`. `INSTR` → `strpos`.',
        'Даты считаются через `interval`: `ADD_MONTHS(d, 1)` → `d + interval \'1 month\'`, `TRUNC(d)` → `date_trunc(\'day\', d)` или `d::date`.',
        '`LISTAGG ... WITHIN GROUP` → `string_agg(x, \', \' ORDER BY x)`.'
      ],
      items: [
        { q: "Oracle: NVL(email, 'нет почты')", a: "SELECT coalesce(email, 'нет почты') FROM customers;", h: 'coalesce возвращает первый не-NULL аргумент.' },
        { q: "Oracle: NVL2(email, 'есть', 'нет')", a: "SELECT CASE WHEN email IS NOT NULL THEN 'есть' ELSE 'нет' END FROM customers;", h: 'NVL2 нет — пишем CASE.' },
        { q: "Oracle: DECODE(status, 'done', 'Готов', 'new', 'Новый', 'Другое')", a: "SELECT CASE status WHEN 'done' THEN 'Готов' WHEN 'new' THEN 'Новый' ELSE 'Другое' END FROM orders;", h: 'Простой CASE — прямая замена DECODE. Важно: DECODE считает NULL = NULL, а CASE — нет.' },
        { q: "Oracle: INSTR(title, 'о')", a: "SELECT strpos(title, 'о') FROM products;", h: 'strpos(строка, подстрока). Для поиска с позиции и вхождения — regexp_instr (Postgres 15+).' },
        { q: 'Oracle: SUBSTR(title, 1, 3)', a: 'SELECT substr(title, 1, 3) FROM products;', h: 'substr есть и в Postgres. Но отрицательная позиция (с конца строки) работает иначе — используйте right().' },
        { q: "Oracle: TO_CHAR(created_at, 'DD.MM.YYYY')", a: "SELECT to_char(created_at, 'DD.MM.YYYY') FROM orders;", h: 'to_char и маски форматов почти такие же.' },
        { q: 'Oracle: ADD_MONTHS(born, 1)', a: "SELECT born + interval '1 month' FROM customers;", h: 'К датам прибавляют interval.' },
        { q: 'Oracle: TRUNC(created_at) — отрезать время', a: "SELECT date_trunc('day', created_at) FROM orders;", alt: ['SELECT created_at::date FROM orders;'], h: 'date_trunc сохраняет тип, ::date превращает в дату.' },
        { q: "Oracle: LISTAGG(title, ', ') WITHIN GROUP (ORDER BY title)", a: "SELECT category, string_agg(title, ', ' ORDER BY title) FROM products GROUP BY category;", h: 'ORDER BY пишется прямо внутри агрегата.' },
        { q: "Oracle: TO_NUMBER('42')", a: "SELECT '42'::integer;", alt: ["SELECT cast('42' AS integer);"], h: ':: — короткая запись CAST, её любят в Postgres.' }
      ],
      tasks: [
        { type: 'query', task: "Перепиши на Postgres: SELECT title, DECODE(in_stock, 1, 'есть', 'нет') FROM products. В Postgres in_stock — boolean.", sol: "SELECT title, CASE WHEN in_stock THEN 'есть' ELSE 'нет' END FROM products" },
        { type: 'query', task: "Перепиши на Postgres: SELECT city, LISTAGG(name, ', ') WITHIN GROUP (ORDER BY name) FROM customers GROUP BY city", sol: "SELECT city, string_agg(name, ', ' ORDER BY name) FROM customers GROUP BY city" },
        { type: 'output', code: "SELECT strpos('Капучино', 'у');", a: '4', no: ['3', '0', 'NULL'], h: 'Позиции считаются с единицы, как в Oracle.' },
        { type: 'choice', q: 'Чем coalesce лучше NVL?', a: 'Принимает сколько угодно аргументов и есть в стандарте SQL', no: ['Работает только с числами', 'Быстрее в 10 раз', 'Ничем, это синоним'], h: 'coalesce(a, b, c, 0) — первое не-NULL значение из списка.' },
        { type: 'bug', q: 'Запрос перенесли из Oracle, а он падает. Где ошибка?', lines: ['SELECT name,', '       NVL(email, \'—\')', 'FROM customers;'], bad: 1, h: 'Функции NVL в Postgres нет. Замените на coalesce (или поставьте расширение orafce).' }
      ]
    },
    {
      id: 'o-rows',
      title: 'ROWNUM, последовательности, иерархии',
      goal: 'Перевести ROWNUM, NEXTVAL, CONNECT BY и MINUS',
      theory: [
        '`ROWNUM` нет. Для «первых N» — `ORDER BY ... LIMIT N` или стандартный `FETCH FIRST N ROWS ONLY`. Для нумерации — `row_number() OVER (...)`.',
        'Последовательности есть: `CREATE SEQUENCE`, но вызов — функцией: `nextval(\'seq\')`, `currval(\'seq\')`. Для ключей вместо «последовательность + триггер» — `GENERATED ALWAYS AS IDENTITY`.',
        '`CONNECT BY` → `WITH RECURSIVE`. `MINUS` → `EXCEPT`. `ROWID` → `ctid`, но он меняется после UPDATE, так что ключом его не делают.'
      ],
      items: [
        { q: 'Oracle: SELECT * FROM (SELECT * FROM products ORDER BY price DESC) WHERE ROWNUM <= 3', a: 'SELECT * FROM products ORDER BY price DESC LIMIT 3;', alt: ['SELECT * FROM products ORDER BY price DESC FETCH FIRST 3 ROWS ONLY;'], h: 'Подзапрос не нужен: LIMIT применяется после сортировки.' },
        { q: 'Oracle 12c: OFFSET 3 ROWS FETCH NEXT 3 ROWS ONLY', a: 'SELECT * FROM products ORDER BY id LIMIT 3 OFFSET 3;', alt: ['SELECT * FROM products ORDER BY id OFFSET 3 ROWS FETCH NEXT 3 ROWS ONLY;'], h: 'Синтаксис Oracle 12c в Postgres тоже работает.' },
        { q: 'Oracle: SELECT ROWNUM, title FROM products', a: 'SELECT row_number() OVER (), title FROM products;', h: 'Нумерацию строк делает оконная функция.' },
        { q: 'Oracle: CREATE SEQUENCE order_seq START WITH 100', a: 'CREATE SEQUENCE order_seq START WITH 100;', h: 'Создаётся так же.' },
        { q: 'Oracle: SELECT order_seq.NEXTVAL FROM dual', a: "SELECT nextval('order_seq');", h: 'Имя последовательности — строкой в функции.', norun: true },
        { q: 'Oracle: SELECT order_seq.CURRVAL FROM dual', a: "SELECT currval('order_seq');", h: 'Как и в Oracle, работает только после nextval в этой сессии.', norun: true },
        { q: 'Oracle: ключ через SEQUENCE + BEFORE INSERT триггер', a: 'id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY', h: 'Identity-столбец заменяет пару «последовательность + триггер».', norun: true },
        { q: 'Oracle: SELECT LEVEL FROM dual CONNECT BY LEVEL <= 5', a: 'SELECT generate_series(1, 5);', h: 'Для рядов чисел — generate_series. Для настоящих иерархий — WITH RECURSIVE.' },
        { q: 'Oracle: иерархия CONNECT BY PRIOR id = parent_id', a: 'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 5) SELECT i FROM n;', h: 'Рекурсивный CTE: стартовая часть UNION ALL шаг рекурсии.' },
        { q: "Oracle: SELECT city FROM customers MINUS SELECT 'Москва' FROM dual", a: "SELECT city FROM customers EXCEPT SELECT 'Москва';", h: 'MINUS в Postgres называется EXCEPT. FROM dual тоже не нужен.' },
        { q: 'Oracle: SELECT ROWID, title FROM products', a: 'SELECT ctid, title FROM products;', h: 'ctid — физический адрес строки. После UPDATE и VACUUM он другой.' }
      ],
      tasks: [
        { type: 'query', task: 'Перепиши на Postgres: SELECT * FROM (SELECT name, born FROM customers ORDER BY born) WHERE ROWNUM <= 2', sol: 'SELECT name, born FROM customers ORDER BY born LIMIT 2', ordered: true },
        { type: 'bug', q: 'Хотели самый дорогой товар. Где ошибка переноса?', lines: ['SELECT title, price', 'FROM products', 'WHERE ROWNUM = 1', 'ORDER BY price DESC;'], bad: 2, h: 'ROWNUM нет в Postgres. Пишите ORDER BY price DESC LIMIT 1 (а в Oracle этот запрос ещё и неверен: ROWNUM считается до сортировки).' },
        { type: 'query', task: 'Перепиши на Postgres: SELECT category FROM products MINUS SELECT category FROM products WHERE NOT in_stock', sol: 'SELECT category FROM products EXCEPT SELECT category FROM products WHERE NOT in_stock' },
        { type: 'choice', q: 'Чем заменить связку «SEQUENCE + триггер» для первичного ключа?', a: 'GENERATED ALWAYS AS IDENTITY', no: ['ROWID', 'ctid', 'DEFAULT 0'], h: 'Identity появился в Postgres 10 и есть в стандарте SQL.' },
        { type: 'order', q: 'Собери рекурсивный запрос: числа от 1 до 3.', parts: ['WITH RECURSIVE n(i) AS (', '  SELECT 1', '  UNION ALL', '  SELECT i + 1 FROM n WHERE i < 3', ')', 'SELECT i FROM n;'], h: 'Сначала якорь, потом UNION ALL и рекурсивный шаг с условием остановки.' }
      ]
    },
    {
      id: 'o-dml',
      title: '(+), MERGE и транзакции',
      goal: 'Переписать соединения и upsert, понять транзакции Postgres',
      theory: [
        'Старый синтаксис внешнего соединения `(+)` не поддерживается: только `LEFT JOIN` / `RIGHT JOIN`.',
        '`MERGE` есть с Postgres 15, но привычнее и короче `INSERT ... ON CONFLICT DO UPDATE` (нужен уникальный ключ).',
        'DDL в Postgres транзакционный: `CREATE TABLE`, `ALTER TABLE` можно откатить `ROLLBACK`. Неявного COMMIT перед DDL нет.',
        'После ошибки внутри транзакции все следующие команды падают с «current transaction is aborted» — нужен `ROLLBACK` (или `SAVEPOINT`).',
        '`RETURNING ... INTO` в PL/SQL → просто `RETURNING` в SQL.'
      ],
      items: [
        { q: 'Oracle: FROM customers c, orders o WHERE o.customer_id(+) = c.id', a: 'SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;', h: '(+) стоит у «необязательной» таблицы — она и оказывается справа в LEFT JOIN.' },
        { q: 'Oracle: FROM orders o, customers c WHERE c.id = o.customer_id', a: 'SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;', h: 'Запятая и WHERE тоже работают, но явный JOIN читается лучше.' },
        { q: 'Oracle: MERGE INTO customers ... WHEN MATCHED THEN UPDATE ... WHEN NOT MATCHED THEN INSERT', a: "INSERT INTO customers (name, city, email) VALUES ('Аня', 'Уфа', 'anya@example.com') ON CONFLICT (email) DO UPDATE SET city = EXCLUDED.city;", h: 'EXCLUDED — строка, которую пытались вставить.' },
        { q: 'Oracle: MERGE ... WHEN NOT MATCHED THEN INSERT (только вставка)', a: "INSERT INTO customers (name, city, email) VALUES ('Аня', 'Казань', 'anya@example.com') ON CONFLICT (email) DO NOTHING;", h: 'DO NOTHING молча пропускает дубликат.' },
        { q: 'PL/SQL: INSERT ... RETURNING id INTO v_id', a: "INSERT INTO products (title, category, price) VALUES ('Матча', 'чай', 270) RETURNING id;", h: 'В обычном SQL RETURNING просто возвращает строки.' },
        { q: 'Oracle: UPDATE ... и сразу узнать новые значения', a: "UPDATE products SET price = price + 10 WHERE category = 'чай' RETURNING title, price;", h: 'RETURNING работает и в UPDATE, и в DELETE.' },
        { q: 'Oracle: SELECT ... FOR UPDATE SKIP LOCKED (очередь задач)', a: "SELECT id FROM orders WHERE status = 'new' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;", h: 'Работает так же — классика очередей на Postgres.' },
        { q: 'Откатить по ошибке созданную таблицу', a: 'ROLLBACK;', h: 'В Postgres CREATE TABLE внутри транзакции откатывается — в Oracle так нельзя.', norun: true },
        { q: 'Вернуться к точке внутри транзакции после ошибки', a: 'ROLLBACK TO SAVEPOINT sp1;', h: 'Без этого после любой ошибки транзакцию можно только откатить целиком.', norun: true }
      ],
      tasks: [
        { type: 'query', task: 'Перепиши на Postgres: SELECT c.name, o.id FROM customers c, orders o WHERE o.customer_id(+) = c.id AND c.city = \'Пермь\'', sol: "SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE c.city = 'Пермь'" },
        { type: 'choice', q: 'В psql выполнили BEGIN; потом запрос с ошибкой, потом верный SELECT. Что будет?', a: 'Ошибка «current transaction is aborted», пока не сделать ROLLBACK', no: ['SELECT выполнится как обычно', 'Postgres сам откатит только ошибочную команду', 'Сессия закроется'], h: 'Postgres не откатывает отдельную команду, как Oracle: вся транзакция становится «сломанной».' },
        { type: 'choice', q: 'Можно ли в Postgres откатить ALTER TABLE?', a: 'Да, DDL транзакционный', no: ['Нет, DDL делает неявный COMMIT', 'Только с FLASHBACK', 'Только для пустых таблиц'], h: 'Это одно из любимых отличий Postgres: миграцию схемы можно выполнить целиком или никак.' },
        { type: 'query', task: 'Upsert: гостю с почтой dina@example.com поставь город «Тверь»; если такой почты нет — добавь гостя Дина из Твери.', sol: "INSERT INTO customers (name, city, email) VALUES ('Дина', 'Тверь', 'dina@example.com') ON CONFLICT (email) DO UPDATE SET city = EXCLUDED.city", check: 'SELECT name, city, email FROM customers ORDER BY id', ordered: true }
      ]
    },
    {
      id: 'o-plsql',
      title: 'PL/SQL → PL/pgSQL',
      goal: 'Переписать блоки, функции, процедуры и триггеры',
      theory: [
        'Тело функции — строка в долларовых кавычках `$$ ... $$`, а язык указывается явно: `LANGUAGE plpgsql` или `LANGUAGE sql`.',
        'Анонимный блок: `DO $$ BEGIN ... END $$;`. Вывод вместо `DBMS_OUTPUT.PUT_LINE` — `RAISE NOTICE`.',
        'Пакетов нет: функции группируют по схемам. `%TYPE` и `%ROWTYPE` работают. Исключения: `EXCEPTION WHEN no_data_found` (с `SELECT ... INTO STRICT`).',
        'Триггер — это две части: функция `RETURNS trigger` и `CREATE TRIGGER ... EXECUTE FUNCTION`.'
      ],
      items: [
        { q: "PL/SQL: BEGIN DBMS_OUTPUT.PUT_LINE('Привет'); END;", a: "DO $$ BEGIN RAISE NOTICE 'Привет'; END $$;", h: 'DO выполняет анонимный блок на PL/pgSQL.' },
        { q: "PL/SQL: DBMS_OUTPUT.PUT_LINE('Итого: ' || v_sum)", a: "RAISE NOTICE 'Итого: %', v_sum;", h: '% — место для значения в строке.', norun: true },
        { q: 'PL/SQL: FUNCTION ... RETURN NUMBER IS BEGIN RETURN p * 1.2; END;', a: 'CREATE FUNCTION with_vat(p numeric) RETURNS numeric LANGUAGE sql AS $$ SELECT p * 1.2 $$;', h: 'RETURN → RETURNS, тело — в $$. Простые функции пишут на LANGUAGE sql.' },
        { q: 'PL/SQL: функция с переменными и IF', a: 'CREATE FUNCTION label(p numeric) RETURNS text LANGUAGE plpgsql AS $$ BEGIN IF p < 200 THEN RETURN \'дёшево\'; END IF; RETURN \'дорого\'; END $$;', h: 'Внутри plpgsql всё почти как в PL/SQL: IF, LOOP, RETURN.' },
        { q: 'PL/SQL: функция, возвращающая SYS_REFCURSOR со списком товаров', a: 'CREATE FUNCTION cheap() RETURNS SETOF products LANGUAGE sql AS $$ SELECT * FROM products WHERE price < 200 $$;', h: 'Функция-таблица: SELECT * FROM cheap();' },
        { q: 'PL/SQL: v_price products.price%TYPE;', a: 'v_price products.price%TYPE;', h: '%TYPE и %ROWTYPE работают так же.', norun: true },
        { q: 'PL/SQL: SELECT ... INTO v ... EXCEPTION WHEN NO_DATA_FOUND', a: 'SELECT price INTO STRICT v_price FROM products WHERE id = p_id;', h: 'Без STRICT в PL/pgSQL «нет строк» — не ошибка, а NULL в переменной.', norun: true },
        { q: 'Oracle: CREATE PACKAGE billing (группа процедур)', a: 'CREATE SCHEMA billing;', h: 'Пакетов нет: функции кладут в схему billing и вызывают как billing.func().' },
        { q: 'Oracle: EXEC my_proc', a: 'CALL my_proc();', h: 'Процедуры (Postgres 11+) вызываются через CALL, функции — через SELECT.', norun: true },
        { q: 'Oracle: CREATE TRIGGER ... BEFORE UPDATE ... FOR EACH ROW BEGIN ... END;', a: 'CREATE TRIGGER touch BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION set_updated();', h: 'Сам код — в отдельной функции RETURNS trigger, которая возвращает NEW.', norun: true }
      ],
      tasks: [
        { type: 'order', q: 'Собери функцию на PL/pgSQL: число заказов гостя.', parts: ['CREATE FUNCTION order_count(p_id integer) RETURNS bigint', 'LANGUAGE plpgsql AS $$', 'BEGIN', '  RETURN (SELECT count(*) FROM orders WHERE customer_id = p_id);', 'END', '$$;'], h: 'Заголовок, язык, тело в $$ между BEGIN и END.' },
        { type: 'query', task: 'Создай функцию with_vat(p numeric), которая возвращает p * 1.2, и вызови её в том же запросе: SELECT title, with_vat(price) FROM products.', sol: 'CREATE FUNCTION with_vat(p numeric) RETURNS numeric LANGUAGE sql AS $$ SELECT p * 1.2 $$; SELECT title, with_vat(price) FROM products' },
        { type: 'choice', q: 'Чем заменить пакет Oracle в Postgres?', a: 'Схемой с функциями', no: ['Расширением', 'Таблицей', 'Представлением'], h: 'Глобальные переменные пакета обычно переносят в таблицу или в настройки сессии (set_config).' },
        { type: 'choice', q: 'SELECT INTO в PL/pgSQL не нашёл строк. Что будет без STRICT?', a: 'Переменная станет NULL, ошибки не будет', no: ['Исключение NO_DATA_FOUND', 'Функция вернёт 0 строк', 'Транзакция откатится'], h: 'Хотите поведение как в Oracle — пишите INTO STRICT.' },
        { type: 'bug', q: 'Функция не создаётся. Где ошибка?', lines: ['CREATE FUNCTION two() RETURN integer', 'LANGUAGE sql AS $$', '  SELECT 2', '$$;'], bad: 0, h: 'В Postgres RETURNS, а не RETURN, как в PL/SQL.' }
      ]
    },
    {
      id: 'o-admin',
      title: 'Схемы, роли и словарь данных',
      goal: 'Ориентироваться в Postgres как администратор Oracle',
      theory: [
        'В Oracle пользователь = схема. В Postgres роль и схема — разные объекты: в одной базе много схем, доступ к ним дают `GRANT`.',
        '`ALTER SESSION SET CURRENT_SCHEMA` → `SET search_path`.',
        'Словарь данных: вместо `USER_TABLES`, `ALL_TAB_COLUMNS` — `information_schema` и каталоги `pg_*`; вместо `V$SESSION` — `pg_stat_activity`.',
        'Без кавычек Oracle переводит имена в ВЕРХНИЙ регистр, а Postgres — в нижний. `"Orders"` в кавычках — отдельное имя, лучше так не делать.',
        'Вместо UNDO — MVCC со старыми версиями строк в самой таблице: их убирает `VACUUM` (обычно autovacuum). Статистику собирает `ANALYZE`.'
      ],
      items: [
        { q: 'Oracle: ALTER SESSION SET CURRENT_SCHEMA = shop', a: 'SET search_path TO shop, public;', h: 'search_path — список схем, где искать объекты без префикса.' },
        { q: 'Oracle: SELECT table_name FROM user_tables', a: "SELECT tablename FROM pg_tables WHERE schemaname = 'public';", alt: ["SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';"], h: 'information_schema — стандарт, pg_* — подробнее и быстрее.' },
        { q: "Oracle: SELECT column_name, data_type FROM all_tab_columns WHERE table_name = 'PRODUCTS'", a: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'products';", h: 'Имя таблицы — в нижнем регистре!' },
        { q: 'Oracle: SELECT sid, status, sql_id FROM v$session', a: 'SELECT pid, state, query FROM pg_stat_activity;', h: 'Каждое подключение в Postgres — отдельный процесс с pid.' },
        { q: 'Oracle: ALTER SYSTEM KILL SESSION', a: 'SELECT pg_terminate_backend(12345);', h: 'pg_cancel_backend отменяет запрос, pg_terminate_backend — всё подключение.', norun: true },
        { q: 'Oracle: EXPLAIN PLAN FOR ...; SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY)', a: "EXPLAIN SELECT * FROM customers WHERE city = 'Казань';", h: 'План сразу в ответе. EXPLAIN ANALYZE — с реальным выполнением.' },
        { q: "Oracle: DBMS_STATS.GATHER_TABLE_STATS('SHOP', 'PRODUCTS')", a: 'ANALYZE products;', h: 'Обычно статистику собирает autovacuum сам.' },
        { q: 'Oracle: CREATE USER shop IDENTIFIED BY secret', a: "CREATE ROLE shop LOGIN PASSWORD 'secret';", h: 'Роль с правом входа — это «пользователь». Схему ему создают отдельно.' },
        { q: 'Oracle: схема пользователя shop', a: 'CREATE SCHEMA shop AUTHORIZATION shop;', h: 'Схема с владельцем shop.', norun: true },
        { q: 'SQL*Plus: @migrate.sql', a: '\\i migrate.sql', h: 'В psql скрипт запускают через \\i, а из терминала — psql -f migrate.sql.', norun: true },
        { q: 'Oracle: expdp / exp', a: 'pg_dump shop > shop.sql', h: 'pg_dump — логическая копия базы, pg_restore — восстановление из формата -Fc.', norun: true }
      ],
      tasks: [
        { type: 'choice', q: 'Выполнили CREATE TABLE Orders (...) без кавычек. Как Postgres сохранил имя?', a: 'orders', no: ['ORDERS', 'Orders', '"Orders"'], h: 'Без кавычек Postgres переводит имена в нижний регистр (Oracle — в верхний).' },
        { type: 'query', task: 'Выведи имена столбцов и их типы таблицы orders из словаря данных, по порядку столбцов.', sol: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'orders' ORDER BY ordinal_position", ordered: true },
        { type: 'choice', q: 'Что в Postgres вместо UNDO-табличного пространства?', a: 'Старые версии строк в самой таблице, их чистит VACUUM', no: ['Журнал REDO', 'Отдельный UNDO-файл', 'Ничего, старых версий нет'], h: 'Поэтому за autovacuum и «распуханием» таблиц нужно следить.' },
        { type: 'choice', q: 'Чем роль в Postgres отличается от пользователя в Oracle?', a: 'Роль не равна схеме: схемы — отдельные объекты', no: ['Роль не может входить в базу', 'Ничем', 'Роль — это только группа'], h: 'Роль с LOGIN — пользователь, без LOGIN — группа. Схема — пространство имён внутри базы.' },
        { type: 'query', task: 'Список таблиц схемы public по алфавиту (как SELECT table_name FROM user_tables ORDER BY 1).', sol: "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename", ordered: true }
      ]
    }
  ]
};
