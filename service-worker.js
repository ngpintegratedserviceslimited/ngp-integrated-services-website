const CACHE_NAME = "ngp-app-v4";
const CORE_URLS = ["/", "/manifest.json", "/assets/img/logo.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    const url = new URL(event.request.url);
    const isHomePage = url.pathname === "/" || url.pathname === "/index.html";

    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Only the actual homepage may ever populate the offline homepage cache.
          // Service pages must never overwrite the cached root document.
          if (isHomePage && response.ok && response.type !== "opaque") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("/", copy));
          }
          return response;
        })
        .catch(async () => {
          // The homepage may use its own cached copy while offline. Never return
          // the homepage as a substitute for a different service or content route.
          if (isHomePage) return (await caches.match("/")) || Response.error();
          return (await caches.match(event.request)) || Response.error();
        })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
