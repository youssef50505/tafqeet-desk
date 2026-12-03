'use strict';
const input = document.getElementById('amount');
const result = document.getElementById('result');
const figures = document.getElementById('figures');
const copyBtn = document.getElementById('copy');
const historyList = document.getElementById('history');
const history = [];
let current = '';

function formatFigures(value) {
  const n = Number(value.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  if (!Number.isFinite(n)) return '';
  return `${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} EGP`;
}

async function update() {
  const value = input.value.trim();
  if (!value) {
    result.className = 'empty';
    result.textContent = 'اكتب مبلغاً ليظهر التفقيط هنا';
    figures.textContent = '';
    copyBtn.disabled = true;
    current = '';
    return;
  }
  const res = await window.tafqeet.convert(value);
  if (res.ok) {
    result.className = '';
    result.textContent = res.text;
    figures.textContent = formatFigures(value);
    current = res.text;
    copyBtn.disabled = false;
  } else {
    result.className = 'error';
    result.textContent = 'مبلغ غير صالح. اكتب أرقاماً فقط، مثل 1250.75';
    figures.textContent = '';
    copyBtn.disabled = true;
    current = '';
  }
}

function remember() {
  if (!current) return;
  const value = input.value.trim();
  const dup = history.findIndex((h) => h.value === value);
  if (dup !== -1) history.splice(dup, 1);
  history.unshift({ value, text: current });
  if (history.length > 8) history.pop();
  historyList.textContent = '';
  for (const item of history) {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = item.text;
    const small = document.createElement('small');
    small.textContent = item.value;
    li.append(span, small);
    li.addEventListener('click', () => { input.value = item.value; update(); });
    historyList.appendChild(li);
  }
}

input.addEventListener('input', update);
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') remember(); });
copyBtn.addEventListener('click', async () => { await window.tafqeet.copy(current); remember(); });
document.getElementById('chips').addEventListener('click', (e) => {
  const v = e.target.dataset && e.target.dataset.v;
  if (v) { input.value = v; update(); input.focus(); }
});
