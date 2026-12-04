const test = require('node:test');
const assert = require('node:assert');
const U = require('../units.js');

test('constants', () => {
  assert.strictEqual(U.IN, 0.0254);
  assert.strictEqual(U.LBF, 4.4482216152605);
  assert.strictEqual(U.LBF_IN, 0.112984829027617);
  assert.strictEqual(U.INH2O, 249.08891);
});

test('US door converts to SI', () => {
  const d = U.toSI({ id: 'X', width: 36, height: 84, handleOffset: 3, closerMoment: null, closerForce: 10, dp: 0.35, limit: 'ADA2010-INT' }, 'US');
  assert.ok(Math.abs(d.widthM - 0.9144) < 1e-12);
  assert.ok(Math.abs(d.heightM - 2.1336) < 1e-12);
  assert.ok(Math.abs(d.handleOffsetM - 0.0762) < 1e-12);
  assert.ok(Math.abs(d.closerN - 44.482216152605) < 1e-9);
  assert.strictEqual(d.closerNm, null);
  assert.ok(Math.abs(d.dpPa - 87.1811185) < 1e-6);
});

test('round trip within 1e-9', () => {
  for (const kind of ['length', 'force', 'moment', 'pressure']) {
    const v = 12.3456;
    const si = v * { length: U.IN, force: U.LBF, moment: U.LBF_IN, pressure: U.INH2O }[kind];
    assert.ok(Math.abs(U.fromSI(si, kind, 'US') - v) < 1e-9);
    assert.strictEqual(U.fromSI(v, kind, 'SI'), v);
  }
});

test('lbf*in to N*m', () => {
  const d = U.toSI({ id: 'X', width: 1, height: 2, handleOffset: 0.1, closerMoment: 100, closerForce: null, dp: 0, limit: 5 }, 'US');
  assert.ok(Math.abs(d.closerNm - 11.2984829027617) < 1e-9);
});

test('unknown system throws', () => {
  assert.throws(() => U.fromSI(1, 'force', 'XX'));
});
