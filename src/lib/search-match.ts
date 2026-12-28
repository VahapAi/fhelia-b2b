import { fold, LANGS, type L10n, type Lang } from "./i18n/config.ts";

/** Aramanın veritabanından bağımsız çekirdeği: sözcükleri eşleştirir, yazım hatasını düzeltir, sıralar, öneri üretir. */
export type SearchSource = { id: number; code: string; keywords: string; name: L10n; categories: L10n[]; colors: { slug: string; name: L10n }[]; collections: L10n[]; best: boolean; at: number };
export type Doc = SearchSource & { weight: Map<string, number>; native: Set<string>; codes: Set<string> };
type Term = { word: string; hits: Map<string, number>; fuzzy: boolean };
export type Match = { ids: number[]; colors: Map<number, string>; words: string[]; complete: string; fixed: string; terms: string[][] };

const W = { code: 12, name: 10, category: 8, color: 7, keyword: 6, collection: 4 };
const bare = (v: string) => v.replace(/[^\p{L}\p{N}]+/gu, "");
/** "T-shirt, 3'lü" → tshirt, shirt, 3lu */
export const tokens = (text: string) => fold(text).split(" ").flatMap((x) => [bare(x), ...x.split(/[^\p{L}\p{N}]+/u).filter((p) => p.length > 1)]).filter((x, i, a) => x && a.indexOf(x) === i);

/** Müşterilerin sık kullandığı başka yazımlar */
const SAME: Record<string, string> = Object.fromEntries(([["body", "badi bodi bady badiler"], ["sweatshirt", "sivitsort svitsort svetsort swetsort sivetsort sivitsirt svitsirt svetsirt sivetsirt svit sivit"], ["tisort", "tshirt tsort tisirt"], ["jogger", "esofman"]] as const).flatMap(([to, list]) => list.split(" ").map((x) => [x, to])));
/** Tek başına öbek başlatamayan sözcükler: "yaka oversize tişört" önerilmez */
const PART = new Set("yaka kollu renk bel kesim kalıp paça askılı geçmeli fit ve sleeve neck leg waist and with".split(" "));
const stem = (w: string) => w.replace(/(?:lerin|larin|leri|lari|ler|lar)$/, "");

/** Harf ekleme, silme, değiştirme ve komşu iki harfin yer değişimi; sınırı aşınca durur. */
export function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [], prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (same ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? before[j - 2] + 1 : Infinity);
    }
    if (Math.min(...row) > max) return max + 1;
    before = prev; prev = row;
  }
  return prev[b.length];
}

function toDoc(p: SearchSource, lang: Lang): Doc {
  const weight = new Map<string, number>(), native = new Set<string>(), codes = new Set([bare(fold(p.code))]);
  const add = (text: string | undefined, w: number, own: boolean) => { for (const t of tokens(text ?? "")) { weight.set(t, Math.max(weight.get(t) ?? 0, w)); if (own) native.add(t); } };
  for (const c of codes) weight.set(c, W.code);
  add(p.code, W.code, false); add(p.keywords, W.keyword, true);
  for (const l of LANGS) {
    const own = l === lang || (l === "tr" && !p.name[lang]);
    add(p.name[l], W.name, own); for (const c of p.categories) add(c[l], W.category, own); for (const c of p.colors) add(c.name[l], W.color, own); for (const c of p.collections) add(c[l], W.collection, own);
  }
  return { ...p, weight, native, codes };
}

function resolve(q: string, docs: Doc[]): Term[] {
  const all = new Set(docs.flatMap((d) => [...d.weight.keys()])), native = new Set(docs.flatMap((d) => [...d.native])), codes = new Set(docs.flatMap((d) => [...d.codes]));
  const whole = bare(fold(q)), split = fold(q).split(" ").map(bare).filter(Boolean).slice(0, 6), words = split.length > 1 && whole.length > 2 && [...codes].some((c) => c.startsWith(whole)) ? [whole] : split;
  const direct = (w: string, last: boolean, k = 1) => {
    const hits = new Map<string, number>();
    for (const t of all) if (t === w) hits.set(t, k); else if (t.startsWith(w) && (w.length > 1 || last)) hits.set(t, 0.8 * k); else if (w.length > 2 && codes.has(t) && t.includes(w)) hits.set(t, 0.6 * k);
    return hits;
  };
  return words.map((word, i) => {
    const last = i === words.length - 1, root = stem(word);
    for (const [w, k] of [[word, 1], [root.length > 2 && root !== word ? root : "", 0.9], [SAME[word] ?? SAME[root] ?? "", 0.9]] as const) { const hits: Term["hits"] = w ? direct(w, last, k) : new Map(); if (!hits.size) continue; if (SAME[w]) for (const [t, n] of direct(SAME[w], false, 0.9)) hits.set(t, n); return { word, hits, fuzzy: false }; }
    // Hiçbir üründe geçmeyen sözcük yazım hatası sayılır; yalnızca sayfanın dilindeki sözcüklere benzetilir
    const max = word.length < 4 || /\d/.test(word) ? 0 : word.length < 7 ? 1 : 2;
    let best = max + 1, near: string[] = [];
    if (max) for (const t of native) {
      if (t.length < 3 || (word.length < 6 && t[0] !== word[0])) continue;
      const n = Math.min(distance(word, t, max), ...(last && word.length > 4 && t.length > word.length ? [distance(word, t.slice(0, word.length), max), distance(word, t.slice(0, word.length + 1), max)] : []));
      if (n < best) { best = n; near = [t]; } else if (n === best && n <= max) near.push(t);
    }
    const close = near.filter((t) => t[0] === word[0]);
    return { word, hits: new Map((close.length ? close : near).map((t) => [t, 0.5])), fuzzy: true };
  });
}

const lower = (v: string, lang: Lang) => v.toLocaleLowerCase(lang).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
const top = <K,>(m: Map<K, number>) => [...m].sort((a, b) => b[1] - a[1]).map(([k]) => k);
const bump = <K,>(m: Map<K, number>, k: K, n = 1) => m.set(k, (m.get(k) ?? 0) + n);

export const prepare = (sources: SearchSource[], lang: Lang) => sources.map((p) => toDoc(p, lang));
export function match(q: string, docs: Doc[], lang: Lang): Match {
  const terms = resolve(q, docs), none: Match = { ids: [], colors: new Map(), words: [], complete: "", fixed: "", terms: terms.map((t) => [...t.hits.keys()]) };
  if (!terms.length || terms.some((t) => !t.hits.size)) return none;
  const first = bare(fold(q)), found = docs.flatMap((d) => {
    let score = [...d.codes].some((c) => c === first) ? 200 : [...d.codes].some((c) => first.length > 1 && c.startsWith(first)) ? 100 : 0;
    for (const t of terms) { let s = 0; for (const [tok, k] of t.hits) s = Math.max(s, (d.weight.get(tok) ?? 0) * k + (d.native.has(tok) ? 1 : 0) * k); if (!s) return []; score += s; }
    return [{ d, score }];
  }).sort((a, b) => b.score - a.score || Number(b.d.best) - Number(a.d.best) || b.d.at - a.d.at || a.d.id - b.d.id);
  if (!found.length) return none;

  // Aranan renk: kartta o rengin fotoğrafı gösterilir
  const isColor = (t: Term, c: { name: L10n }) => t.word.length > 2 && LANGS.some((l) => tokens(c.name[l] ?? "").some((x) => t.hits.has(x)));
  const colors = new Map<number, string>(), colorOf = new Map<string, L10n>();
  for (const { d } of found) {
    const [hit] = d.colors.map((c) => ({ c, n: terms.filter((t) => isColor(t, c)).length - tokens(c.name[lang] ?? c.name.tr ?? "").length / 100 })).filter((x) => x.n > 0.5).sort((a, b) => b.n - a.n);
    if (hit) { colors.set(d.id, hit.c.slug); colorOf.set(hit.c.slug, hit.c.name); }
  }

  // Yazılan sözcüklerin sayfa dilindeki tam hâli
  const own = (v: L10n) => v[lang]?.trim() || v.tr?.trim() || "", seen = new Map<string, { text: string; n: number }>();
  for (const { d } of found) for (const [text, n] of [[own(d.name), 1], ...d.categories.map((c) => [own(c), 1]), ...d.colors.map((c) => [own(c.name), 0.4])] as [string, number][]) for (const part of text.split(/\s+/)) { const key = bare(fold(part)), e = seen.get(key); if (e) e.n += n; else if (key) seen.set(key, { text: lower(part, lang), n }); }
  const full = terms.map((t) => [...t.hits].flatMap(([tok, k]) => (seen.has(tok) ? [{ ...seen.get(tok)!, k }] : [])).sort((a, b) => b.k - a.k || b.n - a.n)[0]?.text ?? ""), complete = full.every(Boolean) ? full.join(" ") : "";

  // Öneriler ürün adlarındaki öbeklerden gelir, bu yüzden her birinin sonucu vardır. Asıl ad Türkçe ve İngilizcede sonda, Rusça ve Arapçada baştadır.
  const tailed = lang === "tr" || lang === "en", names = new Map<string, number>(), tint = [...colorOf.values()].map((name) => ({ name })), plain = terms.filter((t) => !tint.some((c) => isColor(t, c)));
  const tintWord = tint.length === 1 || terms.length > plain.length ? lower(own(colorOf.get(top([...colors.values()].reduce((m, s) => bump(m, s), new Map<string, number>()))[0]) ?? {}), lang) : "";
  for (const { d } of found) {
    if (tintWord && !tailed) break;
    const parts = own(d.name).split(",")[0].split(/\s+/).map((x) => lower(x, lang)).filter(Boolean);
    if (!plain.length) { const c = lower(own(d.categories.at(-1) ?? {}), lang); if (c) bump(names, `${tintWord} ${c}`); continue; }
    for (let n = 1; n <= Math.min(5, parts.length); n++) { const g = tailed ? parts.slice(-n) : parts.slice(0, n), have = new Set(g.flatMap(tokens)); if (tailed ? PART.has(g[0]) : g.at(-1)!.length < 3 || g.at(-1)!.startsWith("ب")) continue; if (plain.every((t) => [...t.hits.keys()].some((h) => have.has(h)))) bump(names, [tintWord, ...g].filter(Boolean).join(" "), 1 - n / 100); }
  }
  const typed = fold(q), words = [...new Set([complete, ...top(names)])].filter((w) => w && fold(w) !== typed).slice(0, 5);
  return { ids: found.map((f) => f.d.id), colors, words, complete, fixed: terms.some((t) => t.fuzzy) ? complete : "", terms: none.terms };
}

/** Kategori ya da koleksiyon adının aramayla eşleşip eşleşmediği */
export const nameHits = (name: L10n, terms: string[][]) => { const have = new Set(LANGS.flatMap((l) => tokens(name[l] ?? ""))); return terms.length > 0 && terms.some((t) => t.some((x) => have.has(x))); };
