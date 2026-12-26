const CACHE_NAME = 'ea-consulting-cache-v13';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/id/',
  '/id/index.html',
  '/styles.css?v=3.6',
  '/script.js?v=3.3',
  '/manifest.json',
  '/assets/logos/go-dark.svg',
  '/assets/logos/go-light.svg',
  '/assets/logos/typescript-dark.svg',
  '/assets/logos/typescript-light.svg',
  '/assets/logos/nodejs-dark.svg',
  '/assets/logos/nodejs-light.svg',
  '/assets/logos/nextjs-dark.svg',
  '/assets/logos/nextjs-light.svg',
  '/assets/logos/python-dark.svg',
  '/assets/logos/python-light.svg',
  '/assets/logos/postgresql-dark.svg',
  '/assets/logos/postgresql-light.svg',
  '/assets/logos/stripe-dark.svg',
  '/assets/logos/stripe-light.svg',
  '/assets/logos/qris-dark.svg',
  '/assets/logos/qris-light.svg',
  '/assets/logos/gopay-dark.svg',
  '/assets/logos/gopay-light.svg',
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
