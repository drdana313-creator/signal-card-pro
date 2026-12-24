const CACHE_VERSION = "v1";  // ← هر بار که کد را تغییر دادید، این را بالا ببرید
const CACHE_NAME = "mycr77-" + CACHE_VERSION;

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(k => k.startsWith("mycr77-") && k !== CACHE_NAME)
        .map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  // network-first: همیشه نسخه‌ی تازه از شبکه بگیر، اگر نشد از کش
  event.respondWith(
    fetch(event.request)
      .then(resp => {
        if (event.request.method === "GET") {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
