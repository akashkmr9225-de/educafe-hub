const CACHE = "educafe-hub-v5"; // bumped 2 Jan 2027: 16-tool counts, never serve stale homepage
const CORE = ["/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png"]; // HTML is never precached

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    // Network-only for HTML: latest deployed page or nothing stale.
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  const cacheable =
    url.pathname.startsWith("/_next/static/") ||
    /^\/(icon-192\.png|icon-512\.png|apple-touch-icon\.png|favicon[^/]*|manifest\.webmanifest|logo-160\.webp)$/.test(
      url.pathname
    );
  if (!cacheable) return;

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
    )
  );
});
