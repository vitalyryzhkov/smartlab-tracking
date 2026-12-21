// Smartlab test version: network first, last copy from cache when offline.
const CACHE = 'smartlab-beta';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./index.html', './manifest.json'])));
  self.skipWaiting();
});
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  event.respondWith(
    fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        event.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)));
      }
      return res;
    }).catch(() => caches.open(CACHE).then((c) => c.match(key)))
  );
});
