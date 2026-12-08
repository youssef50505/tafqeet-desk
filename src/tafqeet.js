'use strict';

// Tafqeet: write an Egyptian pound amount in Arabic words, cheque style.

const ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة',
  'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر',
  'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const HUNDREDS = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];

// [singular, dual, plural (3-10)]
const SCALES = [
  null,
  ['ألف', 'ألفان', 'آلاف'],
  ['مليون', 'مليونان', 'ملايين'],
  ['مليار', 'ملياران', 'مليارات'],
  ['تريليون', 'تريليونان', 'تريليونات'],
];

const ACCUSATIVE = ['', 'ألفاً', 'مليوناً', 'ملياراً', 'تريليوناً'];

const MAX = 999999999999999n; // just under one quadrillion

// --- errors -----------------------------------------------------------------

/**
 * Every refusal is a TafqeetError: a TypeError or RangeError (so callers can
 * keep catching those) that also carries a machine-readable `code` and a
 * message the interface can show as is.
 */
class TafqeetError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'TafqeetError';
    this.code = code;
    this.tafqeet = true;
  }

  static [Symbol.hasInstance](value) {
    return Boolean(value) && value.tafqeet === true;
  }
}

const MESSAGES = {
  EMPTY: 'اكتب المبلغ أولاً',
  INVALID: 'المبلغ غير صالح. اكتب أرقاماً فقط، مثل 1250.75',
  TOO_MANY_DECIMALS: 'المبلغ يقبل منزلتين عشريتين فقط، فالقرش جزء من مائة جنيه',
  NEGATIVE: 'لا يمكن تفقيط مبلغ سالب',
  TOO_LARGE: 'المبلغ أكبر من الحد الأقصى: 999,999,999,999,999',
};

function fail(Base, code) {
  const error = new Base(MESSAGES[code]);
  error.name = 'TafqeetError';
  error.code = code;
  error.tafqeet = true;
  return error;
}

const invalid = (code) => fail(TypeError, code);
const outOfRange = (code) => fail(RangeError, code);

// --- input ------------------------------------------------------------------

const DIGITS = {
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  '０': '0', '１': '1', '２': '2', '３': '3', '４': '4', '５': '5', '６': '6', '７': '7', '８': '8', '９': '9',
};
const THOUSANDS = /[,٬]/;
const THOUSANDS_ALL = /[,٬]/g;
const DECIMAL = /[.٫]/;
const SPACES = /[\s\u00a0\u2009\u202f]/g;

/**
 * Normalise what a person typed into "digits" or "digits.ff".
 * Accepts Arabic-Indic (٠-٩), Persian (۰-۹) and full-width (０-９) digits,
 * thousands separators (٬ or ,) and the Arabic decimal mark (٫).
 * Refuses anything it cannot read exactly: a comma group that is not three
 * digits is an error, never a silent guess.
 */
function normalizeAmount(input) {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) throw invalid('INVALID');
    if (input < 0) throw outOfRange('NEGATIVE');
    return input.toFixed(2);
  }
  if (typeof input !== 'string') throw invalid('INVALID');

  const raw = input.replace(SPACES, '');
  if (!raw) throw invalid('EMPTY');
  if (/^[-−]/.test(raw)) throw outOfRange('NEGATIVE');

  const text = raw.replace(/[٠-٩۰-۹０-９]/g, (d) => DIGITS[d]);
  const parts = text.split(DECIMAL);
  if (parts.length > 2) throw invalid('INVALID');

  let whole = parts[0];
  const fraction = parts.length === 2 ? parts[1] : '';
  if (THOUSANDS.test(whole)) {
    if (!/^\d{1,3}(?:[,٬]\d{3})+$/.test(whole)) throw invalid('INVALID');
    whole = whole.replace(THOUSANDS_ALL, '');
  }
  if (!/^\d+$/.test(whole)) throw invalid('INVALID');
  if (fraction && !/^\d+$/.test(fraction)) throw invalid('INVALID');
  if (fraction.length > 2) throw invalid('TOO_MANY_DECIMALS');
  return fraction ? `${whole}.${fraction}` : whole;
}

// --- words ------------------------------------------------------------------

/** Words for 1..999 (masculine, no scale). */
function below1000(n) {
  const parts = [];
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (h) parts.push(HUNDREDS[h]);
  if (rest) {
    if (rest < 20) parts.push(ONES[rest]);
    else {
      const o = rest % 10;
      const t = Math.floor(rest / 10);
      parts.push(o ? `${ONES[o]} و${TENS[t]}` : TENS[t]);
    }
  }
  return parts.join(' و');
}

/** Words for a group of 1..999 attached to a scale (thousand, million, ...). */
function scaled(group, scale) {
  const names = SCALES[scale];
  if (group === 1) return names[0];
  if (group === 2) return names[1];
  const last = group % 100;
  if (last >= 3 && last <= 10) return `${below1000(group)} ${names[2]}`;
  if (last >= 11) return `${below1000(group)} ${ACCUSATIVE[scale]}`;
  // 100, 200, 101, 102: genitive singular. The group counts the scale word, so a
  // group of exactly two hundred has to drop its ن here: مائتا ألف, not مائتان ألف.
  return `${inConstructState(below1000(group))} ${names[0]}`;
}

/** Convert a non-negative integer (number, bigint or digit string) to Arabic words. */
function integerToWords(value) {
  if (typeof value === 'number' && !Number.isInteger(value)) throw invalid('INVALID');
  if (typeof value === 'string' && !/^\d+$/.test(value.trim())) throw invalid('INVALID');
  const n = BigInt(typeof value === 'string' ? value.trim() : value);
  if (n < 0n) throw outOfRange('NEGATIVE');
  if (n > MAX) throw outOfRange('TOO_LARGE');
  if (n === 0n) return 'صفر';
  const groups = [];
  let rest = n;
  while (rest > 0n) {
    groups.push(Number(rest % 1000n));
    rest /= 1000n;
  }
  const parts = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (!g) continue;
    parts.push(i === 0 ? below1000(g) : scaled(g, i));
  }
  return parts.join(' و');
}

/** Noun form that agrees with a count: [singular, dual, plural 3-10, accusative 11-99]. */
function unitName(count, [one, two, few, many]) {
  if (count === 1n) return one;
  if (count === 2n) return two;
  const last = count % 100n;
  if (last >= 3n && last <= 10n) return few;
  if (last >= 11n) return many;
  return one; // 100, 200, 1000, 101, 102: genitive singular
}

const EGP = {
  major: ['جنيه', 'جنيهان', 'جنيهات', 'جنيهاً'],
  minor: ['قرش', 'قرشان', 'قروش', 'قرشاً'],
  adjective: ['مصري', 'مصريان', 'مصريات', 'مصرياً'],
};

// A numeral that counts the noun after it changes shape: the dual loses its ن
// (مائتان -> مائتا جنيه, ألفان -> ألفا جنيه) and the accusative scale word loses
// its tanwin (أحد عشر ألفاً -> أحد عشر ألف جنيه).
const DUAL_IN_CONSTRUCT = {
  'مائتان': 'مائتا',
  'ألفان': 'ألفا',
  'مليونان': 'مليونا',
  'ملياران': 'مليارا',
  'تريليونان': 'تريليونا',
};

const ACCUSATIVE_IN_CONSTRUCT = {
  'ألفاً': 'ألف',
  'مليوناً': 'مليون',
  'ملياراً': 'مليار',
  'تريليوناً': 'تريليون',
};

/** Puts the last word of a numeral phrase into the construct state. */
function inConstructState(words) {
  const parts = words.split(' ');
  const last = parts[parts.length - 1];
  const conjunction = last.length > 1 && last.startsWith('و') ? 'و' : '';
  const bare = conjunction ? last.slice(1) : last;
  const mapped = DUAL_IN_CONSTRUCT[bare] ?? ACCUSATIVE_IN_CONSTRUCT[bare];
  if (mapped === undefined) return words;
  parts[parts.length - 1] = conjunction + mapped;
  return parts.join(' ');
}

function amountPart(count, names) {
  if (count === 1n) return `${names[0]} واحد`;
  if (count === 2n) return names[1];
  return `${inConstructState(integerToWords(count))} ${unitName(count, names)}`;
}

function poundsPart(count) {
  if (count === 1n) return `${EGP.major[0]} واحد ${EGP.adjective[0]}`;
  if (count === 2n) return `${EGP.major[1]} ${EGP.adjective[1]}`;
  return `${inConstructState(integerToWords(count))} ${unitName(count, EGP.major)} ${unitName(count, EGP.adjective)}`;
}

/**
 * Write an Egyptian pound amount in Arabic, cheque style.
 * Accepts a number or a string such as "1250.75" (a string avoids float
 * rounding), Arabic-Indic digits and thousands separators.
 */
function amountToWords(input) {
  const normalized = normalizeAmount(input);
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(normalized);
  if (!m) throw invalid('INVALID');
  const pounds = BigInt(m[1]);
  if (pounds > MAX) throw outOfRange('TOO_LARGE');
  const piasters = BigInt((m[2] || '0').padEnd(2, '0'));
  if (pounds === 0n && piasters === 0n) return 'فقط صفر جنيه لا غير';

  const out = [];
  if (pounds > 0n) out.push(poundsPart(pounds));
  if (piasters > 0n) out.push(amountPart(piasters, EGP.minor));
  return `فقط ${out.join(' و')} لا غير`;
}

module.exports = { integerToWords, amountToWords, normalizeAmount, TafqeetError, MESSAGES };
