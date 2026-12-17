'use strict';
// Static, local-only cache. The game itself requires no network resources.
const CACHE_PREFIX = 'marshgammon-mayhem-';
const CACHE_VERSION = 'marshgammon-mayhem-2.4.0';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/favicon.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const scopePath = new URL('./', self.location.href).pathname;
  const requestPath = new URL(request.url).pathname;
  if (request.mode === 'navigate' && (requestPath === scopePath || requestPath === scopePath + 'index.html')) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          try { const cache = await caches.open(CACHE_VERSION); await cache.put('./index.html', response.clone()); } catch {}
          // Preserve the actual response URL and normal browser navigation behavior.
        }
        return response;
      } catch {
        return await caches.match('./index.html') || Response.error();
      }
    })());
    return;
  }
  if (request.mode === 'navigate') return;
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    return fetch(request);
  })());
});
