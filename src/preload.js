'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tafqeet', {
  convert: (value) => ipcRenderer.invoke('tafqeet:convert', value),
  copy: (text) => ipcRenderer.invoke('tafqeet:copy', text),
});
