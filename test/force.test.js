const test = require('node:test');
const assert = require('node:assert');
const F = require('../force.js');
const U = require('../units.js');
const L = require('../limits.js');
const { door } = require('./helpers.js');

const D01 = door({ closerNm: 15 });
const D04 = door({ closerN: 45, dpPa: 85 });
const near = (a, b, t) => assert.ok(Math.abs(a - b) < t, a + ' vs ' + b);

test('D01 closer force', () => near(F.closerForce(D01), 17.9, 5e-4));
test('D04 total to 3 decimals', () => near(F.totalForce(D04), 135.413, 5e-4));

test('D05 in lbf', () => {
  const d = U.toSI({ id: 'D05', width: 36, height: 84, handleOffset: 3, closerMoment: null, closerForce: 10, dp: 0.35, limit: 'CODE-SET-MOTION' }, 'US');
  near(F.totalForce(d) / U.LBF, 30.857, 5e-4);
  near(F.totalForce(d), 137.257, 5e-4);
});

test('K = 5.2 US form agrees within 0.1 percent', () => {
  const d = door({ closerN: 0, dpPa: 85 });
  const ft = 0.3048;
  const W = d.widthM / ft, H = d.heightM / ft, dd = d.handleOffsetM / ft;
  const dpIn = d.dpPa / U.INH2O;
  const lbf = 5.2 * W * (W * H) * dpIn / (2 * (W - dd));
  const si = F.pressureForce(d) / U.LBF;
  assert.ok(Math.abs(lbf - si) / si < 0.001);
});

test('Fp zero at dp 0', () => assert.strictEqual(F.pressureForce(D01), 0));
test('Fp sign with negative dp', () => {
  const d = door({ closerNm: 10, dpPa: -20 });
  near(F.pressureForce(d), -21.274, 5e-4);
  near(F.totalForce(d), -9.341, 5e-4);
});
test('maxDp D04', () => near(F.maxPressure(D04, L.resolveLimit('CODE-SET-MOTION').limitN), 83.151, 5e-4));
test('maxDp is 0 when Fc >= limit', () => {
  assert.strictEqual(F.maxPressure(door({ closerNm: 22 }), 22.241), 0);
});
test('force rises when d rises', () => {
  const a = F.closerForce(door({ closerNm: 15, handleOffsetM: 0.05 }));
  const b = F.closerForce(door({ closerNm: 15, handleOffsetM: 0.15 }));
  assert.ok(b > a);
});
