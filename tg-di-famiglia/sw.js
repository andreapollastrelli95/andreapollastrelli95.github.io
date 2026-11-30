/* Sostituisce il vecchio service worker: svuota le copie salvate e si disattiva,
   cosi' i telefoni che avevano gia' installato l'app seguono il reindirizzamento. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((k) => Promise.all(k.filter((n) => n.startsWith('tg-famiglia-')).map((n) => caches.delete(n))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll({ type: 'window' }))
    .then((finestre) => finestre.forEach((f) => f.navigate(f.url))));
});
