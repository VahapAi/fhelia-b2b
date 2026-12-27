import "server-only";
import { and, asc, eq, gt, or, sql, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import * as s from "../db/schema";
import { db, type DB } from "../db";
import type { L10n } from "../i18n/config";
import { reindex } from "./products";
import { UserError } from "./run";
import { missing, ServiceError, TARGETS, translate, type Item } from "./translate";

/* Çevrilen kayıtlar ve alanlarının en uzun hâli (schemas.ts ile aynı). Renk ve kategori önce gelir: ürün sayfasında da görünürler. */
const SEO = { seoTitle: 120, seoDescription: 320 };
const KINDS = [
  { kind: "renk", table: s.colors, fields: { name: 200 } },
  { kind: "kategori", table: s.categories, fields: { name: 200, intro: 1000, ...SEO } },
  { kind: "koleksiyon", table: s.collections, fields: { name: 200, intro: 1000, ...SEO } },
  { kind: "urun", table: s.products, fields: { name: 200, description: 5000, fabric: 500, care: 2000, ...SEO } },
] as const;
type Entry = (typeof KINDS)[number];
export type Kind = Entry["kind"];
export type TextMap = Record<string, L10n>;
export type Cursor = { kind: number; id: number };
type Row = { id: number; auto: TextMap } & Record<string, unknown>;
const text = (r: Row, f: string) => (r[f] ?? {}) as L10n;

// Tabloların ortak yanı: id, auto ve çok dilli alanlar
const column = (e: Entry, f: string) => (e.table as unknown as Record<string, PgColumn>)[f];
const columns = (e: Entry) => Object.fromEntries(["id", "auto", ...Object.keys(e.fields)].map((f) => [f, column(e, f)]));
const select = (d: DB, e: Entry, where: SQL | undefined) => d.select(columns(e)).from(e.table as typeof s.colors).where(where).orderBy(asc(column(e, "id")));
/** translate.ts içindeki missing() ile aynı kural, veritabanında */
const isPending = (e: Entry) => or(...Object.keys(e.fields).map((f) => {
  const c = column(e, f), a = column(e, "auto"), trim = (v: SQL) => sql`btrim(coalesce(${v}, ''), E' \n\r\t')`, tr = trim(sql`${c}->>'tr'`);
  return and(sql`${tr} <> ''`, or(...TARGETS.map((l) => sql`(${trim(sql`${c}->>${l}::text`)} = '' or (${a}->${f}::text->>${l}::text = ${c}->>${l}::text and ${a}->${f}::text->>'tr' is distinct from ${tr}))`)));
}));

/** Kayıtları çevirip yazar; tamamlanan kayıt sayısını döner. */
async function fill(d: DB, e: Entry, rows: Row[], force = false): Promise<number> {
  const items: Item[] = rows.flatMap((r) => Object.entries(e.fields).filter(([f]) => missing(text(r, f), r.auto[f], force).length).map(([f, max]) => ({ key: `${r.id}.${f}`, field: e.kind === "urun" ? f : `${{ renk: "colour", kategori: "category", koleksiyon: "collection" }[e.kind]} ${f}`, tr: text(r, f).tr!.trim(), max })));
  const made = items.length ? await translate(items) : {}, renamed: number[] = [];
  let done = 0;
  for (const { id } of rows) {
    const mine = items.filter((i) => i.key.startsWith(`${id}.`)).map((i) => ({ f: i.key.slice(`${id}.`.length), tr: i.tr, out: made[i.key] ?? {} }));
    const full = await d.transaction(async (tx) => {
      // Çeviri sürerken kayıt değişmiş olabilir: satır kilitlenip yeniden okunur, yeni yazılana dokunulmaz
      const [now] = (await select(tx as unknown as DB, e, eq(column(e, "id"), id)).for("update")) as unknown as Row[];
      if (!now) return true;
      const set: Record<string, L10n> = {}, auto = { ...now.auto };
      let ok = true;
      for (const { f, tr, out } of mine) {
        const v = { ...text(now, f) }, a: L10n = { ...auto[f] }, want = missing(v, a, force);
        if (v.tr?.trim() !== tr || !want.some((l) => out[l])) { ok = false; continue; }
        // Yenisi gelmeyen dil boş bırakılır: sitede Türkçesi görünür ve sonra yeniden denenir
        for (const l of want) { if (out[l]) v[l] = a[l] = out[l]; else { ok = false; if (force && (a[l] !== v[l] || a.tr === tr)) continue; delete v[l]; delete a[l]; } }
        set[f] = v; auto[f] = { ...a, tr };
      }
      if (Object.keys(set).length) await tx.update(e.table as typeof s.colors).set({ ...set, auto }).where(eq(column(e, "id"), id));
      if (set.name) renamed.push(id);
      return ok;
    });
    if (full) done++;
  }
  // Arama metninde ürünün, renklerinin ve kategorilerinin dört dildeki adı vardır
  if (renamed.length && e.kind !== "koleksiyon") await reindex(d, e.kind === "urun" ? renamed : undefined);
  return done;
}

/** Tek kaydı çevirir. Hata vermez: kayıt zaten yapılmıştır, eksik kalan çeviri ürün listesinden tamamlanır. */
export async function autoTranslate(kind: Kind, id: number, force = false): Promise<{ state: "yok" | "tamam" | "eksik"; texts: TextMap }> {
  const e = KINDS.find((k) => k.kind === kind)!, d = await db(), load = async () => ((await select(d, e, eq(column(e, "id"), id))) as unknown as Row[])[0], texts = (r?: Row) => (r ? Object.fromEntries(Object.keys(e.fields).map((f) => [f, text(r, f)])) : {});
  const row = await load();
  if (!row) return { state: "yok", texts: {} };
  // Türkçesi silinen metnin makine çevirisi de silinir
  const old = Object.keys(e.fields).filter((f) => !text(row, f).tr?.trim() && row.auto[f]);
  if (old.length) {
    const auto = { ...row.auto }, set: Record<string, L10n> = {};
    for (const f of old) { set[f] = Object.fromEntries(Object.entries(text(row, f)).filter(([l, v]) => v !== row.auto[f][l as "en"])); row[f] = set[f]; delete auto[f]; }
    await d.update(e.table as typeof s.colors).set({ ...set, auto }).where(eq(column(e, "id"), id));
    row.auto = auto;
  }
  if (!Object.keys(e.fields).some((f) => missing(text(row, f), row.auto[f], force).length)) return { state: "yok", texts: texts(row) };
  try { const done = await fill(d, e, [row], force); return { state: done ? "tamam" : "eksik", texts: texts(await load()) }; }
  catch (err) { console.error("Otomatik çeviri tamamlanamadı", err); return { state: "eksik", texts: texts(row) }; }
}

const BATCH = 24, CHARS = 10_000;
/** İmleçten sonraki eksik kayıtları çevirir. Her kayda bir kez bakılır; çevrilemeyen kayıt sırayı tıkamaz. */
export async function nextPending(d: DB, from: Cursor): Promise<{ done: number; seen: number; next: Cursor | null }> {
  const e = KINDS[from.kind];
  if (!e) return { done: 0, seen: 0, next: null };
  const all = (await select(d, e, and(gt(column(e, "id"), from.id), isPending(e))).limit(BATCH)) as unknown as Row[], rows: Row[] = [];
  let size = 0;
  for (const r of all) { size += Object.keys(e.fields).reduce((n, f) => n + (text(r, f).tr?.length ?? 0), 0); if (rows.length && size > CHARS) break; rows.push(r); }
  if (!rows.length) return { done: 0, seen: 0, next: KINDS[from.kind + 1] ? { kind: from.kind + 1, id: 0 } : null };
  try { return { done: await fill(d, e, rows), seen: rows.length, next: { kind: from.kind, id: rows.at(-1)!.id } }; }
  catch (err) { if (err instanceof ServiceError) { console.error("Toplu çeviri durdu", err); throw new UserError("Çeviri servisi şu an yanıt vermiyor. Kayıtlarınız duruyor; biraz sonra ürün listesinden yeniden deneyin."); } throw err; }
}
export async function pendingCount() {
  const d = await db();
  return (await Promise.all(KINDS.map((e) => d.select({ n: sql<number>`count(*)::int` }).from(e.table as typeof s.colors).where(isPending(e))))).reduce((n, [r]) => n + r.n, 0);
}
