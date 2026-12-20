const C='efiehub-v12',S=['./','./index.html','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon.png','./manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(S.map(u=>c.add(u)))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
const r=e.request;
if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
const save=x=>{if(x&&x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x};
if(r.mode==='navigate'){
const cachedPage=caches.match(r).then(m=>m||caches.match('./index.html'));
const net=fetch(r).then(save).catch(()=>cachedPage.then(m=>m||Response.error()));
e.waitUntil(net.catch(()=>{}));
e.respondWith(cachedPage.then(m=>m||net));
return}
if(/\.(png|jpe?g|webp|svg|ico|webmanifest)$/i.test(new URL(r.url).pathname)){
e.respondWith(caches.match(r).then(cached=>{const net=fetch(r).then(save).catch(()=>cached||Response.error());return cached||net}));
return}
e.respondWith(fetch(r).then(save).catch(()=>caches.match(r).then(m=>m||Response.error())))
});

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
