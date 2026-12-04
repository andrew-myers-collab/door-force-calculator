const test = require('node:test');
const assert = require('node:assert');
const { LIMITS, resolveLimit } = require('../limits.js');

test('preset values in N', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 5e-4);
  near(resolveLimit('ADA2010-INT').limitN, 22.241);
  near(resolveLimit('CODE-SET-MOTION').limitN, 133.447);
  near(resolveLimit('CODE-FULL-OPEN').limitN, 66.723);
  near(resolveLimit('NFPA101-EXISTING').limitN, 222.411);
  for (const k of Object.keys(LIMITS)) assert.ok(LIMITS[k].source.length > 20);
});
test('numeric custom limit', () => {
  assert.strictEqual(resolveLimit(40).limitN, 40);
  assert.strictEqual(resolveLimit(-1), null);
});
test('US custom limit in lbf', () => {
  assert.ok(Math.abs(resolveLimit(10, 'US').limitN - 44.482216152605) < 1e-9);
});
