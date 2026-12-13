/* ============================================================
   Personal Life Bible — Service Worker
   Cache-first for app shell, network-first for JSON data.
   ============================================================ */
'use strict';

const CACHE_NAME = 'plb-v1';
const APP_SHELL = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/highlight.js',
  './icon.svg',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'
];

// Install: cache the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
});

// Fetch: cache-first for shell, network-first for data JSON
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // App shell: cache-first
  if (APP_SHELL.includes(url.pathname) || url.pathname === '/') {
    event.respondWith(
      caches.match(event.request).then((cached) =>
        cached || fetch(event.request)
      )
    );
    return;
  }

  // Data JSON: network-first, fall back to cache
  if (url.pathname.startsWith('./data/') || url.pathname.startsWith('/data/')) {
    event.respondWith(
      fetch(event.request).then((networkResp) => {
        const clone = networkResp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return networkResp;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  // Everything else: network-first
  event.respondWith(fetch(event.request));
});