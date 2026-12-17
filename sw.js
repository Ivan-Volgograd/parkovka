const CACHE = 'parkovka-v1';
const ASSETS = ['/index.html', '/manifest.json', '/icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.includes('/api/')) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('/index.html')))
  );
});

self.addEventListener('push', e => {
  let data = {};
  try { data = e.data.json(); } catch (_) { data = {}; }
  e.waitUntil(self.registration.showNotification(data.title || 'Парковка Волгоград', {
    body: data.body || 'Напоминание об оплате парковки',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    vibrate: [200, 100, 200],
    tag: data.tag || 'parkovka',
    data: { url: data.url || '/index.html' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/index.html';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => {
    for (const c of list) if (c.url.includes('index')) return c.focus();
    return self.clients.openWindow(url);
  }));
});
