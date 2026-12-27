"use server";
import { and, desc, eq, inArray, like, notInArray, sql } from "drizzle-orm";
import { z } from "zod";
import * as s from "@/lib/db/schema";
import { fold, pick, slugify } from "@/lib/i18n/config";
import { autoTranslate, nextPending, type Cursor, type TextMap } from "../auto-translate";
import { chain, freeSlug, reindex } from "../products";
import { covers } from "../queries";
import { refresh, run, UserError } from "../run";
import { id, zBulk, zCategory, zCollection, zColor, zProduct, type BulkInput, type CategoryInput, type CollectionInput, type ColorInput, type ProductInput } from "../schemas";

export async function saveProduct(input: ProductInput) {
  const r = await run("editor", zProduct, input, (p, db) => db.transaction(async (d) => {
    const { colors, images, collectionIds, id: pid, ...row } = p, sizes = new Set(p.pack.map((x) => x.size));
    if (!(await d.select({ id: s.categories.id }).from(s.categories).where(eq(s.categories.id, p.categoryId))).length) throw new UserError("Kategori bulunamadı.");
    const slug = await freeSlug(d, p.slug || `${p.name.tr} ${p.code}`, pid), old = pid ? (await d.select({ publishedAt: s.products.publishedAt }).from(s.products).where(eq(s.products.id, pid)).for("no key update"))[0] : undefined, now = pid ? await d.select({ colorId: s.productColors.colorId, stock: s.productColors.stock }).from(s.productColors).where(eq(s.productColors.productId, pid)) : [];
    if (pid && !old) throw new UserError("Ürün bulunamadı. Silinmiş olabilir.");
    const values = { ...row, slug, publishedAt: old?.publishedAt ?? (p.status === "yayinda" ? new Date() : null), updatedAt: new Date() };
    const productId = pid ?? (await d.insert(s.products).values(values).returning({ id: s.products.id }))[0].id;
    if (pid) await d.update(s.products).set(values).where(eq(s.products.id, pid));
    await d.delete(s.productColors).where(eq(s.productColors.productId, productId));
    if (colors.length) await d.insert(s.productColors).values(colors.map(({ was, ...c }, position) => ({ ...c, stock: c.stock === was ? now.find((x) => x.colorId === c.colorId)?.stock ?? c.stock : c.stock, soldOutSizes: c.soldOutSizes.filter((x) => sizes.has(x)), productId, position })));
    await d.delete(s.productImages).where(eq(s.productImages.productId, productId));
    const own = new Set(colors.map((c) => c.colorId));
    if (images.length) await d.insert(s.productImages).values(images.map((i, position) => ({ url: i.url, colorId: i.colorId && own.has(i.colorId) ? i.colorId : null, productId, position })));
    await d.delete(s.collectionProducts).where(and(eq(s.collectionProducts.productId, productId), collectionIds.length ? notInArray(s.collectionProducts.collectionId, collectionIds) : undefined));
    if (collectionIds.length) await d.insert(s.collectionProducts).values(collectionIds.map((collectionId) => ({ collectionId, productId, position: 9999 }))).onConflictDoNothing();
    await reindex(d, [productId]);
    return { id: productId, slug };
  }));
  if (!r.ok) return r;
  // Kayıt tamamlandıktan sonra çevrilir: çeviri aksarsa ürün Türkçe olarak kayıtlı kalır
  const { state, texts } = await autoTranslate("urun", r.data.id);
  refresh();
  return { ok: true as const, data: { ...r.data, state, texts } };
}
/** Elle yazılanlar da dahil bütün dilleri Türkçeden yeniden yazar. */
export async function retranslateProduct(input: number) {
  const r = await run("editor", id, input, async (pid): Promise<TextMap> => {
    const { state, texts } = await autoTranslate("urun", pid, true);
    if (state === "eksik") throw new UserError("Çeviri tamamlanamadı. Biraz sonra yeniden deneyin.");
    return texts;
  });
  if (r.ok) refresh();
  return r;
}
const zCursor = z.object({ kind: z.number().int().min(0).max(9), id: z.number().int().min(0) });
/** Çevirisi eksik kayıtların sıradaki bölümünü çevirir; panel, imleç bitene kadar yeniden çağırır. */
export async function translateNext(input: Cursor) {
  const r = await run("editor", zCursor, input, (c, d) => nextPending(d, c));
  if (r.ok && r.data.done) refresh();
  return r;
}
export async function copyProduct(input: number) {
  const r = await run("editor", id, input, (pid, db) => db.transaction(async (d) => {
    const [p] = await d.select().from(s.products).where(eq(s.products.id, pid));
    if (!p) throw new UserError("Ürün bulunamadı.");
    const codes = new Set((await d.select({ code: s.products.code }).from(s.products)).map((x) => x.code));
    let code = `${p.code}-KOPYA`; for (let n = 2; codes.has(code); n++) code = `${p.code}-KOPYA${n}`;
    const { id: _id, createdAt: _c, ...rest } = p;
    void _id; void _c;
    const [row] = await d.insert(s.products).values({ ...rest, code, slug: await freeSlug(d, `${p.name.tr} ${code}`), status: "taslak", publishedAt: null, bestSeller: false, updatedAt: new Date() }).returning({ id: s.products.id });
    const [cols, imgs] = await Promise.all([d.select().from(s.productColors).where(eq(s.productColors.productId, pid)), d.select().from(s.productImages).where(eq(s.productImages.productId, pid))]);
    if (cols.length) await d.insert(s.productColors).values(cols.map(({ colorId, stock, soldOutSizes, position }) => ({ colorId, stock, soldOutSizes, position, productId: row.id })));
    if (imgs.length) await d.insert(s.productImages).values(imgs.map(({ url, colorId, position }) => ({ url, colorId, position, productId: row.id })));
    await reindex(d, [row.id]);
    return row.id;
  }));
  return r;
}
export async function bulkProducts(input: BulkInput) {
  const r = await run("editor", zBulk, input, (b, db) => db.transaction(async (d) => {
    const mine = inArray(s.products.id, b.ids), now = new Date();
    switch (b.op) {
      case "durum": {
        if (b.value === "yayinda") {
          const [cols, imgs] = await Promise.all([d.selectDistinct({ id: s.productColors.productId }).from(s.productColors).where(inArray(s.productColors.productId, b.ids)), d.selectDistinct({ id: s.productImages.productId }).from(s.productImages).where(inArray(s.productImages.productId, b.ids))]);
          const ready = new Set(cols.map((c) => c.id).filter((x) => imgs.some((i) => i.id === x))), bad = b.ids.filter((x) => !ready.has(x)).length;
          if (bad) throw new UserError(`${bad} üründe renk ya da görsel eksik. Yayınlamak için önce bunları tamamlayın.`);
        }
        await d.update(s.products).set({ status: b.value, updatedAt: now, ...(b.value === "yayinda" && { publishedAt: sql`coalesce(${s.products.publishedAt}, now())` }) }).where(mine); break;
      }
      case "kategori": await d.update(s.products).set({ categoryId: b.value, updatedAt: now }).where(mine); await reindex(d, b.ids); break;
      case "sezon": await d.update(s.products).set({ season: b.value, updatedAt: now }).where(mine); break;
      case "stok": await d.update(s.productColors).set({ stock: b.value, ...(b.value > 0 && { soldOutSizes: [] }) }).where(inArray(s.productColors.productId, b.ids)); break;
      case "cok-satan": await d.update(s.products).set({ bestSeller: b.value, updatedAt: now }).where(mine); break;
      case "yeni": await d.update(s.products).set({ newMode: b.value, updatedAt: now }).where(mine); break;
      case "koleksiyon": await d.insert(s.collectionProducts).values(b.ids.map((productId) => ({ productId, collectionId: b.value, position: 9999 }))).onConflictDoNothing(); break;
      case "sil": await d.delete(s.products).where(mine); break;
    }
    return b.ids.length;
  }));
  if (r.ok) refresh();
  return r;
}

export async function saveCategory(input: CategoryInput) {
  const r = await run("editor", zCategory, input, async (c, d) => {
    const { id: cid, ...row } = c, slug = c.slug || slugify(c.name.tr!), all = await d.select().from(s.categories);
    if (!slug) throw new UserError("Kategori adresi gerekli.");
    if (c.parentId) {
      const up = chain(all, c.parentId);
      if (!up.length) throw new UserError("Üst kategori bulunamadı.");
      if (up.some((x) => x.id === cid)) throw new UserError("Kategori kendi altına taşınamaz.");
      if (up.length > 2) throw new UserError("En fazla üç düzey kategori açılabilir.");
    }
    if (cid) await d.update(s.categories).set({ ...row, slug }).where(eq(s.categories.id, cid));
    const out = cid ?? (await d.insert(s.categories).values({ ...row, slug, position: all.filter((x) => x.parentId === c.parentId).length }).returning({ id: s.categories.id }))[0].id;
    if (cid) await reindex(d);
    return out;
  });
  if (r.ok) { await autoTranslate("kategori", r.data); refresh(); }
  return r;
}
export async function deleteCategory(input: number) {
  const r = await run("editor", id, input, async (cid, d) => {
    const [[kids], [prods]] = await Promise.all([d.select({ n: sql<number>`count(*)::int` }).from(s.categories).where(eq(s.categories.parentId, cid)), d.select({ n: sql<number>`count(*)::int` }).from(s.products).where(eq(s.products.categoryId, cid))]);
    if (kids.n) throw new UserError(`Bu kategorinin ${kids.n} alt kategorisi var. Önce onları silin ya da taşıyın.`);
    if (prods.n) throw new UserError(`Bu kategoride ${prods.n} ürün var. Önce ürünleri başka kategoriye taşıyın.`);
    await d.delete(s.categories).where(eq(s.categories.id, cid));
  });
  if (r.ok) refresh();
  return r;
}
const zOrder = z.object({ table: z.enum(["kategori", "koleksiyon", "renk", "sayfa"]), ids: z.array(id).max(1000) });
export async function saveOrder(input: z.input<typeof zOrder>) {
  const r = await run("editor", zOrder, input, (o, db) => db.transaction(async (d) => {
    const table = { kategori: s.categories, koleksiyon: s.collections, renk: s.colors, sayfa: s.pages }[o.table];
    for (const [position, x] of o.ids.entries()) await d.update(table).set({ position }).where(eq(table.id, x));
  }));
  if (r.ok) refresh();
  return r;
}
export async function saveCollection(input: CollectionInput) {
  const r = await run("editor", zCollection, input, (c, db) => db.transaction(async (d) => {
    const { id: cid, productIds, ...row } = c, slug = c.slug || slugify(c.name.tr!);
    if (!slug) throw new UserError("Koleksiyon adresi gerekli.");
    if (cid) await d.update(s.collections).set({ ...row, slug }).where(eq(s.collections.id, cid));
    const out = cid ?? (await d.insert(s.collections).values({ ...row, slug, position: (await d.select({ n: sql<number>`count(*)::int` }).from(s.collections))[0].n }).returning({ id: s.collections.id }))[0].id;
    await d.delete(s.collectionProducts).where(eq(s.collectionProducts.collectionId, out));
    if (productIds.length) await d.insert(s.collectionProducts).values([...new Set(productIds)].map((productId, position) => ({ collectionId: out, productId, position })));
    return out;
  }));
  if (!r.ok) return r;
  const { texts } = await autoTranslate("koleksiyon", r.data);
  refresh();
  return { ok: true as const, data: { id: r.data, texts } };
}
export async function deleteCollection(input: number) {
  const r = await run("editor", id, input, async (cid, d) => { await d.delete(s.collections).where(eq(s.collections.id, cid)); });
  if (r.ok) refresh();
  return r;
}
export async function saveColor(input: ColorInput) {
  const r = await run("editor", zColor, input, async (c, d) => {
    if (c.id) { await d.update(s.colors).set({ name: c.name, hex: c.hex }).where(eq(s.colors.id, c.id)); await reindex(d); return c.id; }
    const slug = slugify(c.name.tr!);
    if (!slug) throw new UserError("Renk adını Latin harfleriyle yazın.");
    return (await d.insert(s.colors).values({ slug, name: c.name, hex: c.hex, position: (await d.select({ n: sql<number>`count(*)::int` }).from(s.colors))[0].n }).returning({ id: s.colors.id }))[0].id;
  });
  if (r.ok) { await autoTranslate("renk", r.data); refresh(); }
  return r;
}
export async function deleteColor(input: number) {
  const r = await run("editor", id, input, async (cid, d) => {
    const [{ n }] = await d.select({ n: sql<number>`count(*)::int` }).from(s.productColors).where(eq(s.productColors.colorId, cid));
    if (n) throw new UserError(`Bu renk ${n} üründe kullanılıyor.`);
    await d.delete(s.colors).where(eq(s.colors.id, cid));
  });
  if (r.ok) refresh();
  return r;
}
/** Hızlı arama: her sözcük ad, kod, renk ya da kategoride geçmelidir. */
export async function findProducts(input: string) {
  return run("izleyici", z.string().trim().min(1).max(60), input, async (q, d) => {
    const words = fold(q).split(" ").filter(Boolean).slice(0, 6);
    const rows = await d.select({ id: s.products.id, code: s.products.code, name: s.products.name }).from(s.products).where(and(...words.map((w) => like(s.products.searchText, `%${w.replace(/[\\%_]/g, "\\$&")}%`)))).orderBy(desc(s.products.updatedAt)).limit(8), imgs = await covers(rows.map((r) => r.id));
    return rows.map((r) => ({ ...r, name: pick(r.name, "tr"), image: imgs.get(r.id) ?? "" }));
  });
}
