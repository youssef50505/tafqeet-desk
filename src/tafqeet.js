'use strict';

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

const MAX = 999999999999999n; // just under one quadrillion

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

const ACCUSATIVE = ['', 'ألفاً', 'مليوناً', 'ملياراً', 'تريليوناً'];

/** Words for a group of 1..999 attached to a scale (thousand, million, ...). */
function scaled(group, scale) {
  const names = SCALES[scale];
  if (group === 1) return names[0];
  if (group === 2) return names[1];
  const last = group % 100;
  if (last >= 3 && last <= 10) return `${below1000(group)} ${names[2]}`;
  if (last >= 11) return `${below1000(group)} ${ACCUSATIVE[scale]}`;
  return `${below1000(group)} ${names[0]}`; // 100, 200, 101, 102: genitive singular
}

/** Convert a non-negative integer (number, bigint or digit string) to Arabic words. */
function integerToWords(value) {
  const n = BigInt(value);
  if (n < 0n) throw new RangeError('negative numbers are not supported');
  if (n > MAX) throw new RangeError('number is too large');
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

function amountPart(count, names) {
  if (count === 1n) return `${names[0]} واحد`;
  if (count === 2n) return names[1];
  return `${integerToWords(count)} ${unitName(count, names)}`;
}

function poundsPart(count) {
  if (count === 1n) return `${EGP.major[0]} واحد ${EGP.adjective[0]}`;
  if (count === 2n) return `${EGP.major[1]} ${EGP.adjective[1]}`;
  return `${integerToWords(count)} ${unitName(count, EGP.major)} ${unitName(count, EGP.adjective)}`;
}

/**
 * Write an Egyptian pound amount in Arabic, cheque style.
 * Accepts a number or a string such as "1250.75" (string avoids float rounding).
 */
function amountToWords(input) {
  const text = typeof input === 'number' ? input.toFixed(2) : String(input).trim();
  const normalized = text.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(normalized);
  if (!m) throw new TypeError('invalid amount');
  const pounds = BigInt(m[1]);
  const piasters = BigInt((m[2] || '0').padEnd(2, '0'));
  if (pounds === 0n && piasters === 0n) return 'فقط صفر جنيه لا غير';

  const out = [];
  if (pounds > 0n) out.push(poundsPart(pounds));
  if (piasters > 0n) out.push(amountPart(piasters, EGP.minor));
  return `فقط ${out.join(' و')} لا غير`;
}

module.exports = { integerToWords, amountToWords };
