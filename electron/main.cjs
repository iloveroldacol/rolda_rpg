const { app, BrowserWindow, ipcMain, protocol, Menu, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const WWW_DIR = path.resolve(__dirname, '..', 'www');

// Caducidad automática de 30 días de prueba Demo Beta (edición 16 dic 2026 -> vence 15 ene 2027)
const BETA_VERSION = '1.1.0-BETA';
const BETA_BUILD_ISO = '2026-12-16T00:00:00-05:00';
const DEMO_TRIAL_DAYS = 30;
const DEMO_EXPIRES_AT_MS = new Date(BETA_BUILD_ISO).getTime() + DEMO_TRIAL_DAYS * 24 * 60 * 60 * 1000;
const UPDATE_URL = 'https://github.com/iloveroldacol/rolda_rpg/releases';

function checkDesktopDemoExpired() {
  const wmFile = path.join(app.getPath('userData'), 'beta_clock_v110.json');
  let effectiveNow = Date.now();
  try {
    if (fs.existsSync(wmFile)) {
      const parsed = JSON.parse(fs.readFileSync(wmFile, 'utf8'));
      if (parsed && typeof parsed.lastSeen === 'number' && parsed.lastSeen > effectiveNow) {
        effectiveNow = parsed.lastSeen;
      }
    }
    fs.writeFileSync(wmFile, JSON.stringify({ lastSeen: effectiveNow }), 'utf8');
  } catch {
    // ignore storage errors
  }
  return effectiveNow >= DEMO_EXPIRES_AT_MS;
}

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

app.whenReady().then(async () => {
  if (checkDesktopDemoExpired()) {
    const res = await dialog.showMessageBox({
      type: 'warning',
      title: `Rolda RPG (${BETA_VERSION}) — Demo Beta Expirada`,
      message: `El período de prueba de ${DEMO_TRIAL_DAYS} días de esta versión Demo Beta (${BETA_VERSION}) ha finalizado.`,
      detail:
        'Este ejecutable ha sido desactivado automáticamente.\n' +
        'Descarga la actualización oficial de Rolda — Crónicas de Resiliencia.\n\n' +
        'Autor del desarrollo: Fabián Andreison España Vélez\n' +
        'Patrocinador oficial: Fundación "I LOVE ROLDA" (www.iloverolda.org)',
      buttons: ['Descargar Actualización', 'Cerrar'],
      defaultId: 0,
      cancelId: 1
    });
    if (res.response === 0) {
      await shell.openExternal(UPDATE_URL);
    }
    app.quit();
    return;
  }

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
