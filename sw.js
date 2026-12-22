// Obrador: guarda el juego en el móvil para que abra rápido y funcione sin conexión.
const CACHE = 'obrador-v103';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/icon-maskable-512.png', './icons/favicon-64.png', './img/logo.png', './img/camion.png', './img/panadero.png', './i18n.js', './ca.js', './en.js', './img/trofeo.png', './img/skins/rustico.png', './img/skins/lena.png', './img/skins/hojaldre.png', './img/skins/choco.png', './img/skins/fresa.png', './img/skins/donut.png', './img/skins/vintage.png', './img/skins/oro.png', './img/fondos/navidad.jpg', './img/skins/navidad.png', './img/trineo.png', './img/caja.png', './img/hielo/l1.png', './img/hielo/l2.png', './img/raya.png', './img/nieve-pie.png', './img/portada-2.jpg', './img/portada-navidad-2.jpg', './img/skins/diamante.png', './img/skins/arcoiris.png', './img/skins/galactico.png', './img/skins/shiny.png', './img/duende.png', './sfx/jojojo.mp3', './img/fondos/r0-espigas.jpg', './img/fondos/r1-masa.jpg', './img/fondos/r2-merengue.jpg', './img/fondos/r3-azulejo.jpg'];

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

  // Páginas, configuración y traducciones: primero la red, para recibir actualizaciones.
  // Con cobertura débil (campo, túneles) no se espera más de 3 s: se abre la copia guardada y la red la actualiza por detrás.
  if (same && (req.mode === 'navigate' || url.pathname.endsWith('.html') || (url.pathname.endsWith('.js') && !url.pathname.endsWith('sw.js')) || url.pathname.endsWith('/'))) {
    const nav = req.mode === 'navigate';
    const saved = () => caches.match(req, { ignoreSearch: nav }).then(r => r || (nav ? caches.match('./index.html') : undefined));
    const net = fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
      return r;
    });
    e.waitUntil(net.catch(() => null));
    e.respondWith(new Promise(resolve => {
      let done = false;
      const give = r => { if (!done && r) { done = true; resolve(r); } };
      const t = setTimeout(() => saved().then(give), 3000);
      net.then(r => { clearTimeout(t); if (r && r.ok) give(r); else saved().then(c => give(c || r)); })
         .catch(() => { clearTimeout(t); saved().then(c => give(c || Response.error())); });
    }));
    return;
  }
  // Resto (iconos, fuentes): copia guardada al instante y se refresca en segundo plano.
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
