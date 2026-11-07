// PerfumeRegistry Service Worker - PWA offline cache
const CACHE_VERSION = 'perfumeregistry-v4';
const CORE_ASSETS = [
  '/',
  '/assets/app.css',
  '/assets/config.js',
  '/assets/core.js',
  '/assets/view.js',
  '/assets/app-v2.js',
  '/assets/checkout-gateways.js',
  '/manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(cache => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never cache API, PayPal, analytics
  if (/^\/(?:admin(?:\.html)?|_private)(?:\/|$)/i.test(url.pathname) ||
      url.pathname.startsWith('/api/') ||
      url.hostname.includes('paypal') ||
      url.hostname.includes('google') ||
      url.hostname.includes('clarity')) {
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) {
        // Serve cached + refresh in background
        fetch(req).then(fresh => {
          if (fresh && fresh.ok && !/private|no-store/i.test(fresh.headers.get('Cache-Control') || '')) {
            caches.open(CACHE_VERSION).then(c => c.put(req, fresh.clone()));
          }
        }).catch(() => {});
        return cached;
      }
      return fetch(req).then(fresh => {
        if (fresh && fresh.ok && (url.origin === self.location.origin) && !/private|no-store/i.test(fresh.headers.get('Cache-Control') || '')) {
          const clone = fresh.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, clone));
        }
        return fresh;
      }).catch(() => caches.match('/'));
    })
  );
});
