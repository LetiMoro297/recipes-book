// Removes the worker that earlier versions registered at this address. Keep the file: a browser may come back late.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.registration.unregister()));
