<div align="center">

# Tafqeet Desk — تفقيط

**Type an amount in numbers. Get it written in Arabic words, ready for a cheque or an invoice.**

[![CI](https://github.com/youssef50505/tafqeet-desk/actions/workflows/ci.yml/badge.svg)](https://github.com/youssef50505/tafqeet-desk/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/youssef50505/tafqeet-desk)](https://github.com/youssef50505/tafqeet-desk/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

<img src="docs/screenshots/main.png" alt="Tafqeet Desk showing 1250.75 written in Arabic words" width="560">

</div>

## What is this?

In Egypt, cheques and formal invoices need the amount written twice: in numbers and in Arabic words (تفقيط). Writing the words by hand is slow and easy to get wrong, because Arabic changes the word form depending on the number: *جنيه واحد*, *جنيهان*, *خمسة جنيهات*, *خمسة عشر جنيهاً*.

Tafqeet Desk does it for you, instantly, as you type.

| You type | You get |
|---|---|
| `1` | فقط جنيه واحد مصري لا غير |
| `2` | فقط جنيهان مصريان لا غير |
| `5` | فقط خمسة جنيهات مصريات لا غير |
| `15` | فقط خمسة عشر جنيهاً مصرياً لا غير |
| `250.50` | فقط مائتان وخمسون جنيهاً مصرياً وخمسون قرشاً لا غير |
| `1250.75` | فقط ألف ومائتان وخمسون جنيهاً مصرياً وخمسة وسبعون قرشاً لا غير |
| `3000000` | فقط ثلاثة ملايين جنيه مصري لا غير |

## Screenshots

<table>
<tr>
<td align="center"><img src="docs/screenshots/millions.png" alt="A large amount with millions, thousands and piasters" width="380"><br>Large amounts, with piasters</td>
<td align="center"><img src="docs/screenshots/invalid.png" alt="Invalid input shows a clear message" width="380"><br>Clear message on invalid input</td>
</tr>
</table>

## Features

- Live conversion as you type, Arabic right-to-left interface
- Correct agreement for pounds (جنيه) and piasters (قرش), including the 1, 2, 3-10 and 11-99 rules
- Correct forms for thousands, millions, billions and trillions (ألف، ألفان، ثلاثة آلاف، أحد عشر ألفاً)
- Accepts Arabic-Indic digits (٠-٩)
- Handles amounts up to 999 trillion
- One-click copy, quick example buttons, and a history of recent amounts
- Windows build you can run without installing anything

## Download

Get the Windows portable `.exe` from the [latest release](https://github.com/youssef50505/tafqeet-desk/releases/latest). The file is unsigned, so Windows SmartScreen may ask you to confirm before it runs.

## Run from source

Requires Node.js 20 or newer.

```bash
git clone https://github.com/youssef50505/tafqeet-desk.git
cd tafqeet-desk
npm install
npm start
```

## Use the converter in your own code

The conversion logic is one dependency-free file, [`src/tafqeet.js`](src/tafqeet.js).

```js
const { amountToWords, integerToWords } = require('./src/tafqeet');

amountToWords('1250.75'); // فقط ألف ومائتان وخمسون جنيهاً مصرياً وخمسة وسبعون قرشاً لا غير
integerToWords(3000);     // ثلاثة آلاف
```

Pass amounts as strings when precision matters, so floating point never rounds a piaster.

## Development

```bash
npm test                  # unit tests (node:test, no extra dependencies)
npm run dist              # build the Windows portable exe into dist/
node scripts/preview.js 1250.75   # browser-only preview of the UI, used for the README screenshots
```

CI runs the tests on Node 20 and 22. Pushing a tag like `v1.0.1` builds the Windows exe and publishes a GitHub release.

### Project layout

```
src/tafqeet.js     number to Arabic words logic
src/main.js        Electron main process
src/preload.js     safe bridge between UI and main process (context isolation on)
renderer/          the user interface (HTML, CSS, JS)
scripts/preview.js builds a browser preview for screenshots
test/              unit tests
docs/screenshots/  README images
```

## Roadmap

See the [open issues](https://github.com/youssef50505/tafqeet-desk/issues): other currencies, saved history, macOS and Linux builds. Questions and wrong-reading reports are welcome in [Discussions](https://github.com/youssef50505/tafqeet-desk/discussions).

## License

[MIT](LICENSE) © 2026 Youssef Hassan
