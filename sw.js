/** sw.js - Service Worker PWA LMS TERPADU (network-first untuk app shell, bypass penuh untuk API GAS). */
var CACHE_NAME = 'lms-pwa-v20';
var CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=20',
  './js/config.js?v=20',
  './js/cfg.js?v=20',
  './js/icons.js?v=20',
  './js/api.js?v=20',
  './js/ui.js?v=20',
  './js/store.js?v=20',
  './js/pages-dash.js?v=20',
  './js/pages-kelas.js?v=20',
  './js/pages-kuis.js?v=20',
  './js/pages-presensi.js?v=20',
  './js/pages-nilai.js?v=20',
  './js/pages-notif.js?v=20',
  './js/pages-admin.js?v=20',
  './js/pages-peserta.js?v=20',
  './js/app.js?v=20',
  './assets/favicon.svg',
  './assets/favicon-32.png',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/login-bg.jpg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (c) { return c.addAll(CORE_ASSETS); })
      .catch(function () { })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  // Jangan pernah intercept permintaan lintas-domain (Google Apps Script API, Google Fonts, PDF.js CDN)
  if (url.origin !== self.location.origin) return;

  // Aset gambar/ikon: cache-first (ignoreSearch agar cache-busting ?v= tetap hit offline)
  if (url.pathname.indexOf('/assets/') > -1) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
          }
          return res;
        });
      })
    );
    return;
  }

  // HTML, CSS, JS, Manifest: network-first agar pembaruan Vercel langsung tampil, fallback cache saat offline
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined);
      });
    })
  );
});
