'use strict';
// Figures shown next to the words. Kept in its own file so the browser and the
// tests use exactly the same code, and so a long amount is grouped from its
// digits instead of being rounded through a float.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TafqeetFormat = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DIGITS = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
    '０': '0', '１': '1', '２': '2', '３': '3', '４': '4', '５': '5', '６': '6', '７': '7', '８': '8', '９': '9',
  };
  const PATTERN = /^(\d{1,3}(?:[,٬]\d{3})+|\d+)(?:[.٫](\d{1,2}))?$/;

  function formatFigures(input) {
    const text = String(input == null ? '' : input)
      .replace(/[\s\u00a0\u2009\u202f]/g, '')
      .replace(/[٠-٩۰-۹０-９]/g, (d) => DIGITS[d]);
    const m = PATTERN.exec(text);
    if (!m) return '';
    const whole = m[1].replace(/[,٬]/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const fraction = (m[2] || '').padEnd(2, '0');
    return `${whole}.${fraction} EGP`;
  }

  return { formatFigures };
});
