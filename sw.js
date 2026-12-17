const CACHE = "alkao-devis-v1";
const FICHIERS = ["./", "index.html", "logo-alkao.png", "icone-192.png", "icone-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(FICHIERS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (ks) {
        return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const memeSite = url.origin === self.location.origin;
  const firebaseJs = url.hostname === "www.gstatic.com";
  if (!memeSite && !firebaseJs) return;
  e.respondWith(
    fetch(req)
      .then(function (rep) {
        if (rep && rep.status === 200) {
          const copie = rep.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copie); });
        }
        return rep;
      })
      .catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (r) {
          if (r) return r;
          if (req.mode === "navigate") return caches.match("index.html");
          return Response.error();
        });
      })
  );
});
