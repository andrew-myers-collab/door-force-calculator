// Check one door: forces, margin, findings, status.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./units.js'), require('./force.js'), require('./limits.js'));
  } else root.Check = factory(root.Units, root.Force, root.Limits);
})(typeof self !== 'undefined' ? self : this, function (Units, Force, Limits) {
  const NOTICE = 'Planning aid only. A qualified person must measure the door and decide.';
  const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
  const has = (v) => v !== null && v !== undefined;
  const f = (id, severity, message) => ({ id, severity, message });

  function inputFindings(door, lim) {
    const out = [];
    const W = door.widthM, H = door.heightM, d = door.handleOffsetM;
    if (door.parseError) out.push(f('INP002', 'error', door.parseError));
    if (!isNum(W) || !isNum(H) || W <= 0 || H <= 0) out.push(f('INP002', 'error', 'width and height must be numbers above 0'));
    if (!isNum(d) || d <= 0 || (isNum(W) && d >= W / 2)) out.push(f('INP001', 'error', 'handle offset must be between 0 and half the width'));
    if (!isNum(door.dpPa)) out.push(f('INP002', 'error', 'pressure difference must be a number'));
    const m = door.closerNm, n = door.closerN;
    const both = has(m) && has(n), none = !has(m) && !has(n);
    if (both || none || (has(m) && !(m >= 0)) || (has(n) && !(n >= 0))) {
      out.push(f('INP003', 'error', 'give exactly one closer value (moment or force), not negative'));
    }
    if (!lim) out.push(f('INP004', 'error', 'unknown or missing limit: ' + door.limit));
    return out;
  }

  function checkDoor(door) {
    const lim = Limits.resolveLimit(door.limit);
    const findings = inputFindings(door, lim);
    const result = { id: door.id, limitId: lim ? lim.id : null, closerN: null, pressureN: null, totalN: null,
      limitN: lim ? lim.limitN : null, marginN: null, ratio: null, maxDpPa: null, status: 'CHECK', findings };
    if (findings.length) return result;

    const W = door.widthM, H = door.heightM;
    if (W < 0.6 || W > 1.5 || H < 1.8 || H > 3.0) {
      findings.push(f('INP005', 'warning', 'unusual size (width 0.6 to 1.5 m, height 1.8 to 3.0 m); still calculated'));
    }
    const L = lim.limitN;
    const Fc = Force.closerForce(door);
    const F = Fc + Force.pressureForce(door);
    Object.assign(result, { closerN: Fc, pressureN: F - Fc, totalN: F, marginN: L - F, ratio: F / L,
      maxDpPa: Force.maxPressure(door, L) });

    if (F > L) findings.push(f('DFC001', 'error', 'force at handle is above the limit'));
    if (F >= 0.9 * L && F <= L) findings.push(f('DFC002', 'warning', 'within 10 percent of the limit; measure the real door'));
    if (F <= 0) findings.push(f('DFC003', 'warning', 'pressure assists more than the closer; the door may not close and latch'));
    if (L <= Fc) findings.push(f('DFC004', 'warning', 'the closer alone reaches the limit; no pressure margin'));
    if (door.dpPa < 0) findings.push(f('DFC005', 'info', 'pressure assists opening'));
    if (lim.id === 'CODE-FULL-OPEN') findings.push(f('DFC006', 'info', 'the formula gives the force at the start of opening, not at full open'));
    result.status = F > L ? 'OVER' : F <= 0 ? 'NOCLOSE' : 'PASS';
    return result;
  }

  const r1 = (x) => { const s = x.toFixed(1); return s === '-0.0' ? '0.0' : s; };

  // Plain sentence for one door (US-style lbf shown next to N).
  function describe(r) {
    if (r.status === 'CHECK') return 'Input error: ' + r.findings.filter((x) => x.severity === 'error').map((x) => x.id + ' ' + x.message).join('; ') + '.';
    const side = r.marginN >= 0 ? 'Below' : 'Above';
    return 'Force at handle ' + r1(r.totalN) + ' N (' + r1(r.totalN / Units.LBF) + ' lbf). Limit ' + r1(r.limitN) +
      ' N (' + r.limitId + '). ' + side + ' the limit by ' + r1(Math.abs(r.marginN)) + ' N.';
  }

  return { checkDoor, describe, NOTICE, r1 };
});
