"use server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import * as s from "@/lib/db/schema";
import { freeSlug, reindex } from "../products";
import { refresh, run, UserError } from "../run";
import { plan, readTable } from "../transfer";

const zFile = z.instanceof(FormData, { message: "Dosya seçilmedi." });
const table = (form: FormData) => { const f = form.get("dosya"); if (!(f instanceof File) || !f.size) throw new UserError("Dosya seçilmedi."); return readTable(f); };

/** Önce ne değişeceğini gösterir; hiçbir şey kaydetmez. */
export async function previewImport(form: FormData) {
  return run("editor", zFile, form, async (f, d) => { const p = await plan(d, await table(f)); return { create: p.create, update: p.update, errors: p.errors.slice(0, 200), errorCount: p.errors.length }; });
}
/** Dosyada tek bir hata bile varsa hiçbir satır yazılmaz. */
export async function applyImport(form: FormData) {
  const r = await run("editor", zFile, form, async (f, db) => {
    const rows = await table(f);
    return db.transaction(async (d) => {
      const p = await plan(d, rows), touched: number[] = [];
      if (p.errors.length) throw new UserError(`Dosyada ${p.errors.length} hata var. Düzeltip yeniden yükleyin.`);
      for (const c of p.changes) {
        let pid = c.id;
        const live = c.values.status === "yayinda" ? { publishedAt: sql`coalesce(${s.products.publishedAt}, now())` } : {};
        if (pid) await d.update(s.products).set({ ...c.values, ...live, updatedAt: new Date() }).where(eq(s.products.id, pid));
        else pid = (await d.insert(s.products).values({ ...c.values, code: c.code, categoryId: c.values.categoryId!, slug: await freeSlug(d, `${c.values.name!.tr} ${c.code}`) }).returning({ id: s.products.id }))[0].id;
        if (c.colors) {
          const old = await d.select().from(s.productColors).where(eq(s.productColors.productId, pid));
          await d.delete(s.productColors).where(eq(s.productColors.productId, pid));
          if (c.colors.length) await d.insert(s.productColors).values(c.colors.map((x, position) => ({ ...x, productId: pid!, position, soldOutSizes: old.find((o) => o.colorId === x.colorId)?.soldOutSizes ?? [] })));
        }
        if (c.collectionIds) {
          await d.delete(s.collectionProducts).where(eq(s.collectionProducts.productId, pid));
          if (c.collectionIds.length) await d.insert(s.collectionProducts).values([...new Set(c.collectionIds)].map((collectionId) => ({ collectionId, productId: pid!, position: 9999 })));
        }
        touched.push(pid);
      }
      await reindex(d, touched);
      return { create: p.create, update: p.update };
    });
  });
  if (r.ok) refresh();
  return r;
}
