import test from 'node:test';
import assert from 'node:assert/strict';
import * as dk from '../public/js/sim/dockersim.js';
import { AGENT_CARDS, SEC_CARDS, checkBrief } from '../public/js/review/cards.js';
import { COURSES } from '../public/js/data/courses.js';
import { QUESTS } from '../public/js/data/quests.js';
import { AUDIENCE } from '../public/js/data/audience.js';
import { GROWNUP } from '../public/js/data/worlds.js';
import { itemKind } from '../public/js/lesson.js';

test('новые тропы подключены: сюжеты, возраст, раздел для взрослых', () => {
  for (const id of ['agents', 'docker', 'sec']) {
    const c = COURSES.find(x => x.id === id); assert.ok(c, id);
    assert.equal(c.units.length, 6);
    for (const u of c.units) assert.ok(QUESTS[u.id]?.boss, u.id);
    assert.ok(AUDIENCE[id]); assert.ok(GROWNUP.items.includes(id));
  }
});

test('термины латиницей в теоретических тропах не показываются как команды', () => {
  for (const id of ['agents', 'sec']) for (const u of COURSES.find(x => x.id === id).units) for (const it of u.items) assert.notEqual(itemKind(it), 'code', `${id}: ${it.a}`);
  for (const u of COURSES.find(x => x.id === 'docker').units) for (const it of u.items) assert.equal(itemKind(it), 'code', it.a);
});

test('симулятор Docker: run, порты, имена, тома, сеть, compose', () => {
  const h = dk.newHost();
  assert.match(dk.exec(h, 'docker run hello-world').out, /Hello from Docker/);
  assert.doesNotMatch(dk.exec(h, 'docker ps').out, /hello-world/);
  assert.match(dk.exec(h, 'docker ps -a').out, /hello-world/);
  dk.exec(h, 'docker run -d --name web -p 8080:80 nginx');
  assert.match(dk.exec(h, 'curl localhost:8080').out, /nginx/);
  assert.ok(dk.exec(h, 'docker run -d --name web nginx').err, 'имя занято');
  assert.ok(dk.exec(h, 'docker run -d -p 8080:80 nginx').err, 'порт занят');
  dk.exec(h, 'docker run -d --name bad -p 81:8080 nginx');
  assert.ok(dk.exec(h, 'curl localhost:81').err, 'перепутанный порт');
  assert.ok(dk.exec(h, 'docker rm web').err, 'работающий не удалить');
  assert.ok(!dk.exec(h, 'docker rm -f web').err);
  assert.ok(dk.exec(h, 'docker rmi nginx').err, 'образ занят контейнером bad');
  const pg = dk.exec(h, 'docker run postgres:17'); assert.ok(pg.err); assert.match(pg.out, /POSTGRES_PASSWORD/);
  dk.exec(h, 'docker network create shop');
  dk.exec(h, 'docker run -d --name db --network shop -e POSTGRES_PASSWORD=x postgres:17');
  assert.match(dk.exec(h, 'docker run --rm --network shop busybox ping -c 1 db').out, /64 bytes/);
  assert.match(dk.exec(h, 'docker run --rm busybox ping -c 1 db').out, /bad address/);
  assert.match(dk.exec(h, 'docker build -t shop-api .').out, /naming to docker.io\/library\/shop-api/);
  assert.match(dk.exec(h, 'docker build -t shop-api .').out, /CACHED/);
  assert.match(dk.exec(h, 'docker compose up -d').out, /Started/);
  assert.match(dk.exec(h, 'docker compose ps').out, /app-api-1/);
  dk.exec(h, 'docker compose down');
  assert.match(dk.exec(h, 'docker volume ls').out, /app_pgdata/);
  assert.ok(dk.exec(h, 'rm -rf /').err);
});

test('карточки песочниц корректны', () => {
  for (const c of [...AGENT_CARDS, ...SEC_CARDS]) { assert.ok(c.bad >= 0 && c.bad < c.lines.length, c.title); assert.ok(c.why && c.fix); }
});

test('проверка постановки задачи агенту', () => {
  assert.equal(checkBrief('В src/orders.py добавь экспорт в CSV. Сейчас копируют руками. Без новых библиотек. Готово, когда проходит тест test_export.').score, 5);
  assert.ok(checkBrief('сделай хорошо').score <= 1);
  assert.ok(checkBrief('пароль: Qwerty123 подключись к базе').secret);
});
