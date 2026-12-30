import test from 'node:test';
import assert from 'node:assert/strict';
import { make, exec, prompt, resolve, MISSIONS, missionsDone } from '../public/js/sim/linuxsim.js';
import { LINUX_COURSE } from '../public/js/data/linux.js';
import { ALL_ART_IDS } from '../public/js/art/index.js';
import { QUESTS } from '../public/js/data/quests.js';
import { SOON } from '../public/js/data/courses.js';

const run = (s, ...cmds) => cmds.map(c => exec(s, c));

test('пути: относительные, .., ~ и корень', () => {
  const s = make();
  assert.equal(resolve(s, 'games/../docs'), '/home/bit/docs');
  assert.equal(resolve(s, '~'), '/home/bit');
  assert.equal(resolve(s, '/etc/../tmp'), '/tmp');
  run(s, 'cd games');
  assert.equal(prompt(s), 'bit@lingvabit:~/games$ ');
  assert.equal(exec(s, 'pwd').out, '/home/bit/games');
});

test('файлы: создать, записать, дописать, скопировать, удалить', () => {
  const s = make();
  run(s, 'mkdir -p a/b', 'echo раз > a/b/f.txt', 'echo два >> a/b/f.txt', 'cp a/b/f.txt g.txt', 'mv g.txt h.txt');
  assert.equal(exec(s, 'cat h.txt').out, 'раз\nдва');
  assert.ok(exec(s, 'rm a').err, 'папку без -r не удалить');
  run(s, 'rm -r a');
  assert.ok(exec(s, 'ls a').err);
  assert.ok(exec(s, 'rm -rf /').err, 'всю систему удалить нельзя');
});

test('конвейер и grep', () => {
  const s = make();
  assert.equal(exec(s, 'grep -c молоко docs/shopping.txt').out, '2');
  assert.equal(exec(s, 'cat docs/shopping.txt | grep сыр').out, 'сыр');
  assert.equal(exec(s, 'ls | wc -l').out, '4');
});

test('права: скрипт без x не запускается, root-файлы закрыты без sudo', () => {
  const s = make();
  assert.match(exec(s, './hello.sh').out, /Permission denied/);
  run(s, 'chmod +x hello.sh');
  assert.match(exec(s, './hello.sh').out, /Привет из скрипта/);
  run(s, 'chmod 644 hello.sh');
  assert.match(exec(s, 'ls -l hello.sh').out, /^-rw-r--r--/);
  assert.ok(exec(s, 'cat /root/secret.txt').err);
  assert.ok(!exec(s, 'sudo cat /root/secret.txt').err);
  assert.ok(exec(s, 'echo x > /etc/hostname').err);
  assert.ok(exec(s, 'apt install cowsay').err);
});

test('все миссии проходятся, а в начале ни одна не выполнена', () => {
  const s = make();
  assert.equal(missionsDone(s), 0);
  run(s, 'pwd', 'ls', 'cd games', 'cat secret.txt', 'ls -a ~/docs', 'mkdir ~/project', 'echo Привет > note.txt', 'grep молоко ~/docs/shopping.txt',
    'chmod +x ~/hello.sh', '~/hello.sh', 'kill 1337', 'sudo apt install cowsay', 'cowsay Привет');
  assert.equal(missionsDone(s), MISSIONS.length);
});

test('тропа Linux: рисунки, квесты, убрана из «скоро»', () => {
  assert.ok(!SOON.some(c => c.id === 'linux'));
  for (const u of LINUX_COURSE.units) {
    assert.ok(QUESTS[u.id]?.boss, u.id);
    for (const id of u.gallery) assert.ok(ALL_ART_IDS.includes(id), id);
    for (const i of u.items) assert.ok(ALL_ART_IDS.includes(i.pic), `${u.id}: ${i.q}`);
  }
});
