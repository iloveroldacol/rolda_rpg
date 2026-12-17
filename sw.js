/**
 * ROLDA RPG2D (BETA) — Service Worker Offline para PWA (iOS / Android / Web)
 * Permite instalar el juego en iPhone/iPad ("Añadir a pantalla de inicio")
 * y jugarlo 100% sin conexión a internet.
 */

const CACHE_NAME = 'rolda-rpg-beta-v1.1.1-beta';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/intro_cover.jpg',
  './assets/sprites/luci_sheet.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/sponsors/celltech.png',
  './assets/sponsors/fopsas.png',
  './assets/sponsors/hostel_home.png',
  './assets/sponsors/iloverolda.jpg',
  './data/worlds.json',
  './data/npcs.json',
  './data/credits.json',
  './src/main.js',
  './src/data/buildings.js',
  './src/data/debris.js',
  './src/data/mysteries.js',
  './src/data/npcs.js',
  './src/data/paragliders.js',
  './src/data/sectors.js',
  './src/data/urban.js',
  './src/data/world.js',
  './src/engine/betaExpiry.js',
  './src/engine/characters.js',
  './src/engine/dataLoader.js',
  './src/engine/gamepad.js',
  './src/engine/i18n.js',
  './src/engine/kpis.js',
  './src/engine/music.js',
  './src/engine/narrative.js',
  './src/engine/saveSystem.js',
  './src/engine/traffic.js',
  './src/engine/translator.js',
  './src/modes/agroinsumos.js',
  './src/modes/arcade.js',
  './src/modes/church.js',
  './src/modes/clarinet.js',
  './src/modes/crops.js',
  './src/modes/customMinigames.js',
  './src/modes/explorer.js',
  './src/modes/fj40drive.js',
  './src/modes/granlimonar.js',
  './src/modes/hardware.js',
  './src/modes/hospital.js',
  './src/modes/hostelhome.js',
  './src/modes/mifoto.js',
  './src/modes/paraglider.js',
  './src/modes/restaurant.js',
  './src/modes/retorosa.js',
  './src/modes/tejo.js',
  './src/ui/intro.js',
  './src/ui/phone.js'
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
