const { app, BrowserWindow, ipcMain, protocol, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const WWW_DIR = path.resolve(__dirname, '..', 'www');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav'
};

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'rolda',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true
    }
  }
]);

function createMainWindow() {
  const win = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#0b132b',
    title: 'Rolda — Crónicas de Resiliencia (BETA)',
    icon: path.join(WWW_DIR, 'assets', 'icons', 'icon-512.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  Menu.setApplicationMenu(null);

  win.once('ready-to-show', () => {
    win.maximize();
    win.show();
  });

  // Permitir F11 para pantalla completa y Escape para salir de pantalla completa
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
  });

  win.loadURL('rolda://game/index.html');
}

app.whenReady().then(() => {
  protocol.handle('rolda', (request) => {
    const url = new URL(request.url);
    let relPath = decodeURIComponent(url.pathname || '/');
    if (relPath === '/' || relPath === '') relPath = '/index.html';

    const resolved = path.normalize(path.join(WWW_DIR, relPath));
    if (!resolved.startsWith(WWW_DIR) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      return new Response('Not Found', { status: 404 });
    }

    const ext = path.extname(resolved).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const data = fs.readFileSync(resolved);
    return new Response(data, {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Cache-Control': 'no-cache'
      }
    });
  });

  ipcMain.on('rolda-quit', () => {
    app.quit();
  });

  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
