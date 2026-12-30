// Offline support for Yesna. Bump comes from the page hash, so each build refreshes the cache.
const CACHE = "krokly-9f0fcd78c3";
const MEDIA_CACHE = "media"; // озвучка й книжки: назви з хешем, тож кеш не стирається з кожним оновленням
const MEDIA = new Set(["b/bs-1.571c56ac.mp3", "b/bs-2.e89e164e.mp3", "b/c-1.cd23262b.mp3", "b/c-10.e0a9069e.mp3", "b/c-11.18f79fa4.mp3", "b/c-12.7ad9fda3.mp3", "b/c-13.d73d63fa.mp3", "b/c-14.0e85906d.mp3", "b/c-15.2c9a48da.mp3", "b/c-16.f32cd5a5.mp3", "b/c-17.676f3e62.mp3", "b/c-18.bd4daf19.mp3", "b/c-19.d78fb946.mp3", "b/c-2.d60c3344.mp3", "b/c-20.73dd7275.mp3", "b/c-21.0badba82.mp3", "b/c-22.4883ef87.mp3", "b/c-23.724ecdc0.mp3", "b/c-24.0ad79314.mp3", "b/c-25.61382fbb.mp3", "b/c-26.6335faa9.mp3", "b/c-27.0804b6f7.mp3", "b/c-3.bf6f5859.mp3", "b/c-4.797c0eae.mp3", "b/c-5.5a83c663.mp3", "b/c-6.7ffbf875.mp3", "b/c-7.75d11ced.mp3", "b/c-8.766d616c.mp3", "b/c-9.bbe40d09.mp3", "b/fw-1.e1271937.mp3", "b/fw-10.08dc4d52.mp3", "b/fw-11.e234b497.mp3", "b/fw-12.ab2c6796.mp3", "b/fw-13.5eaa8834.mp3", "b/fw-14.07445c41.mp3", "b/fw-15.0dee6205.mp3", "b/fw-16.2b2adc24.mp3", "b/fw-17.82fb1fc9.mp3", "b/fw-18.7c76e7c8.mp3", "b/fw-19.571cf871.mp3", "b/fw-2.bc6a1668.mp3", "b/fw-20.6a88264d.mp3", "b/fw-21.b4394a06.mp3", "b/fw-22.92234a85.mp3", "b/fw-23.71e81a18.mp3", "b/fw-24.51ef7ade.mp3", "b/fw-25.6bb5f5ab.mp3", "b/fw-26.c480260d.mp3", "b/fw-27.f9b24553.mp3", "b/fw-28.4434f096.mp3", "b/fw-29.4ef33236.mp3", "b/fw-3.59f90511.mp3", "b/fw-30.fe3b8a50.mp3", "b/fw-31.ba0dfa9b.mp3", "b/fw-32.60ce37dc.mp3", "b/fw-33.0c6ab568.mp3", "b/fw-34.29f217ff.mp3", "b/fw-35.492743d7.mp3", "b/fw-36.a8556fad.mp3", "b/fw-37.9c8f91e8.mp3", "b/fw-38.fafb0427.mp3", "b/fw-39.25f1ad9c.mp3", "b/fw-4.3efeada1.mp3", "b/fw-40.292ed670.mp3", "b/fw-41.caf84b45.mp3", "b/fw-42.e68ed3bd.mp3", "b/fw-43.1beac956.mp3", "b/fw-44.43476f27.mp3", "b/fw-45.ae474226.mp3", "b/fw-46.0311d232.mp3", "b/fw-47.f29e5177.mp3", "b/fw-48.49ba2b90.mp3", "b/fw-49.c6753486.mp3", "b/fw-5.763cca97.mp3", "b/fw-50.95987e7c.mp3", "b/fw-51.06d8fd75.mp3", "b/fw-52.8b849cf4.mp3", "b/fw-53.caf5bae3.mp3", "b/fw-54.ce53999f.mp3", "b/fw-55.ac855843.mp3", "b/fw-56.17abf8ee.mp3", "b/fw-57.922d6fc3.mp3", "b/fw-58.2788772c.mp3", "b/fw-59.864ea4ea.mp3", "b/fw-6.98edf9ec.mp3", "b/fw-60.5150741c.mp3", "b/fw-61.754349fa.mp3", "b/fw-62.cc398da8.mp3", "b/fw-63.28b81cfe.mp3", "b/fw-64.d74ee1b1.mp3", "b/fw-65.25ec5fdf.mp3", "b/fw-7.bad06a60.mp3", "b/fw-8.c402aa8d.mp3", "b/fw-9.e745fcb9.mp3", "b/gA1-1.9f47d2f8.mp3", "b/gA1-2.8a9d677c.mp3", "b/gA1-3.38025c3f.mp3", "b/gA1-4.998c7595.mp3", "b/gA2-1.34b4031e.mp3", "b/gA2-2.5028fd1f.mp3", "b/gA2-3.6b6c330b.mp3", "b/gA2-4.93dae90e.mp3", "b/gB1-1.659020c1.mp3", "b/gB1-2.86d18823.mp3", "b/gB1-3.dfcc53a9.mp3", "b/gB1-4.5c2508ed.mp3", "b/gB2-1.4301bc4b.mp3", "b/gB2-2.739de1e9.mp3", "b/gB2-3.3c223019.mp3", "b/gC1-1.161d83a5.mp3", "b/gC1-2.9bd23037.mp3", "b/gC1-3.3da5bf3a.mp3", "b/pA1-1.b0d01d3b.mp3", "b/pA2-1.0aea731e.mp3", "b/pB1-1.14e64444.mp3", "b/pB2-1.17fc6539.mp3", "b/pC1-1.16888f63.mp3", "b/sA1-1.ed48e7d4.mp3", "b/sA1-10.5e418487.mp3", "b/sA1-11.26fc48ac.mp3", "b/sA1-12.8c08964e.mp3", "b/sA1-2.35b1cc9f.mp3", "b/sA1-3.298cc685.mp3", "b/sA1-4.8c7ec58a.mp3", "b/sA1-5.ccb67bc8.mp3", "b/sA1-6.add93116.mp3", "b/sA1-7.b6d2c6e2.mp3", "b/sA1-8.661082f7.mp3", "b/sA1-9.59a880cd.mp3", "b/sA2-1.118d0d2a.mp3", "b/sA2-10.cd2ef2e4.mp3", "b/sA2-11.f15c6746.mp3", "b/sA2-12.4747737d.mp3", "b/sA2-13.228acef0.mp3", "b/sA2-14.7cf6fcd2.mp3", "b/sA2-15.4fd38fe7.mp3", "b/sA2-16.0f2e70bb.mp3", "b/sA2-17.ee61f88d.mp3", "b/sA2-18.9d6fa151.mp3", "b/sA2-19.9e81d2f3.mp3", "b/sA2-2.03f33fad.mp3", "b/sA2-20.0ee2f43b.mp3", "b/sA2-21.3899d689.mp3", "b/sA2-3.e9fc4725.mp3", "b/sA2-4.7d52950e.mp3", "b/sA2-5.e0b44f88.mp3", "b/sA2-6.e6338e73.mp3", "b/sA2-7.b42bf749.mp3", "b/sA2-8.a83c3f4b.mp3", "b/sA2-9.931d87a1.mp3", "b/sB1-1.b34e2301.mp3", "b/sB1-10.a2eee1e7.mp3", "b/sB1-11.683417d9.mp3", "b/sB1-12.4efac42e.mp3", "b/sB1-13.98a51dc3.mp3", "b/sB1-14.0e79bc3c.mp3", "b/sB1-15.4bb38795.mp3", "b/sB1-16.6a02aceb.mp3", "b/sB1-2.b83ba9f5.mp3", "b/sB1-3.a7cf6e2d.mp3", "b/sB1-4.3eab34e1.mp3", "b/sB1-5.027be5f2.mp3", "b/sB1-6.3a8e8c34.mp3", "b/sB1-7.054bea8f.mp3", "b/sB1-8.89e96ba4.mp3", "b/sB1-9.61e55252.mp3", "b/sB2-1.73e30252.mp3", "b/sB2-10.003488a4.mp3", "b/sB2-11.5d256002.mp3", "b/sB2-2.8370aa78.mp3", "b/sB2-3.a054e065.mp3", "b/sB2-4.3510a562.mp3", "b/sB2-5.058d6c60.mp3", "b/sB2-6.107c7985.mp3", "b/sB2-7.4ae9ac41.mp3", "b/sB2-8.eb7aa8e7.mp3", "b/sB2-9.d1367c4d.mp3", "b/sC1-1.cf5cd412.mp3", "b/sC1-2.884fa9f6.mp3", "b/sC1-3.45b659e4.mp3", "b/sC1-4.54384d03.mp3", "b/sC1-5.8a9ed4c0.mp3", "b/sC1-6.b715ea31.mp3", "b/sC1-7.bfd6ed11.mp3", "b/sC1-8.9a2f6739.mp3", "b/sC1-9.ca6ce71b.mp3", "b/test-1.592a42f2.mp3", "b/wA1-1.fa275f78.mp3", "b/wA1-2.49366c40.mp3", "b/wA1-3.a5ded98e.mp3", "b/wA1-4.26fc5681.mp3", "b/wA1-5.1f839a6f.mp3", "b/wA2-1.7d9d18a3.mp3", "b/wA2-2.9c8e67e6.mp3", "b/wA2-3.ae3f84af.mp3", "b/wA2-4.916ecfdc.mp3", "b/wA2-5.ad3cfc79.mp3", "b/wA2-6.7cdcf5f0.mp3", "b/wA2-7.7ec23bf0.mp3", "b/wA2-8.bff0929f.mp3", "b/wB1-1.b2c8d28f.mp3", "b/wB1-10.955c373b.mp3", "b/wB1-2.a1cdba31.mp3", "b/wB1-3.360f34d0.mp3", "b/wB1-4.efe6c785.mp3", "b/wB1-5.2bdef7de.mp3", "b/wB1-6.592331c2.mp3", "b/wB1-7.de4e6228.mp3", "b/wB1-8.c7788892.mp3", "b/wB1-9.22cc03ee.mp3", "b/wB2-1.d395e27b.mp3", "b/wB2-2.f0de0c6f.mp3", "b/wB2-3.2db66bef.mp3", "b/wB2-4.fe8eff60.mp3", "b/wB2-5.c38801cd.mp3", "b/wB2-6.786a7c68.mp3", "b/wB2-7.753d0449.mp3", "b/wB2-8.97677f67.mp3", "b/wB2-9.b73d589f.mp3", "b/wC1-1.4018c2ad.mp3", "b/wC1-2.75b472d3.mp3", "b/wC1-3.68974ad2.mp3", "fb/anne.b4cbb9c7.json", "fb/anne.dfa56e90.jpg", "fb/carol.0210cb7b.jpg", "fb/carol.8d8bbc47.json", "fb/dorian.85e1b2e1.json", "fb/dorian.fac090da.jpg", "fb/dracula.a2c2b097.json", "fb/dracula.c6a03b09.jpg", "fb/frankenstein.3bb70f48.json", "fb/frankenstein.b9fc139d.jpg", "fb/gatsby.d04f109c.json", "fb/hound.0653c8b1.json", "fb/hound.24a55ca3.jpg", "fb/jekyll.5ecb25de.json", "fb/jekyll.7ae78bc8.jpg", "fb/oz.7966cbc0.json", "fb/oz.80fa3f2d.jpg", "fb/pride.0ce7ba2d.json", "fb/pride.5d9a2223.jpg", "fb/say-prior.287af5c3.json", "fb/sherlock.0dd1d471.json", "fb/sherlock.a1db4c9e.jpg", "fb/sound-near.b7fad3e0.json", "fb/treasure.71098c33.jpg", "fb/treasure.a79acab2.json", "fb/wild.253391a2.json", "fb/wild.3ccdfc9a.jpg", "fb/wonderland.47c0b135.json", "fb/wonderland.7380f51a.jpg", "fb/worlds.ad6374a0.jpg", "fb/worlds.d485db1d.json"]);
const ASR_CACHE = "asr-46a227bcaf"; // модель розпізнавання: власний кеш, живе між оновленнями, міняється лише з моделлю
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/apple-touch-icon.png", "./icons/badge-96.png", "./icons/favicon-32.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./fonts/FixelDisplay-Bold.woff2", "./fonts/FixelDisplay-ExtraBold.woff2", "./fonts/FixelDisplay-SemiBold.woff2", "./fonts/FixelText-Bold.woff2", "./fonts/FixelText-ExtraBold.woff2", "./fonts/FixelText-Medium.woff2", "./fonts/FixelText-Regular.woff2", "./fonts/FixelText-SemiBold.woff2"];
// Ізоляція сторінки (COOP/COEP). GitHub Pages таких заголовків не ставить, тож їх додає service worker.
// З ними браузер дає SharedArrayBuffer, і розпізнавання мовлення на телефоні рахує кількома потоками, а не одним.
// Сторінка нічого не вбудовує з інших сайтів, тож require-corp нічого не ламає.
function mediaName(u) { const m = new URL(u).pathname.match(/\/((?:b|fb)\/[^/]+)$/); return m ? m[1] : null; }
function iso(res) {
  if (!res || !res.status || res.type === "opaque" || res.type === "opaqueredirect") return res;
  const h = new Headers(res.headers);
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set("Cross-Origin-Embedder-Policy", "require-corp");
  h.set("Cross-Origin-Resource-Policy", "same-origin");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
self.addEventListener("install", e => {
  // cache: "reload" — не брати сторінку з HTTP-кешу браузера (GitHub Pages дає max-age=600)
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith("krokly-") && k !== CACHE) || (k.startsWith("asr-") && k !== ASR_CACHE)).map(k => caches.delete(k))))
    .then(() => caches.open(MEDIA_CACHE)).then(c => c.keys().then(reqs => Promise.all(reqs.filter(r => !MEDIA.has(mediaName(r.url))).map(r => c.delete(r)))))
    .catch(() => {}).then(() => self.clients.claim()));
});
// щоденне нагадування з asr-worker (push.js): показуємо, а дотик відкриває застосунок
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Yesna", { body: d.body || "Сьогодні ще ні? Пересунь на yes.", icon: "./icons/icon-192.png", badge: "./icons/badge-96.png", tag: "krokly-daily", data: { url: d.url || "./" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope) && "focus" in c) { if (url.includes("yes=1")) c.postMessage({ yes: 1 }); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/version.json")) return; // always straight from the network
  if (req.mode === "navigate") {
    // fresh page when online (no-cache: always revalidate, so an update shows on the next open), cached page when offline;
    // only the app page itself is kept as the offline copy (a reminder .ics also arrives as a navigation)
    e.respondWith(fetch(req.url, { cache: "no-cache" }).then(res => {
      if (res.ok && /^(index\.html)?$/.test(url.pathname.slice(new URL("./", self.location).pathname.length)) && (res.headers.get("content-type") || "").includes("text/html")) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); }
      return res;
    })
      .catch(() => caches.match("./index.html")).then(iso));
    return;
  }
  if (req.headers.has("range")) return;
  if (url.pathname.includes("/tts/voice/")) return; // голос лежить у власному кеші voice-…, удруге не зберігаємо
  if (url.pathname.includes("/asr/") && !url.pathname.endsWith("/worker.js")) {
    e.respondWith(caches.open(ASR_CACHE).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok && res.status === 200) c.put(req, res.clone());
      return res;
    }))).then(iso));
    return;
  }
  const media = MEDIA.has(mediaName(req.url));
  e.respondWith(caches.match(req, { ignoreSearch: media }).then(hit => hit || fetch(req).then(res => {
    if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(media ? MEDIA_CACHE : CACHE).then(c => c.put(req, copy)); }
    return res;
  })).then(iso));
});
