// Англійський текст → звуки в абетці misaki (її чекають Heart, Kitten 2 і Kokoro). Свій код, без espeak (GPL) і без мережі.
// Слова: lexicon.txt («слово<TAB>звуки», з CMUdict; робить build_lexicon.py). Чого там немає — NAMES, закінчення, а далі правила читання.
let LEX = new Map();
export function loadLexicon(txt) { LEX = new Map(); for (const l of txt.split("\n")) { const i = l.indexOf("\t"); if (i > 0) LEX.set(l.slice(0, i), l.slice(i + 1)); } return LEX.size; }

// імена й слова, яких немає в словнику або які він читає не так
const NAMES = {
  yesna: "jˈɛsnə", bublyk: "bˈʊblɪk", kyiv: "kˈiɪv", lviv: "ləvˈiv", odesa: "Odˈɛsə", kharkiv: "hˈɑɹkɪv", dnipro: "dənˈipɹO", kherson: "kɛɹsˈɔn", zaporizhzhia: "zˌæpəɹˈiʒə", chernivtsi: "ʧɛɹnˈɪvtsi", ternopil: "tɛɹnˈOpɪl", poltava: "pOltˈɑvə", vinnytsia: "vˈɪnɪtsjə", uzhhorod: "ˈuʒhəɹˌɔd", carpathians: "kɑɹpˈAθiənz",
  olena: "Olˈɛnə", olha: "ˈOlhə", olya: "ˈOljə", oleh: "Olˈɛh", oksana: "ɑksˈɑnə", ihor: "ˈihɔɹ", iryna: "iɹˈinə", ira: "ˈiɹə", ivan: "ivˈɑn", andriy: "ɑndɹˈi", alina: "əlˈinə", anya: "ˈɑnjə", tanya: "tˈɑnjə", dmytro: "dəmˈitɹO", mykhailo: "mɪhˈIlO", mykola: "mɪkˈOlə", maryna: "məɹˈinə", taras: "tɑɹˈɑs", serhiy: "sɛɹhˈi", sofiia: "sOfˈiə", sofiya: "sOfˈiə", svitlana: "svɪtlˈɑnə", yulia: "jˈuljə", yuliia: "jˈuljə", nataliia: "nətˈɑliə", vasyl: "vəsˈɪl", yaroslav: "jˌɑɹəslˈɑv", bohdan: "bˈOdɑn",
  borscht: "bˈɔɹʃt", varenyky: "vəɹˈɛnɪki", holubtsi: "hˌOlubtsˈi", syrnyky: "sˈɪɹnɪki", salo: "sˈɑlO", porcini: "pɔɹʧˈini",
  mr: "mˈɪstəɹ", mrs: "mˈɪsᵻz", ms: "mˈɪz", dr: "dˈɑktəɹ", vs: "vˈɜɹsəz", etc: "ɛtsˈɛTəɹə", tiktok: "tˈɪktˌɑk", whatsapp: "wˈʌtsˌæp", instagram: "ˈɪnstəɡɹˌæm", wifi: "wˈIfˌI", ok: "ˌOkˈA", "café": "kəfˈA", mum: "mˈʌm", mum_s: "mˈʌmz", sometimes: "sˈʌmtˌImz", everyone: "ˈɛvɹiwˌʌn", every: "ˈɛvɹi", another: "ənˈʌðəɹ", wound: "wˈund", smartphone: "smˈɑɹtfˌOn", playlist: "plˈAlˌɪst", hashtag: "hˈæʃtˌæɡ", podcast: "pˈɑdkˌæst", selfie: "sˈɛlfi", blog: "blˈɔɡ", covid: "kˈOvɪd", english: "ˈɪŋɡlɪʃ", wow: "wˈW", hmm: "hˈʌm", hm: "hˈʌm", mmm: "ˈʌm", mm: "ˈʌm", aww: "ˈɔ", haha: "hˈɑhˌɑ", yay: "jˈA", yep: "jˈɛp", yummy: "jˈʌmi"
};
// ненаголошені службові слова посеред речення; у кінці речення — повна форма зі словника
const WEAK = { a: "ɐ", an: "ɐn", and: "ænd", of: "ʌv", is: "ɪz", are: "ɑɹ", was: "wʌz", were: "wɜɹ", am: "æm", be: "bi", been: "bɪn", for: "fɔɹ", from: "fɹʌm", at: "æt", in: "ɪn", on: "ˌɔn", by: "bI", with: "wɪð", as: "æz", than: "ðæn", but: "bʌt", or: "ɔɹ", if: "ɪf", it: "ɪt", its: "ɪts", "it's": "ɪts", he: "hi", she: "ʃi", we: "wˌi", they: "ðA", you: "ju", i: "ˌI", me: "mˌi", him: "hɪm", her: "hɜɹ", us: "ˌʌs", them: "ðɛm", my: "mI", your: "jʊɹ", his: "hɪz", our: "ˌWəɹ", their: "ðɛɹ", there: "ðɛɹ", can: "kæn", could: "kʊd", would: "wʊd", should: "ʃʊd", will: "wɪl", must: "mʌst", has: "hæz", have: "hæv", had: "hæd", do: "du", does: "dʌz", did: "dɪd", that: "ðæt", some: "sʌm", "i'm": "ˌIm", "i've": "ˌIv", "i'll": "ˌIl", "i'd": "ˌId", "you're": "jʊɹ", "you've": "juv", "you'll": "jul", "he's": "hiz", "she's": "ʃiz", "we're": "wɪɹ", "they're": "ðɛɹ", "that's": "ðæts", "there's": "ðɛɹz", "what's": "wˌʌts", what: "wˌʌt", how: "hˌW" };
const FULL = { of: "ˈʌv", for: "fˈɔɹ", a: "ˈA", am: "ˈæm", and: "ˈænd", i: "ˈI", "i'm": "ˈIm", to: "tˈu", is: "ˈɪz", us: "ˈʌs", that: "ðˈæt" };
const PRON = new Set("it he she we they you me him her them".split(" "));
const FIRST = new Set("do does did can could would should will have has is are was were what how there that's what's".split(" ")); // на початку речення легкий наголос
const VOW = "AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻɐ";
const LETTERS = { a: "ˈA", b: "bˈi", c: "sˈi", d: "dˈi", e: "ˈi", f: "ˈɛf", g: "ʤˈi", h: "ˈAʧ", i: "ˈI", j: "ʤˈA", k: "kˈA", l: "ˈɛl", m: "ˈɛm", n: "ˈɛn", o: "ˈO", p: "pˈi", q: "kjˈu", r: "ˈɑɹ", s: "ˈɛs", t: "tˈi", u: "jˈu", v: "vˈi", w: "dˈʌbᵊlju", x: "ˈɛks", y: "wˈI", z: "zˈi" };

// --- числа ---
const N1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), N10 = ",,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety".split(",");
export function num(n) {
  n = Math.floor(n);
  if (n < 20) return N1[n];
  if (n < 100) return N10[n / 10 | 0] + (n % 10 ? " " + N1[n % 10] : "");
  if (n < 1000) return N1[n / 100 | 0] + " hundred" + (n % 100 ? " and " + num(n % 100) : "");
  if (n < 1e6) return num(n / 1000) + " thousand" + (n % 1000 ? (n % 1000 < 100 ? " and " : " ") + num(n % 1000) : "");
  if (n < 1e9) return num(n / 1e6) + " million" + (n % 1e6 ? " " + num(n % 1e6) : "");
  return String(n).split("").map(c => N1[c]).join(" ");
}
const ORD = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" };
const ord = n => num(n).replace(/[a-z]+$/, w => ORD[w] || (w.endsWith("y") ? w.slice(0, -1) + "ieth" : w + "th"));
const year = n => n % 1000 < 10 && n >= 2000 ? num(n) : n % 100 === 0 ? num(n / 100) + " hundred" : num(n / 100) + " " + (n % 100 < 10 ? "oh " : "") + num(n % 100);
const dec = s => { const [a, b] = s.replace(/,/g, "").split("."); return num(+a) + (b ? " point " + [...b].map(c => N1[c]).join(" ") : ""); };
const MONTH = "January|February|March|April|May|June|July|August|September|October|November|December";
const CUR = { "$": ["dollar", "cent"], "€": ["euro", "cent"], "£": ["pound", "pence"], "₴": ["hryvnia", "kopiyka"] };
const money = (s, v) => { const [a, b] = v.replace(/,/g, "").split("."), [u, c] = CUR[s]; return (+a || !b ? num(+a) + " " + u + (+a === 1 ? "" : "s") : "") + (b && +b ? " " + num(+b.padEnd(2, "0")) + (s === "£" ? "" : +a ? "" : " " + c + "s") : ""); };
export function normalize(t) {
  return t.replace(/[‘’ʼ`]/g, "'").replace(/[“”«»]/g, '"').replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "").replace(/[*_#]/g, "").replace(/wi-fi/gi, "wifi")
    .replace(/([$€£₴])\s?(\d[\d,]*(?:\.\d+)?)/g, (m, s, v) => money(s, v)).replace(/(\d[\d,]*(?:\.\d+)?)\s?([€₴])/g, (m, v, s) => money(s, v))
    .replace(/\b(\d{1,2}):(\d\d)\b/g, (m, h, i) => num(+h) + (+i ? (+i < 10 ? " oh " : " ") + num(+i) : /^\s*[ap]\.?m/i.test(t.slice(t.indexOf(m) + m.length)) ? "" : " o'clock"))
    .replace(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)? (${MONTH})\\b`, "g"), (m, d, mo) => "the " + ord(+d) + " of " + mo).replace(new RegExp(`\\b(${MONTH}) (\\d{1,2})(?:st|nd|rd|th)?\\b`, "g"), (m, mo, d) => mo + " " + ord(+d))
    .replace(/\b(\d+)(?:st|nd|rd|th)\b/g, (m, n) => ord(+n)).replace(/\b(1[1-9]|20)(\d)0s\b/g, (m, a, b) => (num(+a) + " " + num(+b * 10)).replace(/y$/, "ies"))
    .replace(/\b(1[1-9]\d\d|20\d\d)\b(?!\s*(?:people|kilomet|met|euro|dollar|pound|hryvn|word|step))/g, (m, n) => year(+n))
    .replace(/(\d)\s?%/g, "$1 percent").replace(/(\d)\s?km\b/g, "$1 kilometers").replace(/(\d)\s?kg\b/g, "$1 kilograms").replace(/(\d)\s?(?:-|–)\s?(?=\d)/g, "$1 to ")
    .replace(/\d[\d,]*(?:\.\d+)?/g, m => dec(m)).replace(/&/g, " and ").replace(/\+/g, " plus ").replace(/=/g, " equals ").replace(/@/g, " at ").replace(/°C?/g, " degrees")
    .replace(/\b(a|p)\.?\s?m\.?(?=\W|$)/gi, (m, a, i, s) => /(?:o'clock|teen|ty|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s?$/.test(s.slice(0, i)) ? a.toUpperCase() + "M" : m)
    .replace(/\be\.g\./gi, "for example").replace(/\bi\.e\./gi, "that is").replace(/\s*[–—]\s*/g, " — ").replace(/\s-\s/g, " — ").replace(/\.{3,}/g, "…").replace(/\//g, " or ").replace(/\s+/g, " ").trim();
}

// --- слова ---
const S = p => /[ptkfθ]$/.test(p) ? p + "s" : /[szʃʒʧʤ]$/.test(p) ? p + "ᵻz" : p + "z";
const ED = p => /[pkfθʃsʧ]$/.test(p) ? p + "t" : /d$/.test(p) ? p + "ᵻd" : /t$/.test(p) ? (VOW.includes(p.at(-2)) || p.at(-2) === "ɹ" ? p.slice(0, -1) + "Tᵻd" : p + "ᵻd") : p + "d";
const ING = p => /t$/.test(p) && VOW.includes(p.at(-2)) ? p.slice(0, -1) + "Tɪŋ" : p + "ɪŋ";
const get = w => NAMES[w] || LEX.get(w);
function stem(w) {
  let p;
  if (/'s$/.test(w) && (p = known(w.slice(0, -2)))) return S(p);
  if (/s'$/.test(w) && (p = known(w.slice(0, -1)))) return p;
  if (/ies$/.test(w) && (p = get(w.slice(0, -3) + "y"))) return S(p);
  if (/s$/.test(w) && !/ss$/.test(w) && ((p = get(w.slice(0, -1))) || /es$/.test(w) && (p = get(w.slice(0, -2))))) return S(p);
  if (/ied$/.test(w) && (p = get(w.slice(0, -3) + "y"))) return ED(p);
  if (/ed$/.test(w) && ((p = get(w.slice(0, -1))) || (p = get(w.slice(0, -2))) || /(.)\1ed$/.test(w) && (p = get(w.slice(0, -3))))) return ED(p);
  if (/ing$/.test(w) && w.length > 4 && ((p = get(w.slice(0, -3))) || (p = get(w.slice(0, -3) + "e")) || /(.)\1ing$/.test(w) && (p = get(w.slice(0, -4))))) return ING(p);
  if (/ly$/.test(w) && (p = get(w.slice(0, -2)))) return (/l$/.test(p) ? p.slice(0, -1) : p) + "li";
  if (/ness$/.test(w) && (p = get(w.slice(0, -4)) || get(w.slice(0, -4).replace(/i$/, "y")))) return p + "nəs";
  if (/less$/.test(w) && (p = get(w.slice(0, -4)))) return p + "ləs";
  if (/ish$/.test(w) && (p = get(w.slice(0, -3)))) return p + "ɪʃ";
  if (/(?:er|est)$/.test(w) && (p = get(w.replace(/(?:er|est)$/, "")) || get(w.replace(/r$|st$/, "")) || get(w.replace(/i(?:er|est)$/, "y")))) return p + (/r$/.test(w) ? "əɹ" : "əst");
  const pre = /^(un|re|non|over|under|super|anti|mini)(.{3,})$/.exec(w);
  if (pre && (p = get(pre[2]))) return ({ un: "ˌʌn", re: "ɹˌi", non: "nˌɑn", over: "ˌOvəɹ", under: "ˌʌndəɹ", super: "sˌupəɹ", anti: "ˌænTi", mini: "mˌɪni" })[pre[1]] + p;
  for (let i = w.length - 3; i >= 3; i--) { const a = get(w.slice(0, i)), b = get(w.slice(i)); if (a && b) return a + b.replace("ˈ", "ˌ"); } // складене слово
  return null;
}
const known = w => get(w) || stem(w);
// читання за правилами: останній засіб для вигаданих слів і рідкісних імен
const RULES = [["tion", "ʃən"], ["sion", "ʒən"], ["ture", "ʧəɹ"], ["ough", "O"], ["augh", "ɔ"], ["eigh", "A"], ["igh", "I"], ["tch", "ʧ"], ["sch", "ʃ"], ["shch", "ʃʧ"], ["zh", "ʒ"], ["kh", "h"], ["sh", "ʃ"], ["ch", "ʧ"], ["th", "θ"], ["ph", "f"], ["wh", "w"], ["qu", "kw"], ["ck", "k"], ["ng", "ŋ"], ["ts", "ts"], ["iy", "i"], ["yi", "ji"], ["ee", "i"], ["ea", "i"], ["oo", "u"], ["ou", "W"], ["ow", "O"], ["oi", "Y"], ["oy", "Y"], ["ai", "A"], ["ay", "A"], ["au", "ɔ"], ["aw", "ɔ"], ["ew", "u"], ["ie", "i"], ["ia", "iə"], ["oa", "O"], ["ar", "ɑɹ"], ["er", "əɹ"], ["ir", "ɜɹ"], ["or", "ɔɹ"], ["ur", "ɜɹ"], ["a", "æ"], ["b", "b"], ["c", "k"], ["d", "d"], ["e", "ɛ"], ["f", "f"], ["g", "ɡ"], ["h", "h"], ["i", "ɪ"], ["j", "ʤ"], ["k", "k"], ["l", "l"], ["m", "m"], ["n", "n"], ["o", "O"], ["p", "p"], ["q", "k"], ["r", "ɹ"], ["s", "s"], ["t", "t"], ["u", "ʌ"], ["v", "v"], ["w", "w"], ["x", "ks"], ["z", "z"]].sort((a, b) => b[0].length - a[0].length);
export function guess(w) {
  w = w.normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z]/g, "").replace(/([bcdfgklmnprstz])\1/g, "$1");
  const magic = /[aeiou][^aeiouwxy]e$/.test(w) && w.length > 3; let core = magic ? w.slice(0, -1) : w, out = "", i = 0;
  while (i < core.length) {
    if (magic && i === core.length - 2) { out += ({ a: "A", e: "i", i: "I", o: "O", u: "u" })[core[i]] || ""; i++; continue; }
    if (core[i] === "y") { out += i === 0 ? "j" : i === core.length - 1 ? "i" : "ɪ"; i++; continue; }
    if (core[i] === "a" && i === core.length - 1 && i) { out += "ə"; i++; continue; }
    if (core[i] === "c" && /[eiy]/.test(core[i + 1] || "")) { out += "s"; i++; continue; }
    const r = RULES.find(r => core.startsWith(r[0], i)); if (r) { out += r[1]; i += r[0].length; } else i++;
  }
  const v = [...out].map((c, k) => VOW.includes(c) ? k : -1).filter(k => k >= 0); if (!v.length) return out;
  const at = v.length < 3 ? v[0] : v[v.length - 2]; return out.slice(0, at) + "ˈ" + out.slice(at); // наголос ставимо перед голосною, як misaki
}
export const unknown = new Set();
let PAST = false;
function word(raw, next, last, first, prev) {
  const w = raw.toLowerCase();
  if (w === "the") return next && VOW.includes(next.replace(/[ˈˌ]/g, "")[0]) ? "ði" : "ðə";
  if (w === "to") return last ? "tˈu" : next && VOW.includes(next.replace(/[ˈˌ]/g, "")[0]) ? "tʊ" : "tə";
  if (w === "used" && next && /^t[əʊ]/.test(next)) return "jˈust";
  if (w === "used" || w === "use" && /^(?:to|can|could|will|would|i|you|we|they|don't|didn't|do|did|please|and|must|should)$/.test(prev)) return w === "use" ? "jˈuz" : "jˈuzd";
  if (w === "live") return /^(?:music|concert|show|on|tv|broadcast|stream)$/.test(prev === "a" ? "music" : "") ? "lˈIv" : "lˈɪv";
  if (w === "read") return PAST && prev !== "to" || /^(?:have|has|had|'ve|i've|was|were|been|just|already|yesterday|she|he|you've|we've|ever|never)$/.test(prev) ? "ɹˈɛd" : "ɹˈid";
  if (w === "close" && (!prev && /^ð/.test(next) || /^(?:to|the|please|must|should|can|you|they|we|i|don't|will|would|and)$/.test(prev))) return "klˈOz";
  if (raw === "US" || raw === "UK" || /^[A-Z]{2,5}$/.test(raw) && raw !== "OK" && !LEX.has(w) && !NAMES[w] || /^(?:AM|PM|TV|IT|PC|EU|USA|SMS|ID)$/.test(raw)) { const p = [...w].map(c => LETTERS[c]); return p.map((x, i) => i < p.length - 1 ? x.replace("ˈ", "ˌ") : x).join(""); }
  if (last) { if (FULL[w]) return FULL[w]; if (PRON.has(w)) return WEAK[w].replace("ˌ", ""); } else if (WEAK[w]) return first && FIRST.has(w) ? LEX.get(w)?.replace("ˈ", "ˌ") || WEAK[w] : WEAK[w];
  if (/^[a-z]$/.test(w)) return LETTERS[w];
  const p = known(w) || known(w.normalize("NFD").replace(/\p{M}/gu, "")); if (p) return p;
  unknown.add(w); return guess(w);
}
// речення → рядок звуків
export function g2p(sentence) {
  const t = normalize(sentence).replace(/([A-Za-z])-(?=[A-Za-z])/g, "$1 "), toks = t.match(/[A-Za-zÀ-ž]+(?:'[A-Za-z]+)*'?|[.,!?;:…—]|"|\(|\)/g) || [], out = [];
  let next = "", lastSeen = true; PAST = /\b(yesterday|last (night|week|month|year|time)|ago)\b/i.test(t);
  for (let i = toks.length - 1; i >= 0; i--) {
    const k = toks[i];
    if (!/[A-Za-zÀ-ž]/.test(k)) { if (/["()]/.test(k)) continue; out.unshift(k); if (/[.!?…,;:—]/.test(k)) { lastSeen = true; next = ""; } continue; }
    let j = i - 1; while (j >= 0 && /["()]/.test(toks[j])) j--;
    const prev = j >= 0 && /[A-Za-z]/.test(toks[j]) ? toks[j].toLowerCase() : "", p = word(k.replace(/'$/, m => /s'$/i.test(k) ? m : ""), next, lastSeen, !prev, prev);
    out.unshift(p); next = p; lastSeen = false;
  }
  return out.join(" ").replace(/ ([.,!?;:…])/g, "$1").replace(/([.!?])(?:[.!?])+/g, "$1").trim();
}
const AB = /(?:^|\s)(?:Mr|Mrs|Ms|Dr|St|vs|etc|e\.g|i\.e|[A-Z])\.$/;
export function sentences(text) {
  const out = [];
  for (const p of text.replace(/\s+/g, " ").trim().split(/(?<=[.!?…]["”')\]]*)\s+/)) if (out.length && AB.test(out.at(-1))) out[out.length - 1] += " " + p; else if (p) out.push(p);
  return out;
}
