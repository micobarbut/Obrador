// Obrador: guarda el juego en el móvil para que abra rápido y funcione sin conexión.
const CACHE = 'obrador-v55';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './img/camion.png', './img/panadero.png', './ca.js', './img/trofeo.png', './img/skins/rustico.png', './img/skins/lena.png', './img/skins/hojaldre.png', './img/skins/choco.png', './img/skins/fresa.png', './img/skins/donut.png', './img/skins/vintage.png', './img/skins/oro.png', './img/fondos/r0-espigas.jpg', './img/fondos/r1-masa.jpg', './img/fondos/r2-merengue.jpg', './img/fondos/r3-azulejo.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!same && !fonts) return; // la clasificación siempre va a la red
  if (same && url.pathname.endsWith('version.json')) return; // la versión siempre se pregunta al servidor

  // Páginas y configuración: primero la red, para recibir actualizaciones; si no hay conexión, la copia guardada.
  if (same && (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('config.js') || url.pathname.endsWith('ca.js') || url.pathname.endsWith('/'))) {
    e.respondWith(fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  // Resto (iconos, fuentes): copia guardada al instante y se refresca en segundo plano.
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
