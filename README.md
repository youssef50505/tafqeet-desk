# Tafqeet Desk

A small Electron desktop app that writes Egyptian pound amounts in Arabic words (تفقيط), the way they appear on cheques and invoices.

Type `1250.75` and get:

> فقط ألف ومائتان وخمسون جنيهاً مصرياً وخمسة وسبعون قرشاً لا غير

## Features

- Live conversion as you type, Arabic RTL interface
- Correct number agreement: جنيه واحد, جنيهان, خمسة جنيهات, خمسة عشر جنيهاً
- Piasters (قروش) handled the same way
- Accepts Arabic-Indic digits (٠-٩)
- Up to 999 trillion
- One-click copy and a short history of recent amounts
- The conversion logic is a plain Node module with no dependencies (`src/tafqeet.js`), so you can reuse it

## Run

```bash
npm install
npm start
```

## Test

```bash
npm test
```

Tests use the built-in `node:test` runner. CI runs them on Node 20 and 22.

## Use the converter as a library

```js
const { amountToWords, integerToWords } = require('./src/tafqeet');
amountToWords('15');      // فقط خمسة عشر جنيهاً مصرياً لا غير
integerToWords(3000);     // ثلاثة آلاف
```

Pass amounts as strings when precision matters, to avoid floating point rounding.

## Project layout

- `src/tafqeet.js` number-to-Arabic logic
- `src/main.js`, `src/preload.js` Electron main process (context isolation on, sandboxed renderer)
- `renderer/` the UI
- `test/` unit tests

## License

MIT
