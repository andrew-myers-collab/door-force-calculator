// CSV in (door schedule) and out (results).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./units.js'));
  else root.Csv = factory(root.Units);
})(typeof self !== 'undefined' ? self : this, function (Units) {
  const COLUMNS = ['id', 'units', 'width', 'height', 'handle_offset', 'closer_moment', 'closer_force', 'dp', 'limit'];

  // Split text into rows of cells. Handles quotes, CRLF and blank lines.
  function splitRows(text) {
    const rows = [];
    let row = [], cell = '', q = false;
    const t = String(text).replace(/^\uFEFF/, '');
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) {
        if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && t[i + 1] === '\n') i++;
        row.push(cell); cell = '';
        if (row.some((x) => x.trim() !== '')) rows.push(row);
        row = [];
      } else cell += c;
    }
    row.push(cell);
    if (row.some((x) => x.trim() !== '')) rows.push(row);
    return rows;
  }

  const numOrNull = (s) => (s.trim() === '' ? null : Number(s.trim()));

  // Parse text into SI doors. Throws when the header is missing or incomplete.
  function parseCsv(text) {
    const rows = splitRows(text);
    if (!rows.length) throw new Error('CSV is empty');
    const head = rows[0].map((h) => h.trim().toLowerCase());
    const missing = COLUMNS.filter((c) => !head.includes(c));
    if (missing.length) throw new Error('CSV header missing columns: ' + missing.join(', '));
    const at = (r, name) => (r[head.indexOf(name)] || '');
    return rows.slice(1).map((r) => {
      const sys = at(r, 'units').trim().toUpperCase();
      const limRaw = at(r, 'limit').trim();
      const raw = {
        id: at(r, 'id').trim(),
        width: numOrNull(at(r, 'width')),
        height: numOrNull(at(r, 'height')),
        handleOffset: numOrNull(at(r, 'handle_offset')),
        closerMoment: numOrNull(at(r, 'closer_moment')),
        closerForce: numOrNull(at(r, 'closer_force')),
        dp: numOrNull(at(r, 'dp')),
        limit: limRaw !== '' && Number.isFinite(Number(limRaw)) ? Number(limRaw) : limRaw,
      };
      if (sys !== 'SI' && sys !== 'US') {
        return { id: raw.id, widthM: NaN, heightM: NaN, handleOffsetM: NaN, closerNm: null, closerN: null, dpPa: 0,
          limit: raw.limit, parseError: 'units must be SI or US' };
      }
      return Units.toSI(raw, sys);
    });
  }

  const OUT = ['id', 'status', 'closer_n', 'pressure_n', 'total_n', 'limit_n', 'margin_n', 'ratio', 'max_dp_pa', 'findings'];
  const cell = (v) => (v === null || v === undefined ? '' : String(v));
  const quote = (s) => (/[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);

  // Results to CSV with full number precision.
  function resultsToCsv(results) {
    const lines = [OUT.join(',')];
    for (const r of results) {
      lines.push([r.id, r.status, r.closerN, r.pressureN, r.totalN, r.limitN, r.marginN, r.ratio, r.maxDpPa,
        r.findings.map((x) => x.id).join(' ')].map((v) => quote(cell(v))).join(','));
    }
    return lines.join('\n') + '\n';
  }

  return { parseCsv, resultsToCsv, COLUMNS };
});
