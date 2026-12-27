"use server";
import { and, desc, eq, notInArray, sql } from "drizzle-orm";
import { z } from "zod";
import { withDefaults } from "@/lib/catalog";
import * as s from "@/lib/db/schema";
import { LANGS } from "@/lib/i18n/config";
import { zSite, type SiteDoc } from "@/lib/site/doc";
import { removeFile } from "../files";
import { refresh, run, UserError } from "../run";
import { id, ids, zPage, zSettings, type PageInput } from "../schemas";

const zDraft = z.object({ rev: z.number().int(), doc: zSite });
/** Taslağı kaydeder. Başka biri aynı anda düzenlediyse üstüne yazmaz. */
export async function saveDraft(input: { rev: number; doc: SiteDoc }) {
  return run("editor", zDraft, input, async ({ rev, doc }, d) => {
    const [row] = await d.update(s.documents).set({ data: doc, rev: sql`${s.documents.rev} + 1`, updatedAt: new Date() }).where(and(eq(s.documents.key, "site-taslak"), eq(s.documents.rev, rev))).returning({ rev: s.documents.rev });
    if (!row) throw new UserError("Taslak başka bir pencerede ya da kullanıcı tarafından değiştirildi. Sayfayı yenileyin.");
    return row.rev;
  });
}
export async function publishSite(input: number) {
  const r = await run("editor", z.number().int(), input, (rev, db, user) => db.transaction(async (d) => {
    const [draft] = await d.select().from(s.documents).where(eq(s.documents.key, "site-taslak"));
    if (!draft || draft.rev !== rev) throw new UserError("Taslak başka bir pencerede değişti. Sayfayı yenileyip yeniden deneyin.");
    const [live] = await d.select().from(s.documents).where(eq(s.documents.key, "site-yayin"));
    if (live) await d.insert(s.siteVersions).values({ data: live.data as object, author: user.name });
    await d.insert(s.documents).values({ key: "site-yayin", data: draft.data as object }).onConflictDoUpdate({ target: s.documents.key, set: { data: draft.data as object, rev: sql`${s.documents.rev} + 1`, updatedAt: new Date() } });
    const keep = await d.select({ id: s.siteVersions.id }).from(s.siteVersions).orderBy(desc(s.siteVersions.id)).limit(20);
    if (keep.length) await d.delete(s.siteVersions).where(notInArray(s.siteVersions.id, keep.map((v) => v.id)));
  }));
  if (r.ok) refresh();
  return r;
}
/** Taslağı yayındaki hâle (0) ya da eski bir sürüme döndürür. Yayın, düğmeye basılana kadar değişmez. */
export async function restoreDraft(input: number) {
  return run("editor", z.number().int().min(0), input, async (version, d) => {
    const [from] = version ? await d.select({ data: s.siteVersions.data }).from(s.siteVersions).where(eq(s.siteVersions.id, version)) : await d.select({ data: s.documents.data }).from(s.documents).where(eq(s.documents.key, "site-yayin"));
    if (!from) throw new UserError("Bu sürüm bulunamadı.");
    const doc = zSite.parse(from.data);
    const [row] = await d.update(s.documents).set({ data: doc, rev: sql`${s.documents.rev} + 1`, updatedAt: new Date() }).where(eq(s.documents.key, "site-taslak")).returning({ rev: s.documents.rev });
    return { rev: row.rev, doc };
  });
}

/** Sitenin kendi yolları; sayfa adresi olarak kullanılamaz */
const RESERVED = new Set(["urunler", "kategori", "yeni-gelenler", "cok-satanlar", "koleksiyonlar", "koleksiyon", "urun", "arama", "liste", "admin", "api", "medya", ...LANGS]);
export async function savePage(input: PageInput) {
  const r = await run("editor", zPage, input, async (p, d) => {
    if (RESERVED.has(p.slug)) throw new UserError("Bu adres site tarafından kullanılıyor.");
    const { id: pid, ...row } = p, values = { ...row, updatedAt: new Date() };
    if (pid) { await d.update(s.pages).set(values).where(eq(s.pages.id, pid)); return pid; }
    return (await d.insert(s.pages).values({ ...values, position: 999 }).returning({ id: s.pages.id }))[0].id;
  });
  if (r.ok) refresh();
  return r;
}
export async function deletePage(input: number) {
  const r = await run("editor", id, input, async (pid, d) => { await d.delete(s.pages).where(eq(s.pages.id, pid)); });
  if (r.ok) refresh();
  return r;
}
export async function saveSettings(input: z.input<typeof zSettings>) {
  const r = await run("yonetici", zSettings, input, async (v, d) => {
    const data = withDefaults({ ...v, whatsapp: v.whatsapp.replace(/\D/g, "") });
    await d.insert(s.documents).values({ key: "ayarlar", data }).onConflictDoUpdate({ target: s.documents.key, set: { data, rev: sql`${s.documents.rev} + 1`, updatedAt: new Date() } });
  });
  if (r.ok) refresh();
  return r;
}
export async function markRequest(input: { token: string; seen: boolean }) {
  return run("editor", z.object({ token: z.string().max(60), seen: z.boolean() }), input, async (v, d) => { await d.update(s.orderRequests).set({ seen: v.seen }).where(eq(s.orderRequests.token, v.token)); });
}
export async function deleteRequest(input: string) {
  return run("editor", z.string().max(60), input, async (token, d) => { await d.delete(s.orderRequests).where(eq(s.orderRequests.token, token)); });
}

export async function listMedia() {
  return run("izleyici", z.undefined(), undefined, async (_, d) => d.select().from(s.media).orderBy(desc(s.media.id)).limit(1000));
}
export async function deleteMedia(input: number[]) {
  return run("editor", ids, input, async (list, d) => {
    const rows = (await d.select().from(s.media)).filter((m) => list.includes(m.id));
    const [imgs, docs, cats, cols] = await Promise.all([d.select({ url: s.productImages.url }).from(s.productImages), d.select({ data: s.documents.data }).from(s.documents), d.select({ url: s.categories.image }).from(s.categories), d.select({ url: s.collections.image }).from(s.collections)]);
    const used = new Set([...imgs, ...cats, ...cols].map((x) => x.url)), text = JSON.stringify(docs), busy = rows.filter((m) => used.has(m.url) || text.includes(JSON.stringify(m.url).slice(1, -1)));
    if (busy.length) throw new UserError(`${busy.length} görsel sitede kullanılıyor (${busy.slice(0, 3).map((b) => b.name).join(", ")}). Önce kullanıldığı yerden kaldırın.`);
    for (const m of rows) { await removeFile(m.url); await d.delete(s.media).where(eq(s.media.id, m.id)); }
  });
}
