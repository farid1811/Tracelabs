// TRACE POS service worker: app shell /pos tersedia offline. Data katalog & transaksi ada di IndexedDB (Dexie), bukan di cache ini.
const CACHE = "trace-pos-v2";
const SHELL = ["/pos", "/manifest.webmanifest", "/icon.png", "/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return; // API tidak pernah di-cache
  if (url.pathname.startsWith("/_next/static/") || url.pathname === "/icon.png") {
    // aset ber-hash: cache-first
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })));
    return;
  }
  if (req.mode === "navigate" && (url.pathname === "/pos" || url.pathname === "/kds")) {
    // navigasi kasir: network-first, fallback ke shell terakhir saat offline
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/pos"))),
    );
  }
});
