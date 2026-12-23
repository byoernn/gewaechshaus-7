// Service Worker: Offline-Betrieb (docs/betrieb.md). Cache-first für eigene Dateien, Version im Namen.
// tools/assemble.mjs füllt FILES in dist/sw.js. Im Entwicklungsserver bleibt die Liste leer;
// dann greift der Service Worker nicht ein, damit geänderte Dateien sofort ankommen.
const CACHE = 'gw7-v0.8.1';
const FILES = [];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('gw7-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (!FILES.length) return;
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok) c.put(e.request, res.clone());
    return res;
  }));
});
