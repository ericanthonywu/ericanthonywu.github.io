const CACHE_NAME = 'ea-consulting-cache-v17';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/id/',
  '/id/index.html',
  '/styles.css?v=4.0',
  '/script.js?v=3.4',
  '/manifest.json',
  '/assets/logos/gopay-dark.svg',
  '/assets/logos/gopay-light.svg',
  '/assets/logos/goto.svg',
  '/assets/logos/1engage-dark.svg',
  '/assets/logos/1engage-light.svg',
  '/assets/logos/noice-dark.svg',
  '/assets/logos/noice-light.svg',
  '/assets/logos/halodoc.webp',
  '/assets/logos/ajaib-dark.svg',
  '/assets/logos/ajaib-light.svg',
  '/assets/projects/mareme.webp',
  '/assets/projects/luxeweek.webp',
  '/assets/projects/1engage.webp',
  '/assets/projects/socialbread.webp',
  '/assets/projects/splitoff.webp',
  '/icons/icon-72x72.svg',
  '/icons/icon-192x192.png',
  '/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('Pre-cache error (non-fatal):', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clonedResponse = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, clonedResponse);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.headers.get('accept')?.includes('text/html')) {
            const isId = new URL(event.request.url).pathname.startsWith('/id');
            return caches.match(isId ? '/id/index.html' : '/index.html');
          }
        });
      })
  );
});
