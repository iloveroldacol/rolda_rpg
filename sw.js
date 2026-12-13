/**
 * ROLDA RPG2D (BETA) — Service Worker Offline para PWA (iOS / Android / Web)
 * Permite instalar el juego en iPhone/iPad ("Añadir a pantalla de inicio")
 * y jugarlo 100% sin conexión a internet.
 */

const CACHE_NAME = 'rolda-rpg-beta-v1.0.0';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/intro_cover.jpg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './data/worlds.json',
  './data/npcs.json',
  './data/credits.json',
  './src/main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Estrategia Network-First con respaldo en Caché Offline (y guardado automático de módulos JS)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
