// Учебная база «Кофейня Бита»: на ней запускаются все SQL-задания курса PostgreSQL.
// Даты фиксированы, чтобы ответы на задания не зависели от сегодняшнего дня.
export const DEMO_SQL = `
CREATE TABLE customers (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL,
  email text UNIQUE,
  born date
);
CREATE TABLE products (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL,
  price numeric(8,2) NOT NULL CHECK (price > 0),
  in_stock boolean NOT NULL DEFAULT true,
  tags text[] NOT NULL DEFAULT '{}',
  info jsonb NOT NULL DEFAULT '{}'
);
CREATE TABLE orders (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES customers(id),
  created_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'new'
);
CREATE TABLE order_items (
  order_id integer NOT NULL REFERENCES orders(id),
  product_id integer NOT NULL REFERENCES products(id),
  qty integer NOT NULL CHECK (qty > 0),
  PRIMARY KEY (order_id, product_id)
);

INSERT INTO customers (name, city, email, born) VALUES
  ('Аня', 'Казань', 'anya@example.com', '2001-04-12'),
  ('Борис', 'Москва', 'boris@example.com', '1990-09-30'),
  ('Вера', 'Казань', NULL, '1998-01-05'),
  ('Гоша', 'Самара', 'gosha@example.com', '2004-07-21'),
  ('Дина', 'Москва', 'dina@example.com', '1987-12-02'),
  ('Егор', 'Пермь', NULL, NULL),
  ('Жанна', 'Самара', 'zhanna@example.com', '1995-03-17'),
  ('Зарина', 'Казань', 'zarina@example.com', '2000-10-08');

INSERT INTO products (title, category, price, in_stock, tags, info) VALUES
  ('Эспрессо', 'кофе', 120, true, '{горячее,крепкое}', '{"volume": 40, "milk": false}'),
  ('Капучино', 'кофе', 190, true, '{горячее,молоко}', '{"volume": 250, "milk": true}'),
  ('Латте', 'кофе', 210, true, '{горячее,молоко}', '{"volume": 350, "milk": true}'),
  ('Раф', 'кофе', 260, false, '{горячее,молоко,сладкое}', '{"volume": 300, "milk": true}'),
  ('Колд брю', 'кофе', 230, true, '{холодное}', '{"volume": 300, "milk": false}'),
  ('Зелёный чай', 'чай', 150, true, '{горячее}', '{"volume": 400}'),
  ('Масала', 'чай', 220, true, '{горячее,молоко,пряное}', '{"volume": 350, "milk": true}'),
  ('Круассан', 'выпечка', 140, true, '{сладкое}', '{"weight": 70}'),
  ('Синнабон', 'выпечка', 240, true, '{сладкое}', '{"weight": 120}'),
  ('Сэндвич с сыром', 'еда', 290, true, '{сытное}', '{"weight": 180}'),
  ('Сырники', 'еда', 310, false, '{сладкое,сытное}', '{"weight": 200}'),
  ('Лимонад', 'напитки', 180, true, '{холодное,сладкое}', '{"volume": 400}');

INSERT INTO orders (customer_id, created_at, status) VALUES
  (1, '2026-11-02 09:15+03', 'done'),
  (2, '2026-11-02 12:40+03', 'done'),
  (1, '2026-11-05 08:55+03', 'done'),
  (3, '2026-11-07 17:20+03', 'cancelled'),
  (4, '2026-11-10 10:05+03', 'done'),
  (5, '2026-11-12 13:30+03', 'done'),
  (2, '2026-11-15 19:45+03', 'done'),
  (7, '2026-11-18 11:10+03', 'done'),
  (1, '2026-11-21 09:00+03', 'done'),
  (8, '2026-11-24 15:35+03', 'new'),
  (5, '2026-11-27 08:20+03', 'new'),
  (4, '2026-11-28 18:00+03', 'new');

INSERT INTO order_items (order_id, product_id, qty) VALUES
  (1, 2, 1), (1, 8, 1),
  (2, 1, 2), (2, 10, 1),
  (3, 3, 1),
  (4, 4, 2), (4, 9, 1),
  (5, 5, 1), (5, 8, 2),
  (6, 7, 1), (6, 2, 1),
  (7, 2, 2), (7, 9, 2),
  (8, 6, 1),
  (9, 2, 1), (9, 8, 1),
  (10, 3, 1), (10, 9, 1),
  (11, 1, 1),
  (12, 5, 2), (12, 10, 1);
`;

// Короткая шпаргалка по таблицам для экрана задания
export const DEMO_TABLES = [
  { name: 'customers', title: 'Гости', cols: ['id', 'name', 'city', 'email', 'born'] },
  { name: 'products', title: 'Меню', cols: ['id', 'title', 'category', 'price', 'in_stock', 'tags', 'info'] },
  { name: 'orders', title: 'Заказы', cols: ['id', 'customer_id', 'created_at', 'status'] },
  { name: 'order_items', title: 'Строки заказов', cols: ['order_id', 'product_id', 'qty'] }
];
