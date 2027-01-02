/* GoFit service worker: works offline after the first visit.
   Bump VERSION whenever you upload a new index.html so phones refresh the cache. */
const VERSION = "gofit-v117-public-website";
const CORE = [
  "js/coach.css?v=99", "js/coach.js?v=101-fab","js/voice-ui.js?v=12","js/voice-ui.css?v=11",
  "./",
  "index.html",
  "manifest.webmanifest",
  "icons/GoFitLoadingSequence.gif?v=90",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => /^gofit-v[0-9]/.test(k) && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function timeout(ms) {
  return new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\/js\/voice\/base-q5\.bin(?:\.part-\d{2})?$/.test(url.pathname)) return;
  if (url.pathname.includes("/js/voice/")) {
    event.respondWith(caches.open(VERSION).then(async c=>{
      const saved=await c.match(req);
      if(saved)return saved;
      const res=await fetch(req);
      if(res.ok)await c.put(req,res.clone());
      return res;
    }));
    return;
  }
  if (url.pathname.endsWith("/studio.html")) return;
  // Public marketing assets and discovery files must never be returned stale by the app cache.
  if (/\/files\/marketing\//.test(url.pathname) || /\/(robots\.txt|sitemap\.xml)$/.test(url.pathname)) return;

  // Opening the app: try the network briefly so updates arrive, otherwise use the saved copy.
  if (req.mode === "navigate") {
    const base = new URL(self.registration.scope).pathname;
    if (url.pathname !== base && url.pathname !== base+"index.html" && url.pathname !== base.slice(0,-1)) return;
    event.respondWith(
      Promise.race([fetch(req), timeout(4000)])
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put("index.html", copy));
          }
          return res;
        })
        .catch(() =>
          caches.match("index.html").then((r) => r || caches.match("./")).then((r) => r || Response.error())
        )
    );
    return;
  }

  // JS modules: network-first so viewer/app code updates arrive immediately,
  // with the saved copy as offline fallback.
  if (url.pathname.includes("/js/")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || Response.error()))
    );
    return;
  }

  // Everything else (icons, manifest): serve the saved copy and refresh it in the background.
  event.respondWith(
    caches.match(req).then((cached) => {
      const fresh = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
