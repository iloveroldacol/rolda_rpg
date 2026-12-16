/**
 * Prepara la carpeta `www/` exclusiva para los instaladores (Android / iOS / PC).
 * Incluye ÚNICAMENTE el juego y sus datos — EXCLUYE por completo `studio/`,
 * `dev_server.py`, `docs/` y herramientas de desarrollo.
 *
 * Uso:
 *   node scripts/build_www.mjs --target=android
 *   node scripts/build_www.mjs --target=ios
 *   node scripts/build_www.mjs --target=pc
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'www');

const targetArg = process.argv.find((a) => a.startsWith('--target='));
const rawTarget = (targetArg ? targetArg.split('=')[1] : process.env.ROLDA_TARGET || 'web').trim().toLowerCase();
const TARGET = ['android', 'ios', 'pc'].includes(rawTarget) ? rawTarget : 'web';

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

// Inyectar etiqueta de plataforma para adaptar el área visual y zoom según dispositivo (android/ios = móvil cercano, pc = escritorio amplio)
const indexPath = path.join(OUT, 'index.html');
if (fs.existsSync(indexPath) && TARGET !== 'web') {
  let html = fs.readFileSync(indexPath, 'utf8');
  const metaTag = `    <meta name="rolda-target" content="${TARGET}" />\n`;
  if (html.includes('name="rolda-target"')) {
    html = html.replace(/<meta\s+name="rolda-target"[^>]*>\s*/i, metaTag);
  } else {
    html = html.replace('</head>', `${metaTag}  </head>`);
  }
  fs.writeFileSync(indexPath, html, 'utf8');
}

if (fs.existsSync(path.join(OUT, 'studio'))) {
  throw new Error('ERROR: studio/ no debe incluirse en el paquete del juego.');
}

console.log(`✅ Carpeta www/ generada correctamente para target="${TARGET}" (SOLO juego, sin studio/).`);
