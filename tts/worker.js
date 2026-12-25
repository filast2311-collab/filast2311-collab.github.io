// Живий голос Yesna: Heart (mesm-tts v2f, учень голосу af_heart з Kokoro) у фоновому потоці, лише процесор, один потік.
// Бібліотека та сама, що й для розпізнавання (asr/lib), другої копії onnxruntime немає. Файли бере з кешу, який
// наповнює voice_live.js на прохання людини; сам нічого з мережі не качає.
let S = null, Tensor = null, G = null, stopAt = 0, V = null; // V — вектори голосу Grace (лише для Kitten)
const GAIN = 10 ** (2.4 / 20); // рівень гучності голосу з voices.json авторів
async function load({ lib, base, cache, model = "heart" }) {
  if (S) return;
  const [T, g] = await Promise.all([import(lib + "transformers.min.js"), import("./g2p.js")]), { env, AutoModel } = T, C = await caches.open(cache);
  const get = async u => { const r = await C.match(new URL(String(u), location.href).href); if (!r) throw Error("немає в кеші: " + u); return r; };
  env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = new URL(base).pathname; env.useBrowserCache = false; env.useWasmCache = false;
  env.useCustomCache = true; env.customCache = { match: async u => C.match(new URL(String(u), location.href).href), put: async () => {} };
  const w = env.backends.onnx.wasm; w.wasmPaths = { mjs: lib + "ort-wasm-simd-threaded.mjs", wasm: lib + "ort-wasm-simd-threaded.wasm" }; w.numThreads = 1; w.proxy = false;
  g.loadLexicon(await (await get(base + "lexicon.txt")).text()); G = { ...g, vocab: await (await get(base + "vocab.json")).json() };
  // "disabled": ваги розпаковуються під час кожного речення, а не наперед. Трохи повільніше, зате 40 МБ пам'яті замість 317 (dev/mem3.js)
  const m = await AutoModel.from_pretrained(model, { local_files_only: true, dtype: "fp32", device: "wasm", session_options: { graphOptimizationLevel: "disabled" } });
  Tensor = T.Tensor; S = Object.values(m.sessions)[0]; if (model === "grace") V = new Float32Array(await (await get(base + "grace/style.bin")).arrayBuffer());
  await say("hˈI.", 1, true); // розігрів: перша справжня репліка не чекає
}
async function say(ph, speed, first) {
  const ids = [0]; for (const c of ph) if (G.vocab[c] !== undefined) ids.push(G.vocab[c]); if (V) ids.push(10); ids.push(0); if (ids.length < (V ? 4 : 3)) return new Float32Array(0);
  if (V) return kitten(ids, speed, first);
  const o = await S.run({ input_ids: new Tensor("int64", BigInt64Array.from(ids.slice(0, 512).map(BigInt)), [1, Math.min(512, ids.length)]).ort_tensor, speed: new Tensor("float32", new Float32Array([speed]), [1]).ort_tensor });
  const y = Float32Array.from(o[S.outputNames[0]].data); for (let i = 0; i < y.length; i++) { const v = y[i] * GAIN; y[i] = v > .98 ? .98 : v < -.98 ? -.98 : v; }
  return y;
}
// Kitten 2 Nano: потрібен ще вектор голосу за довжиною репліки; друга відповідь моделі — тривалості звуків, за ними зрізаємо тишу по краях
async function kitten(ids, speed, first) {
  const n = V.length / 256, k = Math.min(ids.length - 1, n - 1), T = (t, d, s) => new Tensor(t, d, s).ort_tensor;
  const o = await S.run({ input_ids: T("int64", BigInt64Array.from(ids.slice(0, 512).map(BigInt)), [1, Math.min(512, ids.length)]), style: T("float32", V.slice(k * 256, k * 256 + 256), [1, 256]), speed: T("float32", new Float32Array([speed]), [1]) });
  const w = Float32Array.from(o[S.outputNames[0]].data), d = o[S.outputNames[1]].data, tot = d.reduce((a, b) => a + Number(b), 0), sp = Math.max(1, Math.round(w.length / tot));
  return w.slice(first ? 0 : Math.max(0, Number(d[0]) - 1) * sp, w.length - Math.max(0, Number(d[d.length - 1]) - 1) * sp).map(x => Math.max(-.98, Math.min(.98, x)));
}
// дуже довге речення ріжемо на комах, щоб перший звук не чекав і не вилізти за 512 звуків
function cut(p) { const out = []; while (p.length > 220) { const k = Math.max(...[", ", "; ", ": ", "— "].map(x => p.lastIndexOf(x, 200))); const at = k > 40 ? k + 1 : p.lastIndexOf(" ", 200); out.push(p.slice(0, at)); p = p.slice(at).trim(); } out.push(p); return out; }
let q = Promise.resolve();
onmessage = ({ data: m }) => {
  if (m.do === "stop") { stopAt = m.id; return; }
  q = q.then(async () => {
    try {
      if (m.do === "load") { await load(m); return postMessage({ id: m.id, ok: 1 }); }
      const L = G.sentences(m.text).flatMap(s => cut(G.g2p(s))).filter(Boolean);
      for (let i = 0; i < L.length && stopAt < m.id; i++) { const y = await say(L[i], m.speed || 1, !i); await new Promise(r => setTimeout(r)); if (stopAt < m.id) postMessage({ id: m.id, y }, [y.buffer]); }
      postMessage({ id: m.id, end: 1 });
    } catch (e) { postMessage({ id: m.id, err: String(e && e.message || e) }); }
  });
};
