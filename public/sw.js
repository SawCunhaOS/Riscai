// Riscaí service worker: opens without internet after the first visit.
// Pages: network first (a new deploy shows up at once), the cached copy when offline.
// Files: cache first; the build's files have hashed names, so a new version never mixes with an old one.
const CACHE = 'riscai-v1'; // bump when a public/ file keeps its name but changes (icons, manifest)
const BASE = ['./', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  // the shell and the files the page asks for at once, so the first reload offline already works
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE).then(() => fetch('./', { cache: 'no-cache' })).then((res) => res.text()).then((html) => {
    const arquivos = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => m[1]);
    return c.addAll(arquivos);
  })).catch(() => undefined).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      // an error page must not replace the good copy used offline
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put('./', copia)); }
      return res;
    }).catch(() => caches.match('./').then((r) => r || caches.match(req))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
    return res;
  })));
});
