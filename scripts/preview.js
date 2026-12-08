'use strict';
// Builds a browser-only preview of the UI (Electron IPC replaced by a shim)
// and prints the path. Used to take README screenshots with headless Chrome.
const fs = require('node:fs');
const path = require('node:path');
const out = path.join(__dirname, '..', 'dist-preview');
fs.mkdirSync(out, { recursive: true });
const root = path.join(__dirname, '..');
const logic = fs.readFileSync(path.join(root, 'src', 'tafqeet.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'renderer', 'style.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'renderer', 'app.js'), 'utf8');
const format = fs.readFileSync(path.join(root, 'renderer', 'format.js'), 'utf8');
let html = fs.readFileSync(path.join(root, 'renderer', 'index.html'), 'utf8');
const amount = process.argv[2] || '';
const seed = (process.argv[3] || '').split(',').filter(Boolean);
const shim = `(function(){const module={exports:{}};${logic}
window.tafqeet={convert:async v=>{try{return{ok:true,text:amountToWords(v)}}catch(e){return{ok:false,error:e.message}}},copy:async()=>true};})();`;
html = html
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '')
  .replace('<link rel="stylesheet" href="style.css">', `<style>${css}</style>`)
  .replace(/<script src="format\.js"><\/script>\s*/, '')
  .replace('<script src="app.js"></script>', `<script>${shim}</script><script>${format}</script><script>${app}
${seed.map((v, i) => `setTimeout(()=>{document.getElementById('amount').value=${JSON.stringify(v)};document.getElementById('amount').dispatchEvent(new Event('input'));setTimeout(()=>document.getElementById('amount').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'})),50)},${i * 200});`).join('')}
${amount ? `setTimeout(()=>{document.getElementById('amount').value=${JSON.stringify(amount)};document.getElementById('amount').dispatchEvent(new Event('input'))},${seed.length * 200 + 300});` : ''}</script>`);
const file = path.join(out, 'index.html');
fs.writeFileSync(file, html);
console.log(file);
