// NovaFacture — fonctionnement hors connexion. Réseau d'abord (toujours la dernière version), cache en secours.
const CACHE = "novafacture-v1";
const CORE = ["./", "en/", "assets/style.css", "assets/app.js", "assets/pro.js", "assets/config.js", "assets/qrcode.min.js", "assets/icon.svg", "assets/icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return; // ne touche pas Payhip, PayPal, etc.
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then((r) => r || caches.match("./"))));
});
