const CACHE = 'parkovka-v1';
const ASSETS = ['/index.html', '/manifest.json', '/icons/icon-192.png'];

self.addEventListener('install'parkovka-static-v2'activate'parkovka-static-v2'fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.includes('/api/'parkovka-static-v2'/index.html')))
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
