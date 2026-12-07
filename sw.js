// TOEIC Part 5 Master v10.0 Final - Offline Service Worker
const CACHE_NAME = 'toeic-p5-v10-final-r1';
const ASSETS = ['./', './index.html'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) => Promise.all(
      ASSETS.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => null))
    )).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(
      ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.hostname.includes('googleapis.com')) return;
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then((cached) => {
        if (cached) {
          fetch(e.request).then((fresh) => {
            if (fresh && fresh.ok && fresh.type === 'basic') caches.open(CACHE_NAME).then((c) => c.put(e.request, fresh.clone()));
          }).catch(() => {});
          return cached;
        }
        return fetch(e.request).then((resp) => {
          if (resp && resp.ok && resp.type === 'basic') caches.open(CACHE_NAME).then((c) => c.put(e.request, resp.clone()));
          return resp;
        }).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : new Response('Offline', { status: 503 }));
      })
    );
  }
});
