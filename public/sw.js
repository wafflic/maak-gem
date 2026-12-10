const CACHE_NAME = "maak-gem-v18";
const PRECACHE_URLS = [
  "/",
  "/journey/",
  "/scroll/",
  "/map/",
  "/ask/",
  "/manifest.json",
  "/images/gate2.jpg",
  "/images/gardens.jpg",
  "/images/obelisk.jpg",
  "/images/ramesses.jpg",
  "/images/commercial.jpg",
  "/images/childrens_museum.jpg",
  "/images/special_immersive.jpg",
  "/images/khufu_boat.jpg",
  "/images/staircase.jpg",
  "/images/gallery_1_3.jpg",
  "/images/gallery_4_6.jpg",
  "/images/gallery_7_9.jpg",
  "/images/gallery_10_12.jpg",
  "/images/tutankhamun.jpg",
  "/images/cave_gallery.jpg",
  "/images/cave_02_valley.jpg",
  "/images/cave_03_hathor.jpg",
  "/images/cave_04_alexandria.jpg",
  "/images/glass_lift.jpg",
  "/images/upper_concourse.jpg",
  "/images/khufu_walkway.jpg",
  "/images/tut_portal.jpg",
  "/images/papyrus_texture.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/hmr") || url.pathname.includes("webpack-hmr")) return;

  // Network-first for HTML navigations and Next.js JS/CSS bundles so dev & deploys never serve mismatched chunks, with offline cache fallback
  if (event.request.mode === "navigate" || url.pathname.startsWith("/_next/")) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(event.request, { ignoreSearch: true }).then(
            (cached) =>
              cached ??
              new Response("Offline — open a pre-packed Ma'ak GEM screen.", {
                status: 503,
                headers: { "Content-Type": "text/plain; charset=utf-8" },
              })
          )
        )
    );
    return;
  }

  // Cache-first for static assets & images
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() =>
          cached ??
          new Response("Offline — asset unavailable.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      return cached || networkFetch;
    })
  );
});
