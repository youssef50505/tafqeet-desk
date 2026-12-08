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
| `2000` | فقط ألفا جنيه مصري لا غير |
| `3,000,000` | فقط ثلاثة ملايين جنيه مصري لا غير |
| `١٬٢٥٠٫٧٥` | فقط ألف ومائتان وخمسون جنيهاً مصرياً وخمسة وسبعون قرشاً لا غير |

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
- Accepts Arabic-Indic (٠-٩), Persian (۰-۹) and full-width (０-９) digits
- Accepts thousands separators (٬ or ,) and the Arabic decimal mark (٫), so what people copy from a document works as is
- Refuses what it cannot read exactly instead of guessing, and says why in Arabic: an empty field, letters, more than two decimals, a negative amount, or an amount above the limit
- Handles amounts up to 999 trillion
- One-click copy, quick example buttons, and a history of recent amounts
- Windows build you can run without installing anything

## Download

Get the Windows portable `.exe` from the [latest release](https://github.com/youssef50505/tafqeet-desk/releases/latest). The file is unsigned, so Windows SmartScreen may ask you to confirm before it runs.

## Run from source

Requires Node.js 20 or newer (the build and tests run on Node 22).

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

## Deploy

The app ships as one portable `.exe` for Windows: no installer, no admin rights, nothing left behind in the registry.

1. Build it. On Windows, from a checkout:

   ```bash
   npm ci
   npm run dist        # writes dist/Tafqeet Desk 1.1.0.exe
   ```

   On Linux or macOS the same command cross-builds with `npx electron-builder --win portable`; it needs Wine for the Windows icon step, so the CI release job runs on `windows-latest` instead.

2. Check the build before shipping it. `npm run pack` produces an unpacked app for the current platform, and it must start and show the window:

   ```bash
   npm run pack
   ./dist/linux-unpacked/tafqeet-desk      # on Linux
   ./dist/mac/Tafqeet\ Desk.app/Contents/MacOS/Tafqeet\ Desk   # on macOS
   ```

   The packaged `resources/app.asar` must contain `src/`, `renderer/index.html` and `renderer/format.js`; the CI job fails if they are missing.

3. Publish. Push a tag and the release workflow builds the exe on a Windows runner and attaches it to the release:

   ```bash
   npm version patch        # or minor / major
   git push --follow-tags
   ```

   The exe is unsigned, so Windows SmartScreen asks for confirmation on first run. Code signing needs a certificate and is out of scope for this repo.

There is no server, no database and no configuration: the app is a single window over one dependency-free conversion module, so a deployment is the exe plus the release notes.

## Development

```bash
npm test                  # unit tests (node:test, no extra dependencies)
npm run lint              # syntax check every JavaScript file
npm run pack              # unpacked build for the current platform, into dist/
npm run dist              # build the Windows portable exe into dist/
node scripts/preview.js 1250.75   # browser-only preview of the UI, used for the README screenshots
```

`npm test` runs 13 test groups over the converter and the figure formatter: the 1 / 2 / 3-10 / 11-99 agreement rules, the dual scales (ألفا، مليونا), Arabic-Indic and Persian digits, separators, and every refusal with its code and Arabic message. CI runs lint and the tests on Node 20 and 22, then packages the app and checks the packaged files are there. Pushing a tag like `v1.1.0` builds the Windows exe and publishes a GitHub release.

Versions are pinned exactly in `package.json` (`electron` and `electron-builder`), so a build is the same tomorrow as it is today.

### Project layout

```
src/tafqeet.js     number to Arabic words logic
src/main.js        Electron main process
src/preload.js     safe bridge between UI and main process (context isolation on)
renderer/          the user interface (HTML, CSS, JS)
renderer/format.js the "1,250.75 EGP" figures, shared by the UI and the tests
scripts/preview.js builds a browser preview for screenshots
test/              unit tests
docs/screenshots/  README images
```

## Changelog

### 1.1.0

- Fixed: `2000` was written "ألفان جنيه"; a dual scale before a counted noun drops its ن, so it is now "ألفا جنيه مصري" (and "مليونا", "مليارا").
- Fixed: the `3,000,000` example button produced an error, because a thousands separator was refused. `٬` and `,` are accepted now, as is the Arabic decimal mark `٫`.
- Fixed: Persian (۰-۹) and full-width (０-９) digits were refused.
- Fixed: the figures next to the words were computed through a float, so a long amount lost its last digits. They are grouped from the digits themselves now.
- Fixed: every error showed the same sentence. Each refusal now carries a code and its own Arabic message, and the window shows it.
- Security: the main process only accepts strings from the window, with a length bound, refuses to copy anything else, blocks navigation and new windows, and the app runs as a single instance.
- Added: `npm run lint`, `npm run pack`, a Deploy section, and the packaged build is checked in CI.
- Upgraded: Electron 33 to 45.6.1 and electron-builder 25 to 26.18.0, both pinned exactly instead of `^` ranges.

### 1.0.1

- README with screenshots, examples and usage.

## Roadmap

See the [open issues](https://github.com/youssef50505/tafqeet-desk/issues): other currencies, saved history, macOS and Linux builds. Questions and wrong-reading reports are welcome in [Discussions](https://github.com/youssef50505/tafqeet-desk/discussions).

## License

[MIT](LICENSE) © 2026 Youssef Hassan
