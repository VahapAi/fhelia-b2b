import "server-only";
import { and, asc, desc, eq, gt, inArray, like, sql } from "drizzle-orm";
import * as s from "../db/schema";
import { db } from "../db";
import { fold, pick } from "../i18n/config";
import type { Settings } from "../types";
import { chain } from "./products";

export async function options() {
  const d = await db(), [cats, colors, collections] = await Promise.all([d.select().from(s.categories).orderBy(asc(s.categories.position)), d.select({ id: s.colors.id, name: s.colors.name, hex: s.colors.hex }).from(s.colors).orderBy(asc(s.colors.position)), d.select({ id: s.collections.id, name: s.collections.name }).from(s.collections).orderBy(asc(s.collections.position))]);
  const tree = (parent: number | null): typeof cats => cats.filter((c) => c.parentId === parent).flatMap((c) => [c, ...tree(c.id)]);
  return { categories: tree(null).map((c) => ({ id: c.id, label: chain(cats, c.id).map((x) => x.name.tr).join(" / ") })), colors, collections };
}
// Alt sorgularda dış tablonun adı elle yazılır: Drizzle tek tablolu sorguda sütunu "id" diye kısaltır ve alt sorgunun kendi id alanına bağlanır.
/** Ürün seçicilerde kullanılan kısa liste */
export async function picks() {
  const d = await db(), [rows, imgs] = await Promise.all([d.select({ id: s.products.id, code: s.products.code, name: s.products.name, categoryId: s.products.categoryId }).from(s.products).where(sql`${s.products.status} <> 'arsiv'`).orderBy(desc(s.products.id)), covers()]);
  return rows.map((r) => ({ ...r, name: pick(r.name, "tr"), image: imgs.get(r.id) ?? "" }));
}
export async function covers(ids?: number[]) {
  const rows = await (await db()).selectDistinctOn([s.productImages.productId], { id: s.productImages.productId, url: s.productImages.url }).from(s.productImages).where(ids ? inArray(s.productImages.productId, ids.length ? ids : [0]) : undefined).orderBy(asc(s.productImages.productId), asc(s.productImages.position), asc(s.productImages.id));
  return new Map(rows.map((r) => [r.id, r.url]));
}
const SIZE = 50;
export async function productTable(q: { q: string; durum: string; kategori: string; stok: string; sayfa: number }, { lowStock: low, stockTracking }: Settings) {
  const d = await db(), cats = await d.select().from(s.categories), stock = sql<number>`coalesce((select max(stock) from product_colors c where c.product_id = "products"."id"), 0)`;
  const inside = (id: number): number[] => [id, ...cats.filter((c) => c.parentId === id).flatMap((c) => inside(c.id))], words = fold(q.q).split(" ").filter(Boolean).slice(0, 6);
  const where = and(
    ...words.map((w) => like(s.products.searchText, `%${w.replace(/[\\%_]/g, "\\$&")}%`)), q.durum ? eq(s.products.status, q.durum as "taslak") : undefined, Number(q.kategori) ? inArray(s.products.categoryId, inside(Number(q.kategori))) : undefined,
    q.stok === "tukendi" ? sql`not ${s.products.madeToOrder} and ${stock} <= 0` : q.stok === "sinirli" ? sql`not ${s.products.madeToOrder} and ${stock} between 1 and ${low}` : q.stok === "stokta" ? sql`(${s.products.madeToOrder} or ${stock} > ${low})` : undefined,
  );
  const [[{ n }], by, rows] = await Promise.all([d.select({ n: sql<number>`count(*)::int` }).from(s.products).where(where), d.select({ status: s.products.status, n: sql<number>`count(*)::int` }).from(s.products).groupBy(s.products.status), d.select({ id: s.products.id, code: s.products.code, name: s.products.name, categoryId: s.products.categoryId, status: s.products.status, unit: s.products.saleUnit, made: s.products.madeToOrder, best: s.products.bestSeller, at: s.products.updatedAt, stock, total: sql<number>`coalesce((select sum(stock) from product_colors c where c.product_id = "products"."id"), 0)::int` }).from(s.products).where(where).orderBy(desc(s.products.updatedAt), desc(s.products.id)).limit(SIZE).offset((q.sayfa - 1) * SIZE)]);
  const imgs = await covers(rows.map((r) => r.id));
  return { total: n, counts: Object.fromEntries(by.map((b) => [b.status, b.n])) as Record<string, number>, pages: Math.max(1, Math.ceil(n / SIZE)), rows: rows.map((r) => ({ id: r.id, code: r.code, name: pick(r.name, "tr"), category: chain(cats, r.categoryId).map((c) => c.name.tr).join(" / "), status: r.status, image: imgs.get(r.id) ?? "", stock: r.made ? "Siparişe göre" : !stockTracking ? "Takip kapalı" : r.stock <= 0 ? "Tükendi" : `${r.total} ${r.unit}`, tone: r.made || !stockTracking ? "text-soft" : r.stock <= 0 ? "text-danger" : r.stock <= low ? "text-warn" : "", best: r.best, updated: when(r.at) })) };
}
/** Özet sayfasındaki kısa listeler */
export async function recent() {
  const d = await db(), [items, requests] = await Promise.all([d.select({ id: s.products.id, code: s.products.code, name: s.products.name, status: s.products.status, at: s.products.updatedAt }).from(s.products).orderBy(desc(s.products.updatedAt), desc(s.products.id)).limit(5), d.select({ token: s.orderRequests.token, items: s.orderRequests.items, lang: s.orderRequests.lang, seen: s.orderRequests.seen, at: s.orderRequests.createdAt }).from(s.orderRequests).where(gt(s.orderRequests.expiresAt, new Date())).orderBy(desc(s.orderRequests.createdAt)).limit(5)]), imgs = await covers(items.map((p) => p.id));
  return { items: items.map((p) => ({ ...p, name: pick(p.name, "tr"), image: imgs.get(p.id) ?? "", at: when(p.at) })), requests: requests.map((r) => ({ ...r, at: when(r.at) })) };
}
export const when = (d: Date | null) => (d ? d.toLocaleString("tr-TR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }) : "Hiç girmedi");
