// Offline support (only active when the site is served over http/https).
// Network first, so every visit gets the latest files together; the cache is only used offline.
// (Serving some files from cache and others fresh can mix two versions of the game.)
const CACHE = "ooo-v11";
const FILES = ["./", "index.html", "style.css", "puzzles.js", "puzzles-pictures.js", "puzzles-words.js", "puzzles-numbers.js", "puzzles-wordplay.js", "puzzles-packs.js", "engine.js", "app.js", "icon.svg", "manifest.webmanifest"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html"))));
});
