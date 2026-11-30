// ISHM v26: installable PWA service worker. No caching of authenticated data.
self.addEventListener('install', event => { self.skipWaiting(); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
