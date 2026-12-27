// Розпізнавання мовлення на самому телефоні: Whisper base.en (int8) через transformers.js, лише процесор (wasm).
// Працює у фоновому потоці, щоб екран не підвисав. Мережа не потрібна: усі файли лежать поруч і їх кешує
// service worker застосунку (кеш "asr-…", переживає оновлення застосунку).
//
// Перевірка проти очікуваної фрази. Ми знаємо, що людина мала сказати, тож окрім вільного розпізнавання
// модель оцінює, наскільки за цим самим записом імовірна саме очікувана фраза (середня лог-ймовірність
// на токен). Якщо вона майже така ж, як у почутого (різниця ≤ MARGIN), людина сказала правильно, а модель
// лише обрала інше написання чи омофон: petrol → «patrol», role → «roll», peach → «Peter».
// Пороги підібрано на стенді (krokly/v4/bench, e2e.js): кілька сотень записів у 5 умовах (чисто, шум, швидко,
// повільно, «дешевий мікрофон») і підступні неправильні варіанти (схожі слова, фраза з заміненим чи доданим словом).
//
// Оцінка — окремий крок ({ check }), бо потрібна лише тоді, коли звичайне розпізнавання не збіглося з фразою
// (рідко), а так кожна відповідь не чекає зайвих обчислень.
import { pipeline, env, Tensor } from "./lib/transformers.min.js";

env.allowRemoteModels = false;
env.allowLocalModels = true;
// саме шлях, без адреси сайту: повну адресу transformers.js вважає віддаленою і не перевіряє локальні файли
env.localModelPath = new URL("./models/", import.meta.url).pathname;
env.useBrowserCache = false; // кешує service worker, удруге не зберігаємо
env.useWasmCache = false;
const wasm = env.backends.onnx.wasm;
wasm.wasmPaths = {
  mjs: new URL("./lib/ort-wasm-simd-threaded.mjs", import.meta.url).href,
  wasm: new URL("./lib/ort-wasm-simd-threaded.wasm", import.meta.url).href
};
// кілька потоків лише в ізольованій сторінці (заголовки COOP/COEP ставить service worker); інакше один
const cores = (self.navigator && navigator.hardwareConcurrency) || 2;
wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(4, cores - 1)) : 1;
wasm.proxy = false;

// пороги з двох кіл стенду: у фраз неправильні варіанти не підходили ближче 1,2, у слів найближча пара desk/ask — 0,46
const MARGIN = 0.5, MARGIN_WORD = 0.3;
// м'якші пороги для «зрозумів, але з акцентом». Стенд bench/acc.js: 180 записів шістьма голосами без акценту,
// з легким і сильним українським акцентом (th, w, h, -ng, оглушення, голосні), чисто й «як у житті».
// Найближча неправильна фраза — 1,34 (it's up to you / it's not up to you), тож 1,2 для фраз і 0,7 для слів:
// легкий акцент 74 → 80%, сильний 54 → 69%, жодної неправильної фрази не зараховано
const SOFT = 1.2, SOFT_WORD = 0.7;
let asr = null;
function load() {
  if (!asr) asr = pipeline("automatic-speech-recognition", "whisper-base.en", {
    device: "wasm",
    dtype: { encoder_model: "q8", decoder_model_merged: "q8" }
  }).catch(e => { asr = null; throw e; });
  return asr;
}

// як модель сама пише фразу: з великої літери й з крапкою, або без неї
function variants(t) {
  const s = String(t).trim(), cap = s.charAt(0).toUpperCase() + s.slice(1);
  return [...new Set([cap + (/[.!?]$/.test(s) ? "" : "."), cap, s])];
}
// середня лог-ймовірність токенів ids (після службового початку довжиною from) за виходом кодувальника enc
async function score(model, enc, ids, from) {
  const inp = new Tensor("int64", BigInt64Array.from(ids.slice(0, -1).map(BigInt)), [1, ids.length - 1]);
  const L = (await model({ encoder_outputs: enc, decoder_input_ids: inp })).logits, V = L.dims[2], data = L.data;
  let sum = 0, n = 0;
  for (let i = from - 1; i < ids.length - 1; i++) {
    const row = data.subarray(i * V, (i + 1) * V);
    let mx = -Infinity; for (let j = 0; j < V; j++) if (row[j] > mx) mx = row[j];
    let z = 0; for (let j = 0; j < V; j++) z += Math.exp(row[j] - mx);
    sum += row[ids[i + 1]] - mx - Math.log(z); n++;
  }
  return sum / Math.max(1, n);
}

// останній запис: вихід кодувальника й розпізнана послідовність, щоб оцінити очікувану фразу без повторної роботи
let last = null;
async function recognise(P, pcm) {
  const m = P.model, tok = P.tokenizer;
  const feats = await P.processor(pcm);
  // generate сам рахує кодувальник (готовий вихід через encoder_outputs Whisper ігнорує, перевірено на стенді),
  // тож для оцінки кодувальник рахуємо окремо й лише тоді, коли вона справді потрібна
  const gen = await m.generate({ inputs: feats.input_features, max_new_tokens: 96 });
  const seq = Array.from((gen.sequences || gen).tolist()[0], Number);
  const eos = m.generation_config.eos_token_id;
  let p = 0; while (p < seq.length && seq[p] > eos) p++; // службові токени на початку
  const hypIds = seq[seq.length - 1] === eos ? seq : seq.concat([eos]);
  const text = tok.decode(hypIds.slice(p, -1), { skip_special_tokens: true }).trim();
  last = { feats, hypIds, p, eos, enc: null };
  return { text };
}
// target — рядок або кілька прийнятних варіантів (show off / to show off)
async function check(P, target) {
  if (!last) return { accept: false };
  const m = P.model, tok = P.tokenizer, { hypIds, p, eos } = last;
  if (hypIds.length <= p + 1) return { accept: false }; // нічого не почуто
  if (!last.enc) last.enc = new Tensor((await m.sessions["model"].run({ input_features: last.feats.input_features.ort_tensor })).last_hidden_state);
  const enc = last.enc;
  const h = await score(m, enc, hypIds, p);
  let t = -Infinity;
  for (const v of [].concat(target).flatMap(variants)) {
    const ids = hypIds.slice(0, p).concat(tok.encode(" " + v, { add_special_tokens: false }), [eos]);
    t = Math.max(t, await score(m, enc, ids, p));
  }
  // окреме слово — обережніше: найближча неправильна пара на стенді desk/ask дала 0,46.
  // soft — м'якший поріг для вимови з акцентом (world → «velt», blog → «block»): фразу зрозуміло, але є що підтягнути
  const one = [].concat(target).every(x => !/\s/.test(String(x).trim())), d = h - t;
  return { accept: d <= (one ? MARGIN_WORD : MARGIN), soft: d <= (one ? SOFT_WORD : SOFT), d: Math.round(d * 100) / 100 };
}

// «Скажи вголос»: оцінки кількох речень (правильні варіанти й типові помилки) за останнім записом: [сума лог-ймовірностей, токенів]
// Обрізати тишу в кінці (менше 1500 кадрів) не можна: перевірено, декодер починає повторювати слова.
// «Скажи вголос»: розпізнавання й оцінки з одного проходу кодувальника (звичайний generate рахує його всередині, і для оцінок
// довелося б рахувати вдруге). Декодуємо самі: щоразу найімовірніший токен, із тими самими заборонами, що в generate.
async function recogniseFast(P, pcm, max) { // max — найбільше токенів: речення 60, шматок розповіді 200
  const m = P.model, gc = m.generation_config, eos = gc.eos_token_id, feats = await P.processor(pcm);
  const eh = (await m.sessions["model"].run({ input_features: feats.input_features.ort_tensor })).last_hidden_state;
  // декодер із пам'яттю: кожен наступний токен — один короткий крок, а не все речення наново (wordTree нижче)
  const tree = await wordTree(P, eh), r = await treeText(P, tree, max || 60);
  last = { feats, hypIds: [gc.decoder_start_token_id, gc.no_timestamps_token_id].concat(r.ids, eos), p: 2, eos, enc: new Tensor(eh), tree, h: [Math.round(r.sum * 100) / 100, r.n] };
  return { text: r.text };
}
// «звичка» моделі: оцінка речення без голосу, на тихому шумі. Готові числа приходять із застосунку (prior), решту рахуємо тут
let hush = null;
async function hushEnc(P) {
  if (hush) return hush;
  const y = new Float32Array(48000); for (let i = 0; i < y.length; i++) y[i] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.01;
  const f = await P.processor(y);
  return hush = new Tensor((await P.model.sessions["model"].run({ input_features: f.input_features.ort_tensor })).last_hidden_state);
}
// Те саме для речень, але деревом і з достроковим кінцем: list — спершу nc правильних варіантів, далі помилки. Спільний початок речень
// рахуємо раз, а помилку кидаємо, щойно вона вже не може наблизитись до найкращого правильного (оцінка з кожним словом лише меншає).
// Тож перевіряємо ВСІ типові помилки, а чекати менше. add[i] — на скільки помилка має бути певнішою (слова, схожі на недочуті).
async function scoreTree(P, list, prior, nc, lam, add) {
  if (!last || !last.tree || last.hypIds.length <= last.p + 1) return {};
  const tok = P.tokenizer, eos = last.eos, t = last.tree, r2 = v => Math.round(v * 100) / 100, t1 = performance.now(), s0 = t.steps(), gc = P.model.generation_config, head = [gc.decoder_start_token_id, gc.no_timestamps_token_id];
  const ids = x => { x = String(x).trim(); return tok.encode(" " + x + (/[.!?]$/.test(x) ? "" : "."), { add_special_tokens: false }).concat([eos]); }; let live = 0, best = -Infinity; const s = [];
  const own = async a => { live++; return r2(await score(P.model, await hushEnc(P), head.concat(a), 2) * a.length); };
  for (let i = 0; i < list.length; i++) {
    const a = ids(list[i]); let pr = prior[i], sum = 0, node = t.root, cut = false; const top = i < nc ? -Infinity : best + (add[i] || 0) - 2.5 + lam * (pr != null ? pr : -80);
    for (let j = 0; j < a.length; j++) { sum += node.lp[a[j]]; if (sum < top) { cut = true; break; } if (j < a.length - 1) node = await t.next(node, a[j]); }
    if (cut) { s.push([-999, a.length, 0]); continue; }
    if (pr == null) pr = await own(a);
    s.push([r2(sum), a.length, pr]); if (i < nc) best = Math.max(best, sum - lam * pr);
  }
  return { h: last.h, s, live, steps: t.steps() - s0, took: Math.round(performance.now() - t1) };
}
async function scoreAll(P, list, prior) {
  if (!last || last.hypIds.length <= last.p + 1) return {};
  const m = P.model, tok = P.tokenizer, { hypIds, p, eos } = last, gc = m.generation_config, head = [gc.decoder_start_token_id, gc.no_timestamps_token_id];
  if (!last.enc) last.enc = new Tensor((await m.sessions["model"].run({ input_features: last.feats.input_features.ort_tensor })).last_hidden_state);
  const t1 = performance.now(), enc = last.enc, r2 = v => Math.round(v * 100) / 100;
  const one = async (e, ids, from) => { const n = ids.length - from; return [r2(await score(m, e, ids, from) * n), n]; };
  const s = []; let live = 0;
  for (let i = 0; i < list.length; i++) {
    const x = String(list[i]).trim(), t = tok.encode(" " + x + (/[.!?]$/.test(x) ? "" : "."), { add_special_tokens: false }).concat([eos]), r = await one(enc, hypIds.slice(0, p).concat(t), p);
    if (prior) { if (prior[i] == null) live++; r.push(prior[i] != null ? prior[i] : (await one(await hushEnc(P), head.concat(t), 2))[0]); }
    s.push(r);
  }
  const h = await one(enc, hypIds, p); return { h, s, live, per: Math.round((performance.now() - t1) / (list.length + 1)) };
}

// >>> слова: «Скажи фразу» на картці слова (тести — bench/sayword) >>>
// Один прохід кодувальника, далі декодер по одному токену з готовою пам'яттю (cross attention рахується раз), тож кожна
// перевірка слова коштує один короткий крок, а спільний початок слів рахується один раз. Кілька токенів за крок з пам'яттю
// подавати не можна: у цій моделі вони бачать одне одного наперед, і числа неправильні (перевірено).
function lpRow(data, i, V) { // лог-ймовірності одного рядка
  const r = data.subarray(i * V, (i + 1) * V), o = new Float32Array(V); let mx = -Infinity; for (let j = 0; j < V; j++) if (r[j] > mx) mx = r[j];
  let z = 0; for (let j = 0; j < V; j++) z += Math.exp(r[j] - mx); z = mx + Math.log(z); for (let j = 0; j < V; j++) o[j] = r[j] - z; return o;
}
const lse = a => { const m = Math.max(...a); return m === -Infinity ? m : m + Math.log(a.reduce((s, x) => s + Math.exp(x - m), 0)); };
// вузол: { lp — розподіл наступного токена, past — пам'ять, kids — уже пораховані продовження }
async function wordTree(P, eh, prefix) {
  const m = P.model, gc = m.generation_config, D = m.sessions["decoder_model_merged"], H = m.config.decoder_attention_heads, dk = m.config.d_model / H, T = (t, d, s) => new Tensor(t, d, s).ort_tensor;
  const ids = [gc.decoder_start_token_id, gc.no_timestamps_token_id].concat(prefix || []), names = D.inputNames.filter(n => n.startsWith("past")), past0 = {}; let steps = 0;
  for (const n of names) past0[n] = T("float32", new Float32Array(0), [1, H, 0, dk]);
  const run = (a, past, use) => { steps++; return D.run({ input_ids: T("int64", BigInt64Array.from(a.map(BigInt)), [1, a.length]), encoder_hidden_states: eh, ...past, use_cache_branch: T("bool", [use], [1]) }); };
  const r = await run(ids, past0, false), V = r.logits.dims[2], cross = {}, p0 = {};
  for (const n of names) { const v = r[n.replace("past_key_values", "present")]; p0[n] = v; if (n.includes("encoder")) cross[n] = v; }
  const root = { lp: lpRow(r.logits.data, ids.length - 1, V), past: p0, kids: new Map() };
  const next = async (node, id) => {
    let k = node.kids.get(id); if (k) return k;
    const q = await run([id], node.past, true), past = {}; for (const n of names) past[n] = cross[n] || q[n.replace("past_key_values", "present")];
    k = { lp: lpRow(q.logits.data, 0, V), past, kids: new Map() }; node.kids.set(id, k); return k;
  };
  return { root, next, steps: () => steps };
}
async function treeText(P, t, max) { // звичайне розпізнавання: щоразу найімовірніший токен, із тими самими заборонами, що в generate
  const gc = P.model.generation_config, eos = gc.eos_token_id, no = new Set(gc.suppress_tokens || []), first = new Set(gc.begin_suppress_tokens || []), ids = []; let node = t.root, sum = 0;
  for (let k = 0; k < (max || 30); k++) {
    let b = eos, mx = -Infinity; for (let j = 0; j <= eos; j++) if (node.lp[j] > mx && !no.has(j) && !(k === 0 && first.has(j))) { mx = node.lp[j]; b = j; }
    sum += mx; if (b === eos) break; ids.push(b); node = await t.next(node, b);
  }
  return { text: P.tokenizer.decode(ids, { skip_special_tokens: true }).trim(), sum, n: ids.length + 1, ids };
}
// наскільки запис схожий на це слово: разом з великої й з малої літери та з будь-яким кінцем (крапка, знак оклику, кінець запису).
// floor — нижче цього не рахуємо: оцінка з кожним токеном лише меншає, тож безнадійні слова відпадають після першого токена
const WORD_ENDS = [".", "!", "?", ",", "...", ".\""];
async function treeWord(P, t, word, floor) {
  const tok = P.tokenizer, eos = P.model.generation_config.eos_token_id, enc = s => tok.encode(s, { add_special_tokens: false }), w = String(word).trim().replace(/[.!?]+$/, ""), out = [];
  if (!treeWord.ends) treeWord.ends = [...new Set([eos].concat(WORD_ENDS.map(e => enc(e)).filter(a => a.length === 1).map(a => a[0])))];
  for (const s of new Set([w[0].toUpperCase() + w.slice(1), w])) {
    let node = t.root, sum = 0, cut = false; const ids = enc(" " + s);
    for (const id of ids) { sum += node.lp[id]; if (sum < floor) { cut = true; break; } node = await t.next(node, id); }
    out.push(cut ? sum : sum + lse(treeWord.ends.map(e => node.lp[e])));
  }
  return lse(out);
}
// list[0] — потрібне слово, решта — схожі. Відповідь: почуте і [оцінка кожного слова]
async function wordScores(P, eh, list, width) {
  const t = await wordTree(P, eh), h = await treeText(P, t), s = []; if (!h.text) return { text: "", h: 0, s };
  for (let i = 0; i < list.length; i++) s.push(await treeWord(P, t, list[i], i ? Math.max(...s) - (width || 6) : -Infinity));
  return { text: h.text, h: h.sum, ids: h.ids, s: s.map(x => Math.round(x * 100) / 100), steps: t.steps() };
}
// <<< слова <<<
async function recogniseWord(P, pcm, words, width) {
  const m = P.model, gc = m.generation_config, eos = gc.eos_token_id, feats = await P.processor(pcm), eh = (await m.sessions["model"].run({ input_features: feats.input_features.ort_tensor })).last_hidden_state, r = await wordScores(P, eh, words, width);
  last = { feats, hypIds: [gc.decoder_start_token_id, gc.no_timestamps_token_id].concat(r.ids || [], eos), p: 2, eos, enc: new Tensor(eh) }; delete r.ids; return r;
}

// { id, pcm, words: [слово, схожі…] } — «Скажи фразу» на картці слова: почуте й оцінка кожного слова одним проходом
// { id } — завантажити; { id, pcm } — розпізнати; { id, check: target } — оцінити очікувану фразу за останнім записом
self.onmessage = async ({ data }) => {
  const { id, pcm, check: target } = data || {};
  try {
    const P = await load();
    const t0 = performance.now();
    let r;
    if (data.score) {
      try { r = data.nc ? await scoreTree(P, data.score, data.prior, data.nc, data.lam, data.add || []) : await scoreAll(P, data.score, data.prior); } catch (e) { r = { fallback: String((e && e.message) || e).slice(0, 200) }; }
    } else if (target) {
      try { r = await check(P, target); } catch (e) { r = { accept: false, fallback: String((e && e.message) || e).slice(0, 200) }; }
    } else if (pcm) {
      try { r = data.words ? await recogniseWord(P, pcm, data.words, data.width) : data.fast ? await recogniseFast(P, pcm, data.max) : await recognise(P, pcm); }
      catch (e) { // якщо щось пішло не так, звичайне розпізнавання все одно дає відповідь
        last = null;
        const out = await P(pcm, { max_new_tokens: 96 });
        r = { text: String((out && out.text) || "").trim(), fallback: String((e && e.message) || e).slice(0, 200) };
      }
    } else { if (data.warm) try { await hushEnc(P); } catch (e) {} self.postMessage({ id, ready: true }); return; } // warm: перший прохід наперед, щоб перша фраза не чекала
    self.postMessage(Object.assign({ id, ms: Math.round(performance.now() - t0), threads: wasm.numThreads }, r));
  } catch (e) {
    self.postMessage({ id, error: String((e && e.message) || e) });
  }
};
