// speakLive: Yesna вголос говорить будь-яку нову репліку природним голосом просто на телефоні.
//   const V = createVoiceLive({ base, lib, worker, ctx: () => actx, fallback: (text, rate, done) => deviceSay(text, rate, done) });
//   await V.install(p => смужка(p));                      // ~6 МБ, ЛИШЕ коли людина попросила
//   const c = V.speakLive(text, { rate, onStart, onEnd }); c.stop();
// Поки голос не встановлено, не завантажився чи мовчить довше WAIT_MS, говорить fallback (наступний голос). onEnd приходить рівно раз; після stop() не приходить.
// model: "heart" — головний голос; "grace" — запасний (Kitten 2 Nano, голос Grace), ще 18 МБ. wait — скільки чекати першого звуку
export function createVoiceLive({ base, lib, worker, ctx, fallback, model = "heart", wait = 9000, mb = 6.1, cache = "voice-" + model + "-1" }) {
  const FILES = [model + "/config.json", model + "/onnx/model.onnx", "lexicon.txt", "vocab.json"].concat(model === "grace" ? ["grace/style.bin"] : []), WAIT_MS = wait;
  base = new URL(base, location.href).href; lib = new URL(lib, location.href).href;
  let W = null, ready = null, id = 0, now = null; const jobs = new Map();
  const installed = async () => { try { const C = await caches.open(cache); return (await Promise.all(FILES.map(f => C.match(base + f)))).every(Boolean); } catch (e) { return false; } };
  async function install(progress) {
    const C = await caches.open(cache), R = []; let all = 0, got = 0;
    for (const f of FILES) if (!await C.match(base + f)) { const r = await fetch(base + f); if (!r.ok) throw Error(f + " " + r.status); if (!r.headers.get("content-encoding")) all += +r.headers.get("content-length") || 0; R.push([f, r]); }
    all = Math.max(all, mb * 1e6 * R.length / FILES.length);
    for (const [f, r] of R) { const parts = [], rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; progress && progress(Math.min(.99, got / all)); }
      await C.put(base + f, new Response(new Blob(parts), { headers: { "content-type": f.endsWith("json") ? "application/json" : "application/octet-stream" } })); }
    progress && progress(1); return warm();
  }
  const remove = async () => { unload(); await caches.delete(cache); };
  function unload() { if (W) W.terminate(); W = null; ready = null; for (const j of [...jobs.values()]) j.fail("вивантажено"); jobs.clear(); }
  // модель у пам'ять: кликати, коли відкрили розмову; unload() — коли вийшли
  function warm() {
    return ready ||= (async () => {
      if (!await installed()) throw Error("голос не встановлено");
      W = new Worker(worker, { type: "module" });
      W.onerror = e => { for (const j of [...jobs.values()]) j.fail(e.message || "worker"); };
      W.onmessage = ({ data: m }) => { const j = jobs.get(m.id); if (!j) return; if (m.err) j.fail(m.err); else if (m.y) j.chunk(m.y); else j.done(); };
      await new Promise((ok, no) => { const k = ++id; jobs.set(k, { done() { jobs.delete(k); ok(); }, fail(e) { jobs.delete(k); no(Error(e)); } }); W.postMessage({ id: k, do: "load", base, lib, cache, model }); });
    })().catch(e => { if (W) W.terminate(); W = null; ready = null; throw e; });
  }
  function speakLive(text, { rate = 1, onStart, onEnd } = {}) {
    if (now) now.stop();
    const k = ++id, A = ctx(); let over = false, live = false, fin = false, at = 0, inner = null, t = 0; const src = new Set();
    const finish = () => { if (over) return; over = true; clearTimeout(t); jobs.delete(k); if (now === c) now = null; onEnd && onEnd(); };
    const start = () => { if (!live) { live = true; clearTimeout(t); c.live = !inner; onStart && onStart(); } };
    // запасний голос: лише якщо наш ще не прозвучав, інакше репліка почалась би спочатку
    const spare = why => { if (over || inner) return; if (live) { fin = true; if (!src.size) finish(); return; } c.why = why; jobs.delete(k); if (W) W.postMessage({ do: "stop", id: k }); inner = fallback(text, rate, finish); start(); };
    const c = { live: null, why: "", stop() { if (over) return; over = true; clearTimeout(t); jobs.delete(k); if (W) W.postMessage({ do: "stop", id: k }); for (const s of src) { s.onended = null; try { s.stop(); } catch (e) {} } src.clear(); if (inner && inner.stop) inner.stop(); if (now === c) now = null; } };
    now = c; t = setTimeout(() => spare("довго"), WAIT_MS);
    jobs.set(k, {
      chunk(y) {
        if (over || inner || !y.length) return;
        const b = A.createBuffer(1, y.length, 24000); b.copyToChannel(y, 0); const s = A.createBufferSource(); s.buffer = b; s.connect(A.destination);
        at = Math.max(at, A.currentTime + .03); s.start(at); at += b.duration; src.add(s); start();
        s.onended = () => { src.delete(s); if (fin && !src.size) finish(); };
      },
      done() { fin = true; jobs.delete(k); if (!src.size) live ? finish() : spare("порожньо"); }, fail: spare
    });
    if (!A) spare("немає звуку");
    else { if (A.state !== "running") A.resume().catch(() => {}); (ready || Promise.reject(Error("не завантажено"))).then(() => { if (!over && !inner) W.postMessage({ id: k, do: "say", text, speed: rate }); }, e => spare(e.message)); }
    return c;
  }
  return { installed, install, remove, warm, unload, speakLive };
}
