'use strict';
const input = document.getElementById('amount');
const result = document.getElementById('result');
const copyBtn = document.getElementById('copy');
const historyList = document.getElementById('history');
const history = [];
let current = '';

async function update() {
  const value = input.value.trim();
  if (!value) {
    result.className = 'empty';
    result.textContent = 'اكتب مبلغاً ليظهر التفقيط هنا';
    copyBtn.disabled = true;
    current = '';
    return;
  }
  const res = await window.tafqeet.convert(value);
  if (res.ok) {
    result.className = '';
    result.textContent = res.text;
    current = res.text;
    copyBtn.disabled = false;
  } else {
    result.className = 'error';
    result.textContent = 'مبلغ غير صالح';
    copyBtn.disabled = true;
    current = '';
  }
}

function remember() {
  if (!current) return;
  history.unshift({ value: input.value.trim(), text: current });
  if (history.length > 8) history.pop();
  historyList.textContent = '';
  for (const item of history) {
    const li = document.createElement('li');
    li.textContent = item.text;
    const small = document.createElement('small');
    small.textContent = item.value;
    li.appendChild(small);
    li.addEventListener('click', () => { input.value = item.value; update(); });
    historyList.appendChild(li);
  }
}

input.addEventListener('input', update);
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') remember(); });
copyBtn.addEventListener('click', async () => { await window.tafqeet.copy(current); remember(); });
