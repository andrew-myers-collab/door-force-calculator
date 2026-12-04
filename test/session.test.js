const test = require('node:test');
const assert = require('node:assert');
const S = require('../session.js');

test('bad stored data is ignored', () => {
  for (const raw of ['{not json', '42', '[1]', 'null']) {
    assert.strictEqual(S.load({ getItem: () => raw }), null);
  }
  assert.strictEqual(S.load({ getItem: () => null }), null);
  const mem = {}; 
  const st = { setItem: (k, v) => { mem[k] = v; }, getItem: (k) => mem[k] };
  assert.strictEqual(S.save({ a: 1 }, st), true);
  assert.deepStrictEqual(S.load(st), { a: 1 });
});
test('storage throws', () => {
  const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };
  assert.strictEqual(S.save({ a: 1 }, bad), false);
  assert.strictEqual(S.load(bad), null);
});
