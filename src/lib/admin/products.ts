import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import * as s from "../db/schema";
import type { DB } from "../db";
import { slugify, type L10n } from "../i18n/config";
import { searchText } from "../search-text";
import { UserError } from "./run";

type CatRow = { id: number; parentId: number | null; slug: string; name: L10n };
export const chain = (cats: CatRow[], id: number) => { const out: CatRow[] = []; for (let c = cats.find((x) => x.id === id); c && out.length < 6; c = cats.find((x) => x.id === c!.parentId)) out.unshift(c); return out; };
/** Ürün, kategori ya da renk adı değişince arama metni yeniden yazılır. */
export async function reindex(d: DB, only?: number[]) {
  if (only && !only.length) return;
  const [rows, cats, cols] = await Promise.all([
    d.select({ id: s.products.id, code: s.products.code, name: s.products.name, keywords: s.products.keywords, categoryId: s.products.categoryId, old: s.products.searchText }).from(s.products).where(only ? inArray(s.products.id, only) : undefined),
    d.select({ id: s.categories.id, parentId: s.categories.parentId, slug: s.categories.slug, name: s.categories.name }).from(s.categories),
    d.select({ productId: s.productColors.productId, name: s.colors.name }).from(s.productColors).innerJoin(s.colors, eq(s.colors.id, s.productColors.colorId)).where(only ? inArray(s.productColors.productId, only) : undefined).orderBy(asc(s.productColors.position)),
  ]);
  for (const p of rows) {
    const text = searchText({ ...p, categories: chain(cats, p.categoryId).map((c) => c.name), colors: cols.filter((c) => c.productId === p.id).map((c) => c.name) });
    if (text !== p.old) await d.update(s.products).set({ searchText: text }).where(eq(s.products.id, p.id));
  }
}
/** İstenen adres doluysa sonuna sayı ekler. */
export async function freeSlug(d: DB, wanted: string, selfId?: number) {
  const base = slugify(wanted);
  if (!base) throw new UserError("Adres oluşturulamadı. Adı ya da adresi Latin harfleriyle yazın.");
  const taken = new Set((await d.select({ id: s.products.id, slug: s.products.slug }).from(s.products)).filter((r) => r.id !== selfId).map((r) => r.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}
