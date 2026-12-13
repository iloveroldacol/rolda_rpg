/**
 * Prepara la carpeta `www/` exclusiva para el paquete móvil (Android/iOS).
 * Incluye ÚNICAMENTE el juego y sus datos — EXCLUYE por completo `studio/`,
 * `dev_server.py`, `docs/` y herramientas de desarrollo.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'www');

const INCLUDE_FILES = ['index.html', 'styles.css', 'manifest.json', 'sw.js'];
const INCLUDE_DIRS = ['src', 'assets'];
const INCLUDE_DATA_FILES = ['worlds.json', 'npcs.json', 'credits.json'];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry === '.DS_Store' || entry === '__pycache__') continue;
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const file of INCLUDE_FILES) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, file));
}

for (const dir of INCLUDE_DIRS) {
  const src = path.join(ROOT, dir);
  if (fs.existsSync(src)) copyRecursive(src, path.join(OUT, dir));
}

fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });
for (const df of INCLUDE_DATA_FILES) {
  const src = path.join(ROOT, 'data', df);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, 'data', df));
}

if (fs.existsSync(path.join(OUT, 'studio'))) {
  throw new Error('ERROR: studio/ no debe incluirse en el paquete del juego.');
}

console.log('✅ Carpeta www/ generada correctamente (SOLO juego, sin studio/).');
