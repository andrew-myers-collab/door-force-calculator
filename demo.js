// Batch report: node demo.js [FILE.csv]
const fs = require('fs');
const Csv = require('./csv.js');
const Check = require('./check.js');

function row(r) {
  const id = r.id.padEnd(10);
  const st = r.status.padEnd(8);
  if (r.status === 'CHECK') {
    const e = r.findings.filter((x) => x.severity === 'error').map((x) => x.id + ' ' + x.message);
    return id + st + ' ' + e.join('; ');
  }
  const base = id + st + Check.r1(r.totalN).padStart(5) + ' N / ' + Check.r1(r.limitN).padStart(5) + ' N  ' + r.limitId.padEnd(15) + '  ';
  const ids = r.findings.map((x) => x.id);
  if (r.status === 'NOCLOSE') return base + ids.join(' ');
  let s = base + 'margin ' + Check.r1(r.marginN).padStart(5) + ' N';
  if (r.status === 'OVER') s += '  max dp ' + Check.r1(r.maxDpPa) + ' Pa';
  const rest = ids.filter((x) => x !== 'DFC001');
  return rest.length ? s + '  ' + rest.join(' ') : s;
}

function main(argv) {
  const file = argv[2] || 'samples/doors.csv';
  let results;
  try {
    results = Csv.parseCsv(fs.readFileSync(file, 'utf8')).map(Check.checkDoor);
    if (!results.length) throw new Error('no data rows');
  } catch (e) {
    console.error('demo: cannot use ' + file + ': ' + e.message);
    return 2;
  }
  console.log('door-force-calculator: ' + results.length + ' doors from ' + file);
  results.forEach((r) => console.log(row(r)));
  const n = (s) => results.filter((r) => r.status === s).length;
  console.log('Summary: PASS ' + n('PASS') + ', OVER ' + n('OVER') + ', NOCLOSE ' + n('NOCLOSE') + ', CHECK ' + n('CHECK'));
  console.log(Check.NOTICE);
  return 0;
}

process.exitCode = main(process.argv);
