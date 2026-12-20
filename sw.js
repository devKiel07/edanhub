self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))).then(()=>clients.claim())));

importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyDOFi04PfQHfjNmPBtFS2PELDCP4HNAgtc',
  authDomain: 'efiehub-ef63a.firebaseapp.com',
  projectId: 'efiehub-ef63a',
  appId: '1:211101336380:web:d967eb47f10f56a1ce1439',
  messagingSenderId: '211101336380'
});

firebase.messaging().onBackgroundMessage(payload => {
  const d = payload.data || {};
  const title = payload.notification?.title || d.title || 'New room on Edanhub';
  self.registration.showNotification(title, {
    body: payload.notification?.body || d.body || 'Tap to view the new listing in Accra.',
    icon: './icon-192.png',
    badge: './icon-192.png',
    data: { url: d.url || './' }
  });
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const client of list) {
      if ('focus' in client) return client.focus();
    }
    return clients.openWindow(event.notification.data?.url || './');
  }));
});
