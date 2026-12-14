/* Abre o app mesmo com sinal fraco na loja e recebe os avisos. Os dados vêm sempre do servidor. */
const CASCA = "desafio30-v2";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CASCA).then((c) => c.add("./"))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((n) => n !== CASCA).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/") || url.pathname.includes("painel") || url.pathname.endsWith(".sqlite")) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CASCA).then((k) => k.put("./", c)); } return r; }).catch(() => caches.match("./")));
    return;
  }
  e.respondWith(caches.match(e.request).then((g) => g || fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CASCA).then((k) => k.put(e.request, c)); } return r; })));
});
self.addEventListener("push", (e) => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.titulo || "Desafio 30 Dias", { body: d.texto || "", icon: d.icone || "icones/icone-192.png", badge: "icones/selo-96.png", tag: d.icone ? "pote" : d.titulo || "aviso" }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((l) => (l.length ? l[0].focus() : self.clients.openWindow("./"))));
});
