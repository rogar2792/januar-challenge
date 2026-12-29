// Seite: erst Netz (höchstens 3 s), sonst Cache. Übrige Dateien: erst Cache, im Hintergrund aktualisieren.
const C = 'januar-challenge-v10';
const FILES = ['./', 'app-v4.webmanifest', 'symbol-blau-180.png', 'symbol-blau-192.png', 'symbol-blau-512.png', 'fonts/sans.woff2', 'fonts/condensed.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('januar-challenge-') && k !== C).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const nav = r.mode === 'navigate', key = nav ? './' : r;
  const net = fetch(r, nav ? { cache: 'no-cache' } : {}).then(async a => { if (a.ok) await (await caches.open(C)).put(key, a.clone()); return a; });
  e.waitUntil(net.catch(() => {}));
  const old = caches.open(C).then(c => c.match(key));
  e.respondWith(nav
    ? Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]).catch(() => old.then(hit => hit || net))
    : old.then(hit => hit || net));
});
