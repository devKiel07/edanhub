
const CACHE_NAME = 'edanhub-static-v11';
const CACHE_PREFIX = 'edanhub-static-';
const FALLBACK_PAGE = './index.html';

self.addEventListener('install', event => {
  // Activate the new worker promptly; the page will refresh on controllerchange.
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function cacheResponse(request, response) {
  if (response && response.ok && response.type === 'basic') {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;

  // Only handle ordinary same-origin GET requests.
  // Firebase and other third-party requests remain network-controlled.
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    // Network-first HTML: installed apps get the newest page whenever online.
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-store' });
        return await cacheResponse(FALLBACK_PAGE, response);
      } catch (error) {
        const cache = await caches.open(CACHE_NAME);
        const cached =
          await cache.match(request) ||
          await cache.match(FALLBACK_PAGE);

        return cached || Response.error();
      }
    })());
    return;
  }

  // Static same-origin assets: cache-first for speed.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);

    const refresh = fetch(request)
      .then(response => cacheResponse(request, response))
      .catch(() => null);

    if (cached) {
      event.waitUntil(refresh);
      return cached;
    }

    return (await refresh) || Response.error();
  })());
});
