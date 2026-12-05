const CACHE_NAME = 'firma-shell-v18';
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put('/index.html', copy));
      return response;
    }).catch(() => caches.match('/index.html').then(cached => cached || caches.match('/'))));
    return;
  }
  // Never serve configuration or JavaScript from an old cache: auth keys and
  // application logic must always match the currently deployed version.
  if (url.pathname === '/config.js' || request.destination === 'script' || request.destination === 'style') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok && url.pathname !== '/config.js') {
        caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      }
      return response;
    }).catch(() => {
      if (url.pathname === '/config.js' || request.destination === 'script') {
        return new Response('/* FIRMA: recurso actualizado no disponible; recargá cuando vuelva la conexión. */', {
          status: 503, headers: {'Content-Type':'application/javascript; charset=utf-8'}
        });
      }
      return caches.match(request);
    }));
    return;
  }
  if (['image','font'].includes(request.destination) || url.pathname === '/manifest.webmanifest' || url.pathname === '/icon.svg') {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    })));
  }
});