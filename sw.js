const CACHE_NAME = 'pritam-observatory-godmode-v9';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=9',
  './app.js?v=9',
  './js/prepaint.js',
  './js/godmode_shaders_flight.js',
  './js/godmode_skyline_ml.js',
  './js/godmode_ai_audio_recruiter.js',
  './data/repos_catalog.json',
  './data/contributions_3d.json',
  './assets/favicon.svg',
  './404.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).catch(() => caches.match('./404.html'));
    })
  );
});
