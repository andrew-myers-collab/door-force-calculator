const test = require('node:test');
const assert = require('node:assert');
const Csv = require('../csv.js');
const Check = require('../check.js');

const H = 'id,units,width,height,handle_offset,closer_moment,closer_force,dp,limit';

test('header required', () => {
  assert.throws(() => Csv.parseCsv('DEMO-D01,SI,0.914,2.134,0.076,15,,0,ADA2010-INT\n'));
  assert.throws(() => Csv.parseCsv('id,units\nA,SI\n'));
});
test('empty cells become null', () => {
  const [d] = Csv.parseCsv(H + '\nA,SI,0.914,2.134,0.076,15,,,ADA2010-INT\n');
  assert.strictEqual(d.closerN, null);
  assert.strictEqual(d.closerNm, 15);
  assert.strictEqual(d.dpPa, 0);
});
test('CRLF input', () => {
  const docs = Csv.parseCsv(H + '\r\nA,SI,0.914,2.134,0.076,15,,0,ADA2010-INT\r\nB,US,36,84,3,,10,0,30\r\n');
  assert.strictEqual(docs.length, 2);
  assert.ok(Math.abs(docs[1].limit - 133.446648) < 1e-5);
});
test('results CSV header and number round trip', () => {
  const [d] = Csv.parseCsv(H + '\nA,SI,0.914,2.134,0.076,15,,0,ADA2010-INT\n');
  const r = Check.checkDoor(d);
  const lines = Csv.resultsToCsv([r]).trim().split('\n');
  assert.strictEqual(lines[0], 'id,status,closer_n,pressure_n,total_n,limit_n,margin_n,ratio,max_dp_pa,findings');
  const cells = lines[1].split(',');
  assert.strictEqual(Number(cells[4]), r.totalN);
  assert.strictEqual(Number(cells[7]), r.ratio);
});
