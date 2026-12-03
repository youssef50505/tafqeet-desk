'use strict';
const { app, BrowserWindow, ipcMain, clipboard } = require('electron');
const path = require('node:path');
const { amountToWords } = require('./tafqeet');

function createWindow() {
  const win = new BrowserWindow({
    width: 760,
    height: 560,
    minWidth: 520,
    minHeight: 420,
    title: 'تفقيط',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}

ipcMain.handle('tafqeet:convert', (_event, value) => {
  try {
    return { ok: true, text: amountToWords(String(value)) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});
ipcMain.handle('tafqeet:copy', (_event, text) => {
  clipboard.writeText(String(text));
  return true;
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
