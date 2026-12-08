/* We Write Right service worker: works offline after the first visit. */
var CACHE = 'wwr-v2.1.1';
var ASSETS = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-192.png', '/icons/maskable-512.png', '/icons/apple-touch-icon.png', '/spell/spellwords.js', '/spell/spell.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  var url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.indexOf('/updates/') === 0) return;            // app word-list feed: always from the network
  if (url.pathname.indexOf('/get/') === 0) return;                // app download page and file: always from the network
  var isPage = req.mode === 'navigate';
  if (isPage && url.pathname !== '/' && url.pathname !== '/index.html') return; // other pages (privacy) load normally
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(isPage ? '/index.html' : req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') c.put(isPage ? '/index.html' : req, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
