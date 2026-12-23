// Offline support for Krokly. Bump comes from the page hash, so each build refreshes the cache.
const CACHE = "krokly-eb6677cf07";
const MEDIA_CACHE = "media"; // озвучка й книжки: назви з хешем, тож кеш не стирається з кожним оновленням
const MEDIA = new Set(["b/c-1.53790e65.mp3", "b/c-10.08837ca9.mp3", "b/c-11.89aba038.mp3", "b/c-12.6af482f0.mp3", "b/c-13.cc9cd754.mp3", "b/c-14.bce3dcd0.mp3", "b/c-15.adc8c480.mp3", "b/c-16.1e7cf5cf.mp3", "b/c-17.993b9205.mp3", "b/c-2.11b84caf.mp3", "b/c-3.0f7def2a.mp3", "b/c-4.c99f138a.mp3", "b/c-5.64194f1b.mp3", "b/c-6.8b523d0a.mp3", "b/c-7.4e72a01f.mp3", "b/c-8.09cc24e6.mp3", "b/c-9.2adf69ee.mp3", "b/fw-1.eb9f006b.mp3", "b/fw-10.08dc4d52.mp3", "b/fw-11.7169331d.mp3", "b/fw-12.26ad4643.mp3", "b/fw-13.01bb870e.mp3", "b/fw-14.9511539a.mp3", "b/fw-15.8d774b37.mp3", "b/fw-16.4f34de22.mp3", "b/fw-17.28462f09.mp3", "b/fw-18.8585b22c.mp3", "b/fw-19.e7cb7003.mp3", "b/fw-2.aef0f9e0.mp3", "b/fw-20.6c7fda2c.mp3", "b/fw-21.0be5bd04.mp3", "b/fw-22.36252835.mp3", "b/fw-23.71e81a18.mp3", "b/fw-24.a15605fb.mp3", "b/fw-25.4b937cf4.mp3", "b/fw-26.8cba302d.mp3", "b/fw-27.5d1a9cf8.mp3", "b/fw-28.bf346744.mp3", "b/fw-29.1f1ed83e.mp3", "b/fw-3.63c3fd76.mp3", "b/fw-30.32b95895.mp3", "b/fw-31.38a3610f.mp3", "b/fw-32.e9b26ac8.mp3", "b/fw-33.0c6ab568.mp3", "b/fw-34.8eb80a45.mp3", "b/fw-35.ebe3cc0c.mp3", "b/fw-36.a8556fad.mp3", "b/fw-37.9c8f91e8.mp3", "b/fw-38.11614868.mp3", "b/fw-39.02ae058b.mp3", "b/fw-4.3efeada1.mp3", "b/fw-40.292ed670.mp3", "b/fw-41.caf84b45.mp3", "b/fw-42.e420980b.mp3", "b/fw-43.d8e3f0c6.mp3", "b/fw-44.03d92bb8.mp3", "b/fw-45.87717f8e.mp3", "b/fw-46.6839bef7.mp3", "b/fw-47.c3fa2e33.mp3", "b/fw-48.b3bd36fa.mp3", "b/fw-49.767f502c.mp3", "b/fw-5.651d7603.mp3", "b/fw-50.6b62475c.mp3", "b/fw-51.0c52f322.mp3", "b/fw-52.2a794da5.mp3", "b/fw-53.e3164796.mp3", "b/fw-54.f1138aee.mp3", "b/fw-55.ac855843.mp3", "b/fw-56.a3c1d1d5.mp3", "b/fw-57.9d0dedf0.mp3", "b/fw-58.2788772c.mp3", "b/fw-59.469f7fcb.mp3", "b/fw-6.48ff78f2.mp3", "b/fw-60.396515c8.mp3", "b/fw-61.555eeab1.mp3", "b/fw-62.db3c19b2.mp3", "b/fw-63.28b81cfe.mp3", "b/fw-64.a66e2b63.mp3", "b/fw-65.01402719.mp3", "b/fw-7.3d484c46.mp3", "b/fw-8.59701e96.mp3", "b/fw-9.17039a81.mp3", "b/gA1-1.f7ef0514.mp3", "b/gA1-2.ac1f8dc0.mp3", "b/gA1-3.76e70fe3.mp3", "b/gA1-4.5d1730cb.mp3", "b/gA2-1.1032ae9c.mp3", "b/gA2-2.fac5a1cf.mp3", "b/gA2-3.4621feef.mp3", "b/gA2-4.eef6a99e.mp3", "b/gB1-1.584c6c3a.mp3", "b/gB1-2.01a74f54.mp3", "b/gB1-3.c6ee4ecc.mp3", "b/gB1-4.8a4b8a7c.mp3", "b/gB2-1.a318568c.mp3", "b/gB2-2.8d035607.mp3", "b/gB2-3.39667d6c.mp3", "b/gC1-1.7ced0416.mp3", "b/gC1-2.f11d76b3.mp3", "b/gC1-3.5e0a5623.mp3", "b/pA1-1.91375558.mp3", "b/pA2-1.0aea731e.mp3", "b/pB1-1.78153cac.mp3", "b/pB2-1.795dda78.mp3", "b/pC1-1.8e48c6d2.mp3", "b/sA1-1.c2444af6.mp3", "b/sA1-10.5e418487.mp3", "b/sA1-11.26fc48ac.mp3", "b/sA1-12.8c08964e.mp3", "b/sA1-2.5630cd51.mp3", "b/sA1-3.529688b4.mp3", "b/sA1-4.8193d3d2.mp3", "b/sA1-5.4b1c877e.mp3", "b/sA1-6.f4d9cfb8.mp3", "b/sA1-7.2d98c34a.mp3", "b/sA1-8.2dac541b.mp3", "b/sA1-9.59a880cd.mp3", "b/sA2-1.dc35bc33.mp3", "b/sA2-10.4e7d9228.mp3", "b/sA2-11.e08d4745.mp3", "b/sA2-12.19b6105c.mp3", "b/sA2-13.146cef6d.mp3", "b/sA2-14.d9fc7685.mp3", "b/sA2-15.c5cdb28b.mp3", "b/sA2-16.0f2e70bb.mp3", "b/sA2-17.ee61f88d.mp3", "b/sA2-18.4e0ff204.mp3", "b/sA2-19.9cf85b4a.mp3", "b/sA2-2.56b115ba.mp3", "b/sA2-20.a5ac910b.mp3", "b/sA2-21.3899d689.mp3", "b/sA2-3.0c2a09d1.mp3", "b/sA2-4.fe7a0f8d.mp3", "b/sA2-5.24749535.mp3", "b/sA2-6.e6338e73.mp3", "b/sA2-7.fe836c2c.mp3", "b/sA2-8.3d803bbe.mp3", "b/sA2-9.afef6e37.mp3", "b/sB1-1.bf02557b.mp3", "b/sB1-10.b0616b58.mp3", "b/sB1-11.4fad8a3f.mp3", "b/sB1-12.0a5b1a74.mp3", "b/sB1-13.824eea86.mp3", "b/sB1-14.91c04f2d.mp3", "b/sB1-15.f78ce4e9.mp3", "b/sB1-16.c69a0840.mp3", "b/sB1-2.3b03f135.mp3", "b/sB1-3.958e73dc.mp3", "b/sB1-4.af71afe0.mp3", "b/sB1-5.b13dcbad.mp3", "b/sB1-6.995aa937.mp3", "b/sB1-7.054bea8f.mp3", "b/sB1-8.e16150a4.mp3", "b/sB1-9.d6a9192d.mp3", "b/sB2-1.ccc63731.mp3", "b/sB2-10.8e9b5c69.mp3", "b/sB2-11.5d256002.mp3", "b/sB2-2.8370aa78.mp3", "b/sB2-3.5b9c0f6a.mp3", "b/sB2-4.f26b8987.mp3", "b/sB2-5.f977c105.mp3", "b/sB2-6.afcffd9e.mp3", "b/sB2-7.4ae9ac41.mp3", "b/sB2-8.96216c52.mp3", "b/sB2-9.fe84e5ce.mp3", "b/sC1-1.801eb086.mp3", "b/sC1-2.a23a5292.mp3", "b/sC1-3.27148b29.mp3", "b/sC1-4.e7a1341a.mp3", "b/sC1-5.fcd9da71.mp3", "b/sC1-6.d4d65f15.mp3", "b/sC1-7.cf13a41e.mp3", "b/sC1-8.9a2f6739.mp3", "b/sC1-9.ca6ce71b.mp3", "b/test-1.2645b1af.mp3", "b/wA1-1.250602b3.mp3", "b/wA1-2.f4b94429.mp3", "b/wA1-3.bddf7c40.mp3", "b/wA1-4.77883a89.mp3", "b/wA2-1.bcff4aac.mp3", "b/wA2-2.9c8e67e6.mp3", "b/wA2-3.8d875b94.mp3", "b/wA2-4.5a55f95d.mp3", "b/wA2-5.b0e3da92.mp3", "b/wB1-1.8571162b.mp3", "b/wB1-2.552e10bb.mp3", "b/wB1-3.0dc6ad25.mp3", "b/wB1-4.efe6c785.mp3", "b/wB1-5.aac52f7d.mp3", "b/wB2-1.4ca8e17b.mp3", "b/wB2-2.ccdb553a.mp3", "b/wB2-3.248bd698.mp3", "b/wB2-4.758161e2.mp3", "b/wC1-1.1caf49b5.mp3", "b/wC1-2.3ce9bcd1.mp3", "fb/anne.168fe3f9.json", "fb/anne.dfa56e90.jpg", "fb/carol.0210cb7b.jpg", "fb/carol.80475f8b.json", "fb/dorian.82a5e810.json", "fb/dorian.fac090da.jpg", "fb/dracula.81946070.json", "fb/dracula.c6a03b09.jpg", "fb/frankenstein.0bc12bd1.json", "fb/frankenstein.b9fc139d.jpg", "fb/gatsby.973f1afc.json", "fb/hound.24a55ca3.jpg", "fb/hound.7a70a182.json", "fb/jekyll.37e09e0f.json", "fb/jekyll.7ae78bc8.jpg", "fb/oz.79b09f9f.json", "fb/oz.80fa3f2d.jpg", "fb/pride.5d9a2223.jpg", "fb/pride.c0947d38.json", "fb/sherlock.4f03ea35.json", "fb/sherlock.a1db4c9e.jpg", "fb/treasure.71098c33.jpg", "fb/treasure.b05347c9.json", "fb/wild.3ccdfc9a.jpg", "fb/wild.e28b5030.json", "fb/wonderland.553b7409.json", "fb/wonderland.7380f51a.jpg", "fb/worlds.ad6374a0.jpg", "fb/worlds.c8dd4d25.json"]);
const ASR_CACHE = "asr-46a227bcaf"; // модель розпізнавання: власний кеш, живе між оновленнями, міняється лише з моделлю
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/apple-touch-icon.png", "./icons/favicon-32.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./fonts/FixelDisplay-Bold.woff2", "./fonts/FixelDisplay-ExtraBold.woff2", "./fonts/FixelDisplay-SemiBold.woff2", "./fonts/FixelText-Bold.woff2", "./fonts/FixelText-ExtraBold.woff2", "./fonts/FixelText-Medium.woff2", "./fonts/FixelText-Regular.woff2", "./fonts/FixelText-SemiBold.woff2"];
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
  e.waitUntil(self.registration.showNotification(d.title || "Krokly", { body: d.body || "Кілька хвилин англійської?", icon: "./icons/icon-192.png", badge: "./icons/icon-192.png", tag: "krokly-daily", data: { url: d.url || "./" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope) && "focus" in c) return c.focus();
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
      if (res.ok && /\/(index\.html)?$/.test(url.pathname) && (res.headers.get("content-type") || "").includes("text/html")) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); }
      return res;
    })
      .catch(() => caches.match("./index.html")).then(iso));
    return;
  }
  if (req.headers.has("range")) return;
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
