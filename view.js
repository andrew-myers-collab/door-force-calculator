// Page glue: reads the form, calls the pure modules, writes the DOM.
(function () {
  const $ = (id) => document.getElementById(id);
  const { Units, Force, Limits, Check, Csv, Session } = window;
  const NOTICE = Check.NOTICE;
  let lastResults = [];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  const val = (id) => { const s = $(id).value.trim(); return s === '' ? null : Number(s); };

  function readDoor() {
    const sys = $('units').value;
    const limSel = $('limit').value;
    const useMoment = $('closerKind').value === 'moment';
    const raw = {
      id: $('id').value.trim() || 'DOOR',
      width: val('width'), height: val('height'), handleOffset: val('offset'),
      closerMoment: useMoment ? val('closer') : null,
      closerForce: useMoment ? null : val('closer'),
      dp: val('dp'),
      limit: limSel === 'CUSTOM' ? (val('customLimit') === null ? '' : val('customLimit')) : limSel,
    };
    return Units.toSI(raw, sys);
  }

  function labels() {
    const us = $('units').value === 'US';
    $('lblWidth').textContent = 'Door width (' + (us ? 'in' : 'm') + ')';
    $('lblHeight').textContent = 'Door height (' + (us ? 'in' : 'm') + ')';
    $('lblOffset').textContent = 'Handle to latch edge, d (' + (us ? 'in' : 'm') + ')';
    $('lblDp').textContent = 'Pressure difference against opening (' + (us ? 'in of water' : 'Pa') + ')';
    $('lblCustom').textContent = 'Custom limit (' + (us ? 'lbf' : 'N') + ')';
    const m = $('closerKind').value === 'moment';
    $('lblCloser').textContent = m ? 'Closer moment at hinge (' + (us ? 'lbf in' : 'N m') + ')' : 'Closer force at handle (' + (us ? 'lbf' : 'N') + ')';
    $('customWrap').hidden = $('limit').value !== 'CUSTOM';
  }

  function showOne() {
    labels();
    const door = readDoor();
    const r = Check.checkDoor(door);
    let h = '<p class="big">' + esc(Check.describe(r)) + '</p>';
    h += '<p>Status: <strong>' + r.status + '</strong></p>';
    if (r.status !== 'CHECK') {
      const sys = $('units').value;
      const dpu = Units.fromSI(r.maxDpPa, 'pressure', sys);
      h += '<p>Largest pressure difference before the limit: ' + Check.r1(r.maxDpPa) + ' Pa' +
        (sys === 'US' ? ' (' + dpu.toFixed(2) + ' in of water)' : '') + '.</p>';
    }
    if (r.findings.length) {
      h += '<ul>' + r.findings.map((f) => '<li><strong>' + f.id + '</strong> ' + esc(f.severity) + ': ' + esc(f.message) + '</li>').join('') + '</ul>';
    }
    $('single').innerHTML = h + '<p class="note">' + NOTICE + '</p>';
    Session.save(state());
  }

  function showBatch() {
    const text = $('csv').value;
    if (!text.trim()) { $('batch').innerHTML = ''; lastResults = []; return; }
    try {
      lastResults = Csv.parseCsv(text).map(Check.checkDoor);
    } catch (e) {
      lastResults = [];
      $('batch').innerHTML = '<p class="err">' + esc(e.message) + '</p>';
      return;
    }
    const rows = lastResults.map((r) => {
      const ok = r.status !== 'CHECK';
      return '<tr class="' + r.status + '"><td>' + esc(r.id) + '</td><td>' + r.status + '</td><td>' +
        (ok ? Check.r1(r.totalN) : '') + '</td><td>' + (ok ? Check.r1(r.limitN) : '') + '</td><td>' +
        (ok ? Check.r1(r.marginN) : '') + '</td><td>' + esc(r.findings.map((f) => f.id).join(' ')) + '</td></tr>';
    }).join('');
    $('batch').innerHTML = '<div class="scroll"><table><thead><tr><th>Door</th><th>Status</th><th>Force N</th><th>Limit N</th><th>Margin N</th><th>Findings</th></tr></thead><tbody>' +
      rows + '</tbody></table></div><p class="note">' + NOTICE + '</p>';
    Session.save(state());
  }

  const FIELDS = ['id', 'units', 'width', 'height', 'offset', 'closerKind', 'closer', 'dp', 'limit', 'customLimit', 'csv'];
  const state = () => Object.fromEntries(FIELDS.map((k) => [k, $(k).value]));

  function init() {
    const sel = $('limit');
    const ids = Object.keys(Limits.LIMITS);
    sel.innerHTML = ids.map((k) => '<option value="' + k + '">' + k + ' (' + Limits.LIMITS[k].lbf + ' lbf)</option>').join('') +
      '<option value="CUSTOM">Custom limit</option>';
    $('sources').innerHTML = ids.map((k) => {
      const p = Limits.LIMITS[k];
      return '<li><strong>' + k + '</strong>: ' + Check.r1(p.n) + ' N (' + p.lbf + ' lbf). ' + esc(p.label) + '. ' + esc(p.source) + '</li>';
    }).join('');
    const saved = Session.load();
    if (saved) FIELDS.forEach((k) => { if (typeof saved[k] === 'string') $(k).value = saved[k]; });
    FIELDS.filter((k) => k !== 'csv').forEach((k) => $(k).addEventListener('input', showOne));
    $('csv').addEventListener('input', showBatch);
    $('sample').addEventListener('click', () => { $('csv').value = $('sampleText').textContent.trim() + '\n'; showBatch(); });
    $('download').addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([Csv.resultsToCsv(lastResults)], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'door-results.csv'; a.click();
      URL.revokeObjectURL(url);
    });
    $('print').addEventListener('click', () => window.print());
    showOne();
    showBatch();
  }
  init();
})();
