const CACHE_VERSION = 'knitting-v2';
const CACHE_STATIC = `${CACHE_VERSION}-static`;

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/assets/style.css',
  '/assets/app.js',
  '/assets/manifest.json',
  '/icons/favicon.png',
  '/icons/knitting.png',
  '/covers/ricardo/sol.jpeg',
  '/covers/ricardo/peido/peido.jpeg',
  '/covers/knitting_cat/knitting_cat.png',
  '/covers/knitting_cat/nobody/nobody.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_STATIC)
      .then(cache => Promise.all(PRECACHE_URLS.map(url => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('knitting-') && key !== CACHE_STATIC)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.url.includes('supabase.co')) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(CACHE_STATIC);
      return await cache.match('/index.html') || new Response('Offline', { status: 503 });
    }));
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_STATIC).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => new Response('', { status: 504, statusText: 'Offline' })))
  );
});
