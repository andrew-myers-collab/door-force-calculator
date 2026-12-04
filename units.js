// Unit constants and conversion. All math elsewhere is in SI.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Units = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const IN = 0.0254; // m per inch
  const LBF = 4.4482216152605; // N per lbf
  const LBF_IN = 0.112984829027617; // N*m per lbf*in
  const INH2O = 249.08891; // Pa per inch of water at 4 C

  // US factor per kind; SI factor is 1.
  const US = { length: IN, force: LBF, moment: LBF_IN, pressure: INH2O };

  function factor(kind, system) {
    if (system === 'SI') return 1;
    if (system === 'US' && US[kind]) return US[kind];
    throw new Error('Unknown system or kind: ' + system + '/' + kind);
  }

  function num(v) {
    return v === null || v === undefined ? null : v;
  }

  // Convert a raw door (user units) to the SI door of the data model.
  function toSI(door, system) {
    const f = (k, v) => (num(v) === null ? null : v * factor(k, system));
    return {
      id: door.id,
      widthM: f('length', door.width),
      heightM: f('length', door.height),
      handleOffsetM: f('length', door.handleOffset),
      closerNm: f('moment', door.closerMoment),
      closerN: f('force', door.closerForce),
      dpPa: door.dp === null || door.dp === undefined ? 0 : door.dp * factor('pressure', system),
      limit: typeof door.limit === 'number' ? door.limit * factor('force', system) : door.limit,
    };
  }

  function fromSI(value, kind, system) {
    return value / factor(kind, system);
  }

  return { IN, LBF, LBF_IN, INH2O, toSI, fromSI };
});
