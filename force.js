// Static door force at the handle. SI form of the published door opening force equation.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Force = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // Moment arm of the handle: a = W - d.
  const arm = (d) => d.widthM - d.handleOffsetM;

  function closerForce(d) {
    return d.closerNm !== null && d.closerNm !== undefined ? d.closerNm / arm(d) : d.closerN;
  }

  // Uniform pressure on the leaf, resultant at W/2: Fp = W*A*dp / (2*(W-d)).
  function pressureForce(d) {
    const area = d.widthM * d.heightM;
    return (d.widthM * area * (d.dpPa || 0)) / (2 * arm(d));
  }

  const totalForce = (d) => closerForce(d) + pressureForce(d);

  // Largest dp (Pa) before the total reaches limitN. Zero when the closer alone reaches it.
  function maxPressure(d, limitN) {
    const fc = closerForce(d);
    if (limitN <= fc) return 0;
    const area = d.widthM * d.heightM;
    return ((limitN - fc) * 2 * arm(d)) / (d.widthM * area);
  }

  return { closerForce, pressureForce, totalForce, maxPressure };
});
