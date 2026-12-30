/** Boş veritabanına başlangıç içeriğini bir kez yükler. Dolu veritabanına dokunmaz. */
import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as t from "../db/schema.ts";
import type { L10n } from "../i18n/config.ts";
import { searchText } from "../search-text.ts";
import { seedCategories, seedCollections, seedColors } from "./catalog.ts";
import { seedPages } from "./pages.ts";
import { seedSettings, seedSite } from "./site.ts";
import { flamovaProducts } from "./flamova.ts";
import { seedImages, seedProducts as fheliaProducts, seedSlug, seedText, type SeedProduct } from "./urunler.ts";

const seedProducts: SeedProduct[] = [...fheliaProducts, ...flamovaProducts];

/** Başlangıç çevirileri otomatik sayılır: panelde Türkçesi değişen metnin diğer dilleri yeniden çevrilir. */
const auto = (v: Record<string, L10n>) => Object.fromEntries(Object.entries(v).filter(([, x]) => x.tr));

export async function seed(db: PgDatabase<PgQueryResultHKT, Record<string, unknown>>) {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(t.documents);
  if (n > 0) return false;
  await db.transaction(async (tx) => {
    const colors = await tx.insert(t.colors).values(seedColors.map(([slug, name, hex], position) => ({ slug, name, hex, position, auto: auto({ name }) }))).returning();
    const color = new Map(colors.map((c) => [c.slug, c]));
    const cats = new Map<string, { id: number; names: (typeof seedCategories)[0]["name"][] }>();
    for (const [i, c] of seedCategories.entries()) {
      const [root] = await tx.insert(t.categories).values({ slug: c.slug, name: c.name, intro: c.intro, image: c.image, position: i, auto: auto({ name: c.name, intro: c.intro }) }).returning();
      const kids = await tx.insert(t.categories).values(c.children.map(([slug, name], position) => ({ parentId: root.id, slug, name, position, auto: auto({ name }) }))).returning();
      for (const k of kids) cats.set(`${c.slug}/${k.slug}`, { id: k.id, names: [c.name, k.name] });
    }
    const cols = await tx.insert(t.collections).values(seedCollections.map((c, position) => ({ slug: c.slug, name: c.name, intro: c.intro, image: c.image, position, auto: auto({ name: c.name, intro: c.intro }) }))).returning();
    const fresh = new Set([...seedProducts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8));
    for (const [i, p] of seedProducts.entries()) {
      const cat = cats.get(p.cat)!, at = new Date(`${p.date}T09:00:00Z`);
      const [row] = await tx.insert(t.products).values({
        slug: seedSlug(p), code: p.code, categoryId: cat.id, status: p.taslak ? "taslak" : "yayinda", season: p.season, name: p.name, description: seedText(p), fabric: p.fabric, care: p.care, keywords: p.keywords ?? "", auto: auto({ name: p.name, description: seedText(p), fabric: p.fabric, care: p.care }),
        searchText: searchText({ code: p.code, name: p.name, keywords: p.keywords ?? "", categories: cat.names, colors: p.colors.map(([c]) => color.get(c)!.name) }),
        saleUnit: "adet", pack: p.sizes.map((size) => ({ size, qty: 1 })), minOrder: 1, position: i, publishedAt: p.taslak ? null : at, createdAt: at,
      }).returning();
      await tx.insert(t.productColors).values(p.colors.map(([c], position) => ({ productId: row.id, colorId: color.get(c)!.id, stock: 0, soldOutSizes: [], position })));
      await tx.insert(t.productImages).values(p.colors.flatMap(([c, count]) => seedImages(p, c, count).map((url) => ({ url, colorId: color.get(c)!.id }))).map((im, position) => ({ ...im, productId: row.id, position })));
      const inCols = cols.filter((_, k) => { const c = seedCollections[k]; return c.seasons?.includes(p.season) || c.cats?.includes(p.cat.split("/")[1]) || (c.fresh && fresh.has(p)); });
      if (inCols.length) await tx.insert(t.collectionProducts).values(inCols.map((c) => ({ collectionId: c.id, productId: row.id, position: i })));
    }
    await tx.insert(t.pages).values(seedPages.map((p, position) => ({ slug: p.slug, kind: p.kind, title: p.title, body: p.body, faqs: p.faqs ?? [], needsReview: p.review, position })));
    await tx.insert(t.documents).values([{ key: "ayarlar", data: seedSettings }, { key: "site-taslak", data: seedSite }, { key: "site-yayin", data: seedSite }]);
  });
  return true;
}
