'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { integerToWords, amountToWords, normalizeAmount, TafqeetError } = require('../src/tafqeet');
const { formatFigures } = require('../renderer/format');

test('small numbers', () => {
  assert.equal(integerToWords(0), 'صفر');
  assert.equal(integerToWords(7), 'سبعة');
  assert.equal(integerToWords(12), 'اثنا عشر');
  assert.equal(integerToWords(21), 'واحد وعشرون');
  assert.equal(integerToWords(99), 'تسعة وتسعون');
});

test('hundreds', () => {
  assert.equal(integerToWords(100), 'مائة');
  assert.equal(integerToWords(200), 'مائتان');
  assert.equal(integerToWords(345), 'ثلاثمائة وخمسة وأربعون');
  assert.equal(integerToWords(101), 'مائة وواحد');
});

test('thousands agreement', () => {
  assert.equal(integerToWords(1000), 'ألف');
  assert.equal(integerToWords(2000), 'ألفان');
  assert.equal(integerToWords(3000), 'ثلاثة آلاف');
  assert.equal(integerToWords(10000), 'عشرة آلاف');
  assert.equal(integerToWords(11000), 'أحد عشر ألفاً');
  assert.equal(integerToWords(100000), 'مائة ألف');
});

test('millions and billions', () => {
  assert.equal(integerToWords(1000000), 'مليون');
  assert.equal(integerToWords(2000000), 'مليونان');
  assert.equal(integerToWords(5000000), 'خمسة ملايين');
  assert.equal(integerToWords(1000000000), 'مليار');
  assert.equal(integerToWords(1002003), 'مليون وألفان وثلاثة');
});

test('noun agreement after round numbers', () => {
  assert.equal(integerToWords(21000), 'واحد وعشرون ألفاً');
  assert.equal(integerToWords(103000), 'مائة وثلاثة آلاف');
  assert.equal(integerToWords(12000000), 'اثنا عشر مليوناً');
  assert.equal(amountToWords('100'), 'فقط مائة جنيه مصري لا غير');
  assert.equal(amountToWords('3000000'), 'فقط ثلاثة ملايين جنيه مصري لا غير');
  assert.equal(amountToWords('1500'), 'فقط ألف وخمسمائة جنيه مصري لا غير');
  assert.equal(amountToWords('101'), 'فقط مائة وواحد جنيه مصري لا غير');
  assert.equal(amountToWords('0.99'), 'فقط تسعة وتسعون قرشاً لا غير');
  assert.equal(amountToWords('100.00'), 'فقط مائة جنيه مصري لا غير');
});

test('limits', () => {
  assert.throws(() => integerToWords(-1), RangeError);
  assert.throws(() => integerToWords(10n ** 15n), RangeError);
});

test('amounts in EGP', () => {
  assert.equal(amountToWords('1'), 'فقط جنيه واحد مصري لا غير');
  assert.equal(amountToWords('2'), 'فقط جنيهان مصريان لا غير');
  assert.equal(amountToWords('5'), 'فقط خمسة جنيهات مصريات لا غير');
  assert.equal(amountToWords('15'), 'فقط خمسة عشر جنيهاً مصرياً لا غير');
  assert.equal(amountToWords('0.50'), 'فقط خمسون قرشاً لا غير');
  assert.equal(amountToWords('1250.75'), 'فقط ألف ومائتان وخمسون جنيهاً مصرياً وخمسة وسبعون قرشاً لا غير');
  assert.equal(amountToWords(0), 'فقط صفر جنيه لا غير');
});

test('arabic-indic digits and bad input', () => {
  assert.equal(amountToWords('٣'), 'فقط ثلاثة جنيهات مصريات لا غير');
  assert.throws(() => amountToWords('abc'), TypeError);
});

test('dual scales drop the nun before the counted noun', () => {
  assert.equal(amountToWords('2000'), 'فقط ألفا جنيه مصري لا غير');
  assert.equal(amountToWords('2000000'), 'فقط مليونا جنيه مصري لا غير');
  assert.equal(amountToWords('2000000000'), 'فقط مليارا جنيه مصري لا غير');
  assert.equal(integerToWords(2000), 'ألفان');
});

test('thousands separators and decimal marks are accepted', () => {
  assert.equal(amountToWords('3,000,000'), amountToWords('3000000'));
  assert.equal(amountToWords('1,250.75'), amountToWords('1250.75'));
  assert.equal(amountToWords('١٬٢٥٠٫٧٥'), amountToWords('1250.75'));
  assert.equal(amountToWords('١٢٥٠.٧٥'), amountToWords('1250.75'));
  assert.equal(amountToWords(' 1250.75 '), amountToWords('1250.75'));
  assert.equal(amountToWords('１２５０'), amountToWords('1250'));
});

test('normalizeAmount returns plain digits', () => {
  assert.equal(normalizeAmount('١٬٢٥٠٫٧٥'), '1250.75');
  assert.equal(normalizeAmount('3,000,000'), '3000000');
  assert.equal(normalizeAmount(' 007 '), '007');
});

test('bad input carries a code and an arabic message', () => {
  const arabic = /[\u0600-\u06ff]/;
  const cases = [
    ['', 'EMPTY', TypeError],
    ['abc', 'INVALID', TypeError],
    ['1.234', 'TOO_MANY_DECIMALS', TypeError],
    ['1e5', 'INVALID', TypeError],
    ['-5', 'NEGATIVE', RangeError],
    ['١٠٠٠٠٠٠٠٠٠٠٠٠٠٠٠٠٠', 'TOO_LARGE', RangeError],
  ];
  for (const [input, code, kind] of cases) {
    let error;
    try {
      amountToWords(input);
    } catch (err) {
      error = err;
    }
    assert.ok(error, `expected ${JSON.stringify(input)} to be refused`);
    assert.ok(error instanceof kind, `${input} should be a ${kind.name}`);
    assert.ok(error instanceof TafqeetError, `${input} should be a TafqeetError`);
    assert.equal(error.code, code, input);
    assert.match(error.message, arabic, `${input} should explain itself in arabic`);
  }
});

test('formatFigures groups digits without losing precision', () => {
  assert.equal(formatFigures('3000000'), '3,000,000.00 EGP');
  assert.equal(formatFigures('١٢٥٠٫٧٥'), '1,250.75 EGP');
  assert.equal(formatFigures('12345678901234.56'), '12,345,678,901,234.56 EGP');
  assert.equal(formatFigures('0.5'), '0.50 EGP');
  assert.equal(formatFigures('abc'), '');
  assert.equal(formatFigures(''), '');
});
