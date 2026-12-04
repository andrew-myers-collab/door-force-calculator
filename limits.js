// Opening-force limit presets. Values come from lbf with the unit constant.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./units.js'));
  else root.Limits = factory(root.Units);
})(typeof self !== 'undefined' ? self : this, function (Units) {
  const edition = 'Check the edition your jurisdiction adopts.';
  const LIMITS = {
    'ADA2010-INT': {
      lbf: 5,
      n: 5 * Units.LBF,
      label: 'Interior hinged doors',
      source: '2010 ADA Standards for Accessible Design, 404.2.9 Door and Gate Opening Force: 5 lbf (22.2 N) for interior hinged doors. Fire doors and exterior hinged doors are excluded. Latch release force is excluded.',
    },
    'CODE-SET-MOTION': {
      lbf: 30,
      n: 30 * Units.LBF,
      label: 'Set an "other" swinging door in motion',
      source: 'International Building Code 2024, 1010.1.3, and NFPA 101 Life Safety Code 2024: 30 lbf to set an other swinging door in motion (fire-rated and exterior doors). Values confirmed from 2021-edition summaries only. ' + edition,
    },
    'CODE-FULL-OPEN': {
      lbf: 15,
      n: 15 * Units.LBF,
      label: 'Move an "other" swinging door to full open',
      source: 'International Building Code 2024, 1010.1.3, and NFPA 101 Life Safety Code 2024: 15 lbf to move the door to full open. Values confirmed from 2021-edition summaries only. The formula gives the force at the start of opening. ' + edition,
    },
    'NFPA101-EXISTING': {
      lbf: 50,
      n: 50 * Units.LBF,
      label: 'Existing doors in existing buildings',
      source: 'NFPA 101 Life Safety Code 2024: 50 lbf for existing doors. Value confirmed from 2021-edition summaries only. ' + edition,
    },
  };

  // Return {id, limitN, source} or null. A number is a custom limit (N, or lbf when system is 'US').
  function resolveLimit(idOrNumber, system) {
    if (typeof idOrNumber === 'number') {
      if (!Number.isFinite(idOrNumber) || idOrNumber <= 0) return null;
      const n = system === 'US' ? idOrNumber * Units.LBF : idOrNumber;
      return { id: 'CUSTOM', limitN: n, source: 'Custom limit entered by the user.' };
    }
    const key = String(idOrNumber === null || idOrNumber === undefined ? '' : idOrNumber).trim().toUpperCase();
    const p = LIMITS[key];
    return p ? { id: key, limitN: p.n, source: p.source } : null;
  }

  return { LIMITS, resolveLimit };
});
