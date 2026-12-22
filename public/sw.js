// Riscaí service worker: opens without internet after the first visit.
// Pages: network first (a new deploy shows up at once), the cached copy when offline.
// Files: cache first; the build's files have hashed names, so a new version never mixes with an old one.
const CACHE = 'riscai-v1'; // bump when a public/ file keeps its name but changes (icons, manifest)
const BASE = ['./', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  // a failed install is tried again on the next visit; icons are a plus, the shell is not
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(BASE.map((u) => c.add(u)))).then(() => fetch('./', { cache: 'no-cache' })).then(guardar).then(() => self.skipWaiting()));
});
/** Keeps a page only once its files are kept too, so the offline copy always opens; then drops the files of older versions. */
async function guardar(res) {
  if (!res.ok) throw new Error('page ' + res.status);
  const c = await caches.open(CACHE), html = await res.clone().text();
  const arquivos = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => new URL(m[1], self.registration.scope).href);
  await Promise.all(arquivos.map(async (u) => (await c.match(u)) || c.add(u)));
  await c.put('./', res);
  for (const r of await c.keys()) if (r.url.includes('/assets/') && !arquivos.includes(r.url)) await c.delete(r);
}
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    const rede = fetch(req).then((res) => { if (!res.ok) throw new Error('page ' + res.status); return res; });
    const salvo = () => caches.match('./');
    // the new page is shown only when its files are here; a slow signal (inside the store) gets the kept copy after 3 s
    const nova = rede.then(async (res) => { await guardar(res.clone()); return res; });
    e.waitUntil(nova.catch(() => undefined));
    e.respondWith(Promise.race([nova, new Promise((r) => setTimeout(r, 3000)).then(salvo).then((r) => r || rede)])
      .catch(() => salvo().then((r) => r || fetch(req))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
    return res;
  })));
});
