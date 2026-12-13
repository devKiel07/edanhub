const C='efiehub-v5',S=['./','./index.html','./logo.png','./icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(S)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(r,y));return x}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))))});

const FB_CDN = 'https://www.' + 'https://gstatic.com';
importScripts(FB_CDN + 'firebase-app-compat.js');
importScripts(FB_CDN + 'firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyDOFi04PfQHfjNmPBtFS2PELDCP4HNAgtc",
  authDomain: "https://firebaseapp.com",
  projectId: "efiehub-ef63a",
  appId: "1:211101336380:web:d967eb47f10f56a1ce1439"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'New room on Edanhub';
  const options = {
    body: payload.notification?.body || 'Tap to view the new listing in Accra.',
    icon: './icon-192.png',
    badge: './icon-192.png',
    data: { url: './' }
  };
  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      return clients.openWindow(event.notification.data?.url || './');
    })
  );
});
