import "server-only";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { cached, flat, getCards, getCategories, getCollections, getColors, getIndex } from "./catalog";
import { db } from "./db";
import * as s from "./db/schema";
import { sortRows } from "./filters";
import { pick, type Lang } from "./i18n/config";
import { match, nameHits, prepare, type Doc } from "./search-match";
import type { Card, Category, SearchItem, SearchLink, SearchResult, SearchStart } from "./types";

/** Ürün dizininde olmayan arama bilgisi: anahtar kelimeler ve koleksiyon üyelikleri */
const getExtra = cached("arama-eki", async () => {
  const d = await db(), [words, members] = await Promise.all([d.select({ id: s.products.id, keywords: s.products.keywords }).from(s.products).where(eq(s.products.status, "yayinda")), d.select({ c: s.collectionProducts.collectionId, p: s.collectionProducts.productId }).from(s.collectionProducts)]);
  return { stamp: Date.now(), words: words.filter((w) => w.keywords).map((w) => [w.id, w.keywords] as const), members: members.map((m) => [m.c, m.p] as const) };
});

/** Hazırlanmış dizin, içerik değişene kadar süreçte durur */
const memo = new Map<Lang, { stamp: number; docs: Doc[] }>();
async function getDocs(lang: Lang) {
  const [extra, index, tree, colors, collections] = await Promise.all([getExtra(), getIndex(), getCategories(), getColors(), getCollections()]), old = memo.get(lang);
  if (old?.stamp === extra.stamp && old.docs.length === index.length) return old.docs;
  const words = new Map(extra.words), cats = new Map(flat(tree).map((c) => [c.path, c.name])), color = new Map(colors.map((c) => [c.slug, c])), cols = new Map(collections.map((c) => [c.id, c.name])), inCols = Map.groupBy(extra.members, ([, p]) => p);
  const docs = prepare(index.map((r) => ({
    id: r.id, code: r.code, name: r.name, best: r.best, at: r.at, keywords: words.get(r.id) ?? "", categories: r.path.flatMap((_, i) => cats.get(r.path.slice(0, i + 1).join("/")) ?? []),
    colors: r.colors.flatMap((c) => color.get(c.slug) ?? []), collections: (inCols.get(r.id) ?? []).flatMap(([c]) => cols.get(c) ?? []),
  })), lang);
  memo.set(lang, { stamp: extra.stamp, docs });
  return docs;
}

export async function searchProducts(q: string, lang: Lang) {
  const m = match(q, await getDocs(lang), lang);
  return { ids: m.ids, fixed: m.fixed };
}

const item = (c: Card, lang: Lang, color = ""): SearchItem => ({ id: c.id, slug: c.slug, code: c.code, name: pick(c.name, lang), image: c.colors.find((x) => x.slug === color)?.image || c.images[0] || "", color });
/** İçinde ürün olan en alt kategoriler. Birden çok ana bölüm varsa adın önüne bölüm yazılır. */
function leaves(tree: Category[], lang: Lang) {
  const roots = tree.filter((c) => c.count > 0);
  return roots.flatMap((r) => (r.children.length ? flat(r.children) : [r]).filter((c) => c.count > 0).map((c) => ({ c, name: roots.length > 1 && c !== r ? `${pick(r.name, lang)} · ${pick(c.name, lang)}` : pick(c.name, lang) })));
}

export async function searchAll(q: string, lang: Lang): Promise<SearchResult> {
  const m = match(q, await getDocs(lang), lang), [index, tree, collections, extra] = await Promise.all([getIndex(), getCategories(), getCollections(), getExtra()]), cards = await getCards(m.ids.slice(0, 8)), found = new Set(m.ids);
  const paths = new Map<string, number>();
  for (const r of index) if (found.has(r.id)) { const p = r.path.join("/"); paths.set(p, (paths.get(p) ?? 0) + 1); }
  const inside = new Map<number, number>();
  for (const [c, p] of extra.members) if (found.has(p)) inside.set(c, (inside.get(c) ?? 0) + 1);
  // Adı eşleşenler önce, sonra sonuçların en çok bulunduğu yerler
  const rank = <T,>(list: T[], named: (x: T) => boolean, count: (x: T) => number, max: number) => list.map((x) => ({ x, n: (named(x) ? 1e6 : 0) + count(x) })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n).slice(0, max).map((r) => r.x);
  return {
    total: m.ids.length, items: cards.map((c) => item(c, lang, m.colors.get(c.id))), words: m.words, complete: m.complete, fixed: m.fixed,
    categories: rank(leaves(tree, lang), ({ c }) => nameHits(c.name, m.terms), ({ c }) => paths.get(c.path) ?? 0, 5).map(({ c, name }): SearchLink => ({ name, href: `/kategori/${c.path}`, image: "" })),
    collections: rank(collections, (c) => nameHits(c.name, m.terms), (c) => inside.get(c.id) ?? 0, 4).map((c): SearchLink => ({ name: pick(c.name, lang), href: `/koleksiyon/${c.slug}`, image: "" })),
  };
}

/** Son 60 günde en az iki kez aranan sözcükler; yeterli arama yoksa en çok ürünü olan kategori ve renklerle tamamlanır. */
const getPopular = cached("populer-aramalar", async (lang: Lang) => (await (await db()).select({ term: s.searchTerms.term }).from(s.searchTerms).where(and(eq(s.searchTerms.lang, lang), gte(s.searchTerms.hits, 2), gte(s.searchTerms.updatedAt, sql`now() - interval '60 days'`))).orderBy(desc(s.searchTerms.hits)).limit(6)).map((r) => r.term), 3600);

/** Panel yazılmadan önceki içerik. Yeni sezon: varsa "yeni-sezon" koleksiyonundakiler, sonra en yeniler. */
export async function searchStart(lang: Lang): Promise<SearchStart> {
  const [index, tree, colors, asked, collections, extra] = await Promise.all([getIndex(), getCategories(), getColors(), getPopular(lang), getCollections(), getExtra()]), low = (v: string) => v.toLocaleLowerCase(lang);
  const cats = leaves(tree, lang).sort((a, b) => b.c.count - a.c.count), newest = sortRows(index, "yeni", lang), season = collections.find((c) => c.slug === "yeni-sezon")?.id, inSeason = new Set(extra.members.filter(([c]) => c === season).map(([, p]) => p)), fresh = [...newest.filter((r) => inSeason.has(r.id)), ...newest.filter((r) => !inSeason.has(r.id))].slice(0, 4), shown = new Set(fresh.map((r) => r.id)), top = cats.slice(0, 6);
  const covers = top.map(({ c }) => { const mine = newest.filter((r) => `${r.path.join("/")}/`.startsWith(`${c.path}/`)); return (mine.find((r) => !shown.has(r.id)) ?? mine[0])?.id ?? 0; });
  const cards = new Map((await getCards([...new Set([...shown, ...covers])].filter(Boolean))).map((c) => [c.id, c]));
  const used = new Map<string, number>(); for (const r of index) for (const c of r.colors) used.set(c.slug, (used.get(c.slug) ?? 0) + 1);
  const tones = colors.filter((c) => used.has(c.slug)).sort((a, b) => used.get(b.slug)! - used.get(a.slug)!).slice(0, 2).map((c) => low(pick(c.name, lang)));
  return {
    popular: [...new Set([...asked, ...top.slice(0, 4).map(({ c }) => low(pick(c.name, lang))), ...tones])].slice(0, 6),
    categories: top.map(({ c, name }, i) => ({ name, href: `/kategori/${c.path}`, image: c.image || cards.get(covers[i])?.images[0] || "" })),
    fresh: fresh.flatMap((r) => { const c = cards.get(r.id); return c ? [item(c, lang)] : []; }),
  };
}

/** Müşterinin seçtiği arama sayılır. Yazılan metin değil, katalogdaki karşılığı saklanır: kişisel bilgi ya da uygunsuz söz listeye giremez. */
export async function recordTerm(q: string, lang: Lang) {
  const m = match(q, await getDocs(lang), lang), term = m.complete.slice(0, 60);
  if (!m.ids.length || term.length < 3) return;
  await (await db()).insert(s.searchTerms).values({ term, lang }).onConflictDoUpdate({ target: [s.searchTerms.term, s.searchTerms.lang], set: { hits: sql`${s.searchTerms.hits} + 1`, updatedAt: new Date() } });
}
