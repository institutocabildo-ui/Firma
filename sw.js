const CACHE_NAME = 'firma-shell-v13';
const BASE = new URL('./', self.registration.scope);
const shellUrl = (path) => new URL(path, BASE).toString();
const APP_SHELL = ['', 'index.html', 'manifest.webmanifest', 'icon.svg', 'pwa-install.js'].map(shellUrl);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(BASE.href)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      return response;
    }).catch(() => caches.match(shellUrl('index.html')).then(cached => cached || caches.match(shellUrl('')))));
    return;
  }
  if (['style','script','image','font'].includes(request.destination) || url.pathname.endsWith('/manifest.webmanifest')) {
    event.respondWith(caches.match(request).then(cached => {
      const fresh = fetch(request).then(response => {
        if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
        return response;
      });
      return cached || fresh;
    }));
  }
});