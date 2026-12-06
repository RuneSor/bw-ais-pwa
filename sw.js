// Bump CACHE on every published change, otherwise iOS may keep showing the old version.
const CACHE = 'bwais-v2';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];
const LIBS = [
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(APP_SHELL);
    // A CDN failure must not stop the app shell from installing.
    try {
      await cache.addAll(LIBS.map((u) => new Request(u, { mode: 'cors' })));
    } catch { /* loaded from the network next time */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isLib = LIBS.includes(url.href);
  // AIS API and map tiles always go to the network.
  if (url.origin !== self.location.origin && !isLib) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      if (isLib) {
        // Pinned version: cache first.
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }
      // App shell: network first so new versions show up, cache when offline.
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch {
        const hit = await cache.match(req, { ignoreSearch: true }) ||
          (req.mode === 'navigate' ? await cache.match('./index.html') : undefined);
        return hit || Response.error();
      }
    } catch {
      return Response.error();
    }
  })());
});
