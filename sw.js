const CACHE_NAME = 'pritam-observatory-omniverse-v14';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=14',
  './app.js?v=14',
  './js/prepaint.js',
  './js/godmode_shaders_flight.js?v=14',
  './js/godmode_skyline_ml.js?v=14',
  './js/godmode_ai_audio_recruiter.js?v=14',
  './js/omniverse_shaders_physics.js?v=14',
  './js/omniverse_labs_arcade.js?v=14',
  './js/omniverse_studio_a11y.js?v=14',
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
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./404.html')))
  );
});
