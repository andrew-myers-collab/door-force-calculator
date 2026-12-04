const test = require('node:test');
const assert = require('node:assert');
const { checkDoor, describe } = require('../check.js');
const { door } = require('./helpers.js');

const ids = (r) => r.findings.map((f) => f.id);

test('DFC001 over the limit', () => {
  const r = checkDoor(door({ closerNm: 22 }));
  assert.strictEqual(r.status, 'OVER');
  assert.ok(ids(r).includes('DFC001'));
  assert.match(describe(r), /Above the limit by 4\.0 N/);
});
test('DFC002 at exactly 0.9 x limit', () => {
  const r = checkDoor(door({ closerN: 0.9 * 100, limit: 100 }));
  assert.ok(ids(r).includes('DFC002'));
  assert.strictEqual(r.status, 'PASS');
});
test('DFC002 not at 0.899', () => {
  assert.ok(!ids(checkDoor(door({ closerN: 89.9, limit: 100 }))).includes('DFC002'));
});
test('DFC003 pressure assists more than closer', () => {
  const r = checkDoor(door({ closerNm: 10, dpPa: -20, limit: 'CODE-SET-MOTION' }));
  assert.strictEqual(r.status, 'NOCLOSE');
  assert.ok(r.totalN < 0);
  assert.ok(ids(r).includes('DFC003'));
});
test('DFC004 closer alone reaches limit', () => {
  const r = checkDoor(door({ closerNm: 22 }));
  assert.ok(ids(r).includes('DFC004'));
  assert.strictEqual(r.maxDpPa, 0);
});
test('DFC005 negative dp', () => {
  assert.ok(ids(checkDoor(door({ closerNm: 30, dpPa: -5, limit: 'CODE-SET-MOTION' }))).includes('DFC005'));
});
test('DFC006 full-open preset', () => {
  assert.ok(ids(checkDoor(door({ closerNm: 10, limit: 'CODE-FULL-OPEN' }))).includes('DFC006'));
});
test('INP001 handle offset', () => {
  const r = checkDoor(door({ closerNm: 15, handleOffsetM: 0.6 }));
  assert.strictEqual(r.status, 'CHECK');
  assert.ok(ids(r).includes('INP001'));
  assert.strictEqual(r.totalN, null);
});
test('INP003 closer values', () => {
  assert.ok(ids(checkDoor(door({ closerNm: 15, closerN: 45 }))).includes('INP003'));
  assert.ok(ids(checkDoor(door({}))).includes('INP003'));
  assert.ok(ids(checkDoor(door({ closerN: -1 }))).includes('INP003'));
});
test('INP004 unknown limit', () => {
  const r = checkDoor(door({ closerNm: 15, limit: 'ADA2099' }));
  assert.strictEqual(r.status, 'CHECK');
  assert.ok(ids(r).includes('INP004'));
});
