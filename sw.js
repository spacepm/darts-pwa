// Darts service worker – všetko z precache, offline-first. Verzia sa mení pri každom builde.
const VERSION = "d21cc7a139";
const CACHE = "darts-pwa-" + VERSION;
const ASSETS = ["./","./index.html","./app.js","./app.css","./manifest.webmanifest","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png"];
self.addEventListener("install", (e) => {
  // cache:"reload" obíde HTTP cache prehliadača/hostingu, aby sa do novej verzie nedostali staré súbory
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ASSETS.map((u) => c.add(new Request(u, { cache: "reload" }))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("darts-pwa-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;                 // POST do Apps Script ide vždy priamo na sieť
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;  // cudzie domény neriešime
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (req.mode === "navigate") {
      return (await c.match("./index.html")) || fetch(req);
    }
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req); } catch (err) { return new Response("", { status: 504 }); }
  })());
});
