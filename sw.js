const CACHE_NAME = "classsuite-app-v1.0.3";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./zipscan.html",
  "./zxing.min.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    const target = url.pathname.endsWith("zipscan.html") ? "./zipscan.html" : "./index.html";
    event.respondWith(
      caches.match(target).then((cached) => {
        if (cached) {
          fetch(req).then((res) => { if (res && res.ok) caches.open(CACHE_NAME).then((c) => c.put(target, res.clone())); }).catch(() => {});
          return cached;
        }
        return fetch(req).catch(() => caches.match(target));
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (res && res.ok && res.type === "basic") {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
      }
      return res;
    }))
  );
});
