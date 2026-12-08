'use strict';
const { app, BrowserWindow, ipcMain, clipboard } = require('electron');
const path = require('node:path');
const { amountToWords, MESSAGES } = require('./tafqeet');

// Long enough for the largest amount the converter accepts, short enough that
// a renderer cannot push megabytes through the bridge.
const MAX_INPUT = 40;
const MAX_COPY = 500;

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 760,
    height: 560,
    minWidth: 520,
    minHeight: 420,
    title: 'تفقيط',
    show: false,
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.setMenuBarVisibility(false);
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // The window shows one local page. Nothing may navigate it away, and nothing
  // may open a second window.
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault();
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}

function refusal(code) {
  return { ok: false, code, error: MESSAGES[code] || MESSAGES.INVALID };
}

ipcMain.handle('tafqeet:convert', (_event, value) => {
  if (typeof value !== 'string') return refusal('INVALID');
  if (value.length > MAX_INPUT) return refusal('TOO_LARGE');
  try {
    return { ok: true, text: amountToWords(value) };
  } catch (err) {
    return refusal(err && err.code ? err.code : 'INVALID');
  }
});

ipcMain.handle('tafqeet:copy', (_event, text) => {
  if (typeof text !== 'string' || !text.trim() || text.length > MAX_COPY) return false;
  clipboard.writeText(text);
  return true;
});

// One window, one instance: a second launch focuses the window that is open.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    if (process.platform === 'win32') app.setAppUserModelId('io.github.youssef50505.tafqeetdesk');
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
