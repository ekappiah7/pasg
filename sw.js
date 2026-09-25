// ===================================================
//  PRAISE SANCTUARY AG — Service Worker
//  Firebase Edition — v1.0
// ===================================================

// Bump the version whenever cached files change so visitors get the update
const STATIC_CACHE = 'psag-static-v2';

// Files to cache for offline use — matches the actual Firebase file structure
const STATIC_FILES = [
  '/',
  '/index.html',
  '/app.html',
  '/public-gallery.html',
  '/styles/site.css',
  '/js/site/content.js',
  '/js/site/site.js',
  '/js/site/live.js',
  '/styles/main.css',
  '/styles/auth.css',
  '/js/firebase-init.js',
  '/js/firebase-client.js',
  '/js/auth.js',
  '/js/app.js',
  '/js/pages/dashboard.js',
  '/js/pages/members.js',
  '/js/pages/offerings.js',
  '/js/pages/all-pages.js',
  '/manifest.json',
  '/assets/icon.svg'
];

// ── INSTALL: cache static assets ──────────────────
self.addEventListener('install', event => {
  console.log('[SW] Installing — Praise Sanctuary AG');
  event.waitUntil(
    caches.open(STATIC_CACHE).then(cache => {
      return cache.addAll(STATIC_FILES).catch(err => {
        console.warn('[SW] Some files failed to cache:', err);
      });
    })
  );
  self.skipWaiting();
});

// ── ACTIVATE: clear old caches ────────────────────
self.addEventListener('activate', event => {
  console.log('[SW] Activating');
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== STATIC_CACHE)
          .map(k => { console.log('[SW] Deleting old cache:', k); return caches.delete(k); })
      )
    )
  );
  self.clients.claim();
});

// ── FETCH: stale-while-revalidate for assets ──────
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip non-GET
  if (event.request.method !== 'GET') return;

  // Firebase APIs — never cache, always network
  if (
    url.hostname.includes('firestore.googleapis.com') ||
    url.hostname.includes('firebase.googleapis.com') ||
    url.hostname.includes('identitytoolkit.googleapis.com') ||
    url.hostname.includes('firebasestorage.googleapis.com') ||
    url.hostname.includes('gstatic.com') // Firebase SDK CDN
  ) {
    event.respondWith(
      fetch(event.request).catch(() =>
        new Response(JSON.stringify({ error: 'Offline — Firebase unavailable' }), {
          headers: { 'Content-Type': 'application/json' }
        })
      )
    );
    return;
  }

  // Static assets — cache first, update in background
  event.respondWith(
    caches.match(event.request).then(cached => {
      const networkFetch = fetch(event.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(STATIC_CACHE).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => null);

      return cached || networkFetch || caches.match('/index.html');
    })
  );
});

// ── BACKGROUND SYNC: offline cash transactions ────
self.addEventListener('sync', event => {
  if (event.tag === 'sync-transactions') {
    event.waitUntil(
      self.clients.matchAll().then(clients =>
        clients.forEach(c => c.postMessage({ type: 'SYNC_TRANSACTIONS' }))
      )
    );
  }
});

// ── PUSH NOTIFICATIONS (ready for future use) ─────
self.addEventListener('push', event => {
  const data = event.data?.json() || {};
  event.waitUntil(
    self.registration.showNotification(data.title || 'Praise Sanctuary AG', {
      body:  data.body || 'New notification',
      icon:  '/assets/icon.svg',
      badge: '/assets/icon.svg',
      data
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/'));
});

console.log('[SW] Praise Sanctuary AG Service Worker loaded — Firebase edition');
