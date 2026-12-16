const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('roldaDesktop', {
  platform: process.platform,
  quit: () => ipcRenderer.send('rolda-quit')
});
