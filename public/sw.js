const CACHE = "plan-v2";

self.addEventListener("install", (event) => {
  const base = self.registration.scope.replace(/\/$/, "");
  const assets = [`${base}/`, `${base}/manifest.webmanifest`, `${base}/welcome-hero.jpg`];
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(assets)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetched = fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => cached);
      return cached || fetched;
    }),
  );
});
