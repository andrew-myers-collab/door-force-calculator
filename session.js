// Save and load the page state in localStorage. Failures never throw.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Session = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const KEY = 'door-force-calculator.v1';

  function save(state, storage) {
    try {
      (storage || localStorage).setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Return the saved object, or null when missing, bad, or storage fails.
  function load(storage) {
    try {
      const raw = (storage || localStorage).getItem(KEY);
      if (raw === null || raw === undefined) return null;
      const o = JSON.parse(raw);
      return o && typeof o === 'object' && !Array.isArray(o) ? o : null;
    } catch (e) {
      return null;
    }
  }

  return { save, load, KEY };
});
