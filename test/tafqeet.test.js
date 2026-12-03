'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { integerToWords, amountToWords } = require('../src/tafqeet');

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
