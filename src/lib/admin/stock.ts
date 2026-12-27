import "server-only";
import { asc, eq, inArray, sql } from "drizzle-orm";
import type { OrderLine, StockUse } from "../crm";
import type { DB } from "../db";
import * as s from "../db/schema";
import { pick } from "../i18n/config";

/** Siparişin stoktan alması gerekenle daha önce aldığı arasındaki farkı bulur; `apply` çağrılana kadar hiçbir şey yazmaz.
 *  Stok renk başına tutulur (seri satışta seri). `lines` boşsa alınanların tümü geri verilir. Ürünler kilitlenir, aynı anda onaylanan iki sipariş aynı stoğu alamaz. */
export async function planStock(d: DB, lines: OrderLine[] | null, old: StockUse[] | null) {
  const want = (lines ?? []).filter((l) => l.productId && l.color), ids = [...new Set([...want.map((l) => l.productId!), ...(old ?? []).map((o) => o.productId)])].sort((a, b) => a - b);
  if (!ids.length) return { use: lines ? [] : null, short: [] as string[], moved: 0, apply: async () => {} };
  const products = await d.select({ id: s.products.id, code: s.products.code, unit: s.products.saleUnit, made: s.products.madeToOrder }).from(s.products).where(inArray(s.products.id, ids)).orderBy(asc(s.products.id)).for("no key update");
  const rows = await d.select({ id: s.productColors.id, productId: s.productColors.productId, colorId: s.productColors.colorId, stock: s.productColors.stock, slug: s.colors.slug, name: s.colors.name }).from(s.productColors).innerJoin(s.colors, eq(s.colors.id, s.productColors.colorId)).where(inArray(s.productColors.productId, ids));
  const use: StockUse[] = [], short: string[] = [], change: { id: number; by: number }[] = [];
  for (const r of rows) {
    const p = products.find((x) => x.id === r.productId)!, was = old?.find((o) => o.productId === r.productId && o.colorId === r.colorId), mine = want.filter((l) => l.productId === r.productId && l.color === r.slug && l.saleUnit === p.unit);
    // Siparişe göre üretilen üründe stok tutulmaz
    const units = p.made && !was ? 0 : mine.reduce((n, l) => n + l.sizes.reduce((a, x) => a + x.units, 0), 0), more = units - (was?.units ?? 0);
    if (!units && !was) continue;
    const got = more > 0 ? Math.min(more, r.stock) : 0, taken = more > 0 ? (was?.taken ?? 0) + got : Math.min(was?.taken ?? 0, units), by = (was?.taken ?? 0) - taken;
    if (got < more) short.push(`${p.code} ${pick(r.name, "tr")}: stokta ${r.stock} ${p.unit} var, ${more} ${p.unit} gerekiyor`);
    if (units) use.push({ productId: r.productId, colorId: r.colorId, units, taken });
    if (by) change.push({ id: r.id, by });
  }
  return { use: lines ? use : null, short, moved: change.reduce((n, c) => n + c.by, 0) || (change.length ? 1 : 0), apply: async () => { for (const c of change) await d.update(s.productColors).set({ stock: sql`${s.productColors.stock} + ${c.by}` }).where(eq(s.productColors.id, c.id)); } };
}
