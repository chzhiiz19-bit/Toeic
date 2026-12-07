// TOEIC Part 5 Master v10.3 Final - Offline Service Worker
const CACHE_NAME = 'toeic-p5-master-v10-3-final';
const ASSETS = ['./', './index.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => Promise.all(ASSETS.map(u => c.add(new Request(u, {cache:'reload'})).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.hostname.includes('googleapis.com')) return;
  if (u.origin === self.location.origin) {
    e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(cached => {
      if (cached) {
        fetch(e.request).then(f => { if (f && f.ok && f.type === 'basic') caches.open(CACHE_NAME).then(c => c.put(e.request, f.clone())); }).catch(() => {});
        return cached;
      }
      return fetch(e.request).then(r => { if (r && r.ok && r.type === 'basic') caches.open(CACHE_NAME).then(c => c.put(e.request, r.clone())); return r; })
        .catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : new Response('Offline', {status:503}));
    }));
  }
});
