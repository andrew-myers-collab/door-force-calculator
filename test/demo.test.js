const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
const run = (...a) => spawnSync(process.execPath, ['demo.js', ...a], { cwd: root, encoding: 'utf8' });

test('demo on samples exits 0 and prints 9 rows', () => {
  const r = run();
  assert.strictEqual(r.status, 0);
  assert.strictEqual((r.stdout.match(/^DEMO-D\d\d/gm) || []).length, 9);
  assert.match(r.stdout, /Summary: PASS 2, OVER 3, NOCLOSE 1, CHECK 3/);
  assert.match(r.stdout, /DEMO-D04 {2}OVER {4}135\.4 N \/ 133\.4 N.*max dp 83\.2 Pa/);
  assert.match(r.stdout, /Planning aid only\. A qualified person must measure the door and decide\./);
});
test('missing file exits 2', () => {
  assert.strictEqual(run('nope.csv').status, 2);
});
