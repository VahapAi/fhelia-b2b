import "server-only";
import { and, asc, eq, inArray, like, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { cache } from "react";
import { db, hasDb } from "./db";
import * as s from "./db/schema";
import type { IndexRow } from "./filters";
import { fold, type L10n } from "./i18n/config";
import { seedSettings, seedSite } from "./seed/site";
import type { SiteDoc } from "./site/doc";
import type { Card, Category, Collection, Product, Settings, Stock } from "./types";

/** Paneldeki her kayıt bu etiketi yeniler (src/lib/admin/refresh.ts). */
export const TAG = "icerik";
const VERSION = `${hasDb() ? "db" : "gecici"}-${process.env.VERCEL_DEPLOYMENT_ID ?? "yerel"}`;
const cached = <A extends unknown[], R>(name: string, fn: (...a: A) => Promise<R>) => cache(unstable_cache(fn, [name, VERSION], { tags: [TAG], revalidate: 86400 }));

const readDoc = async (key: string) => (await (await db()).select().from(s.documents).where(eq(s.documents.key, key)))[0]?.data;
export const withDefaults = (d: Partial<Settings> | undefined): Settings => ({ ...seedSettings, ...d, social: { ...seedSettings.social, ...d?.social }, company: { ...seedSettings.company, ...d?.company }, messages: { ...seedSettings.messages, ...d?.messages }, seo: { ...seedSettings.seo, ...d?.seo } });
export const getSettings = cached("ayarlar", async () => withDefaults((await readDoc("ayarlar")) as Partial<Settings> | undefined));
const published = cached("site", async () => ((await readDoc("site-yayin")) as SiteDoc | undefined) ?? seedSite);
/** Panelden önizleme açıksa taslağı, değilse yayındaki tasarımı verir. */
export const getSite = cache(async () => ((await draftMode()).isEnabled ? (((await readDoc("site-taslak")) as SiteDoc | undefined) ?? seedSite) : published()));
export const getColors = cached("renkler", async () => (await db()).select({ slug: s.colors.slug, name: s.colors.name, hex: s.colors.hex }).from(s.colors).orderBy(asc(s.colors.position), asc(s.colors.id)));

type CatRow = typeof s.categories.$inferSelect;
export function buildTree(rows: CatRow[], counts = new Map<number, number>(), onlyVisible = true) {
  const make = (parentId: number | null, prefix: string): Category[] => rows.filter((r) => r.parentId === parentId && (!onlyVisible || r.visible)).sort((a, b) => a.position - b.position || a.id - b.id).map((r) => {
    const path = prefix ? `${prefix}/${r.slug}` : r.slug, children = make(r.id, path);
    return { id: r.id, parentId: r.parentId, slug: r.slug, path, name: r.name, intro: r.intro, image: r.image, seoTitle: r.seoTitle, seoDescription: r.seoDescription, children, count: (counts.get(r.id) ?? 0) + children.reduce((n, c) => n + c.count, 0) };
  });
  return make(null, "");
}
export const flat = (tree: Category[]): Category[] => tree.flatMap((c) => [c, ...flat(c.children)]);
export const getCategories = cached("kategoriler", async () => {
  const d = await db();
  const [rows, counts] = await Promise.all([d.select().from(s.categories), d.select({ id: s.products.categoryId, n: sql<number>`count(*)::int` }).from(s.products).where(eq(s.products.status, "yayinda")).groupBy(s.products.categoryId)]);
  return buildTree(rows, new Map(counts.map((c) => [c.id, c.n])));
});

/** Stok takibi kapalıyken sayılara bakılmaz, müşteriye "stok için sorun" yazılır. */
const colorStock = (p: { madeToOrder: boolean }, stock: number, { lowStock: low, stockTracking }: Settings): Stock => (p.madeToOrder ? "uretim" : !stockTracking ? "sor" : stock <= 0 ? "tukendi" : stock <= low ? "sinirli" : "stokta");
const BEST: Stock[] = ["stokta", "sinirli", "sor", "uretim", "tukendi"];
const bestOf = (list: Stock[]): Stock => BEST.find((b) => list.includes(b)) ?? "tukendi";
export const isNewAt = (r: { newMode: string; at: number }, days: number) => r.newMode === "evet" || (r.newMode === "oto" && r.at > Date.now() - days * 864e5);

const pathOf = (cats: CatRow[], id: number) => {
  const out: CatRow[] = [];
  for (let c = cats.find((x) => x.id === id); c && out.length < 5; c = cats.find((x) => x.id === c!.parentId)) out.unshift(c);
  return out;
};
/** Yayındaki tüm ürünlerin hafif dizini. Filtre, sıralama ve sayılar bunun üzerinden hesaplanır. */
export const getIndex = cached("dizin", async (): Promise<IndexRow[]> => {
  const d = await db(), settings = await getSettings();
  const [rows, cats, cols] = await Promise.all([
    d.select().from(s.products).where(eq(s.products.status, "yayinda")), d.select().from(s.categories),
    d.select({ productId: s.productColors.productId, slug: s.colors.slug, stock: s.productColors.stock }).from(s.productColors).innerJoin(s.colors, eq(s.colors.id, s.productColors.colorId)),
  ]);
  const byProduct = Map.groupBy(cols, (c) => c.productId);
  return rows.map((p) => {
    const colors = (byProduct.get(p.id) ?? []).map((c) => ({ slug: c.slug, stock: colorStock(p, c.stock, settings) }));
    return { id: p.id, code: p.code, name: p.name, path: pathOf(cats, p.categoryId).map((c) => c.slug), sizes: p.pack.map((x) => x.size), colors, season: p.season, stock: bestOf(colors.map((c) => c.stock)), best: p.bestSeller, position: p.position, at: (p.publishedAt ?? p.createdAt).getTime(), newMode: p.newMode };
  });
});

/** İçinde ürün olmayan bölümlerin adresleri. Menüde, kapakta ve kutularda gösterilmez; ürün eklenince kendiliğinden geri gelir. Taslakta hepsi görünür. */
export const getEmptyPaths = cache(async (): Promise<string[]> => {
  if ((await draftMode()).isEnabled) return [];
  const [tree, index] = await Promise.all([getCategories(), getIndex()]);
  return [...flat(tree).filter((c) => !c.count).map((c) => `/kategori/${c.path}`), ...(index.some((r) => r.best) ? [] : ["/cok-satanlar"])];
});

async function cardsRaw(ids: number[]): Promise<(Card & { gallery: Product["gallery"] })[]> {
  if (!ids.length) return [];
  const d = await db(), settings = await getSettings();
  const [rows, cats, cols, images] = await Promise.all([
    d.select().from(s.products).where(and(inArray(s.products.id, ids), eq(s.products.status, "yayinda"))), d.select().from(s.categories),
    d.select({ productId: s.productColors.productId, colorId: s.colors.id, slug: s.colors.slug, name: s.colors.name, hex: s.colors.hex, stock: s.productColors.stock, soldOutSizes: s.productColors.soldOutSizes }).from(s.productColors).innerJoin(s.colors, eq(s.colors.id, s.productColors.colorId)).where(inArray(s.productColors.productId, ids)).orderBy(asc(s.productColors.position), asc(s.productColors.id)),
    d.select().from(s.productImages).where(inArray(s.productImages.productId, ids)).orderBy(asc(s.productImages.position), asc(s.productImages.id)),
  ]);
  const cards = rows.map((p) => {
    const mine = images.filter((i) => i.productId === p.id), path = pathOf(cats, p.categoryId);
    const colors = cols.filter((c) => c.productId === p.id).map((c) => ({ slug: c.slug, name: c.name, hex: c.hex, stock: colorStock(p, c.stock, settings), soldOutSizes: c.soldOutSizes, image: (mine.find((i) => i.colorId === c.colorId) ?? mine[0])?.url ?? "", more: mine.filter((i) => i.colorId === c.colorId).slice(1, 3).map((i) => i.url), id: c.colorId }));
    return {
      id: p.id, slug: p.slug, code: p.code, name: p.name, category: path.at(-1)?.name ?? {}, categoryPath: path.map((c) => c.slug).join("/"), pack: p.pack, saleUnit: p.saleUnit, minOrder: p.minOrder,
      stock: bestOf(colors.map((c) => c.stock)), isNew: isNewAt({ newMode: p.newMode, at: (p.publishedAt ?? p.createdAt).getTime() }, settings.newDays), images: mine.slice(0, 4).map((i) => i.url),
      gallery: mine.map((i) => ({ url: i.url, color: colors.find((c) => c.id === i.colorId)?.slug ?? null })), colors: colors.map(({ slug, name, hex, stock, soldOutSizes, image, more }) => ({ slug, name, hex, stock, soldOutSizes, image, more })),
    };
  });
  return ids.flatMap((id) => cards.find((c) => c.id === id) ?? []);
}
export const getCards = async (ids: number[]): Promise<Card[]> => (await cardsRaw(ids)).map((c) => { const card: Card & { gallery?: unknown } = { ...c }; delete card.gallery; return card; });

export const getProduct = cached("urun", async (slug: string): Promise<Product | null> => {
  const d = await db();
  const [p] = await d.select().from(s.products).where(and(eq(s.products.slug, slug), eq(s.products.status, "yayinda")));
  if (!p) return null;
  const [[card], cats] = await Promise.all([cardsRaw([p.id]), d.select().from(s.categories)]);
  const path = pathOf(cats, p.categoryId);
  return { ...card, description: p.description, fabric: p.fabric, care: p.care, season: p.season, seoTitle: p.seoTitle, seoDescription: p.seoDescription, categoryId: p.categoryId, crumbs: path.map((c, i) => ({ name: c.name, path: path.slice(0, i + 1).map((x) => x.slug).join("/") })) };
});
export async function getSimilar(p: Product, count = 8) {
  const index = await getIndex(), leaf = p.categoryPath, root = leaf.split("/")[0], mine = index.find((r) => r.id === p.id);
  const score = (r: IndexRow) => (r.path.join("/") === leaf ? 4 : 0) + (r.path[0] === root ? 2 : 0) + (r.season === mine?.season ? 1 : 0) - (r.stock === "tukendi" ? 3 : 0);
  return getCards(index.filter((r) => r.id !== p.id && r.path[0] === root).sort((a, b) => score(b) - score(a) || b.at - a.at).slice(0, count).map((r) => r.id));
}

export const getCollections = cached("koleksiyonlar", async (): Promise<Collection[]> =>
  (await (await db()).select().from(s.collections).where(eq(s.collections.visible, true)).orderBy(asc(s.collections.position), asc(s.collections.id))).map(({ id, slug, name, intro, image, seoTitle, seoDescription }) => ({ id, slug, name, intro, image, seoTitle, seoDescription })));
export const getCollectionIds = cached("koleksiyon-urunleri", async (id: number) => (await (await db()).select({ id: s.collectionProducts.productId }).from(s.collectionProducts).where(eq(s.collectionProducts.collectionId, id)).orderBy(asc(s.collectionProducts.position))).map((r) => r.id));

export const getPage = cached("sayfa", async (slug: string) => {
  const [p] = await (await db()).select().from(s.pages).where(and(eq(s.pages.slug, slug), eq(s.pages.visible, true)));
  return p ? { ...p, updatedAt: p.updatedAt.toISOString() } : null;
});
export const getPageSlugs = cached("sayfalar", async () => (await (await db()).select({ slug: s.pages.slug, at: s.pages.updatedAt }).from(s.pages).where(eq(s.pages.visible, true)).orderBy(asc(s.pages.position))).map((p) => ({ slug: p.slug, at: p.at.toISOString() })));
export const getProductSlugs = cached("urun-yollari", async () => (await (await db()).select({ slug: s.products.slug, at: s.products.updatedAt }).from(s.products).where(eq(s.products.status, "yayinda"))).map((p) => ({ slug: p.slug, at: p.at.toISOString() })));

/** Her sözcüğün geçtiği ürünler. Model koduyla birebir başlayanlar öne gelir. */
export async function searchIds(q: string, limit = 500): Promise<number[]> {
  const words = fold(q).split(" ").filter(Boolean).slice(0, 6);
  if (!words.length) return [];
  const esc = (w: string) => `%${w.replace(/[\\%_]/g, "\\$&")}%`, code = fold(q).replace(/[^a-z0-9]/g, "");
  const rows = await (await db()).select({ id: s.products.id }).from(s.products)
    .where(and(eq(s.products.status, "yayinda"), ...words.map((w) => like(s.products.searchText, esc(w)))))
    .orderBy(sql`case when ${code} <> '' and lower(regexp_replace(${s.products.code}, '[^a-zA-Z0-9]', '', 'g')) like ${`${code}%`} then 0 else 1 end`, sql`${s.products.bestSeller} desc`, sql`${s.products.publishedAt} desc nulls last`).limit(limit);
  return rows.map((r) => r.id);
}
export type { L10n };
