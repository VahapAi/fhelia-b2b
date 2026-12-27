import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { readSheet } from "read-excel-file/node";
import * as s from "../db/schema";
import type { DB } from "../db";
import { fold, LANGS, type L10n } from "../i18n/config";
import { SEASONS, STATUSES, type PackItem, type Season, type Status } from "../types";
import { chain } from "./products";
import { UserError } from "./run";

const T = ["name", "description", "fabric", "care"] as const, TL = { name: "Ad", description: "Açıklama", fabric: "Kumaş", care: "Yıkama" };
/** Excel ve CSV sütunları. İçe aktarırken sütun sırası önemsizdir, boş hücre mevcut bilgiyi değiştirmez. */
export const COLUMNS = ["Model Kodu", "Kategori", "Durum", "Sezon", "Satış Birimi", "Seri / Bedenler", "En Az Sipariş", "Renk ve Stok", "Siparişe Üretim", "Yeni", "Çok Satan", "Koleksiyonlar", "Anahtar Kelimeler", ...T.flatMap((k) => LANGS.map((l) => `${TL[k]} (${l.toUpperCase()})`))];
const yes = (b: boolean) => (b ? "Evet" : "Hayır");

export async function exportRows(d: DB): Promise<string[][]> {
  const [rows, cats, cols, inCols] = await Promise.all([
    d.select().from(s.products).orderBy(desc(s.products.id)), d.select().from(s.categories),
    d.select({ productId: s.productColors.productId, slug: s.colors.slug, stock: s.productColors.stock }).from(s.productColors).innerJoin(s.colors, eq(s.colors.id, s.productColors.colorId)).orderBy(asc(s.productColors.position)),
    d.select({ productId: s.collectionProducts.productId, slug: s.collections.slug }).from(s.collectionProducts).innerJoin(s.collections, eq(s.collections.id, s.collectionProducts.collectionId)),
  ]);
  const colors = Map.groupBy(cols, (c) => c.productId), groups = Map.groupBy(inCols, (c) => c.productId);
  return rows.map((p) => [
    p.code, chain(cats, p.categoryId).map((c) => c.slug).join("/"), p.status, p.season, p.saleUnit, p.pack.map((x) => `${x.size}:${x.qty}`).join("; "), String(p.minOrder), (colors.get(p.id) ?? []).map((c) => `${c.slug}:${c.stock}`).join("; "),
    yes(p.madeToOrder), p.newMode === "oto" ? "Otomatik" : yes(p.newMode === "evet"), yes(p.bestSeller), (groups.get(p.id) ?? []).map((c) => c.slug).join("; "), p.keywords, ...T.flatMap((k) => LANGS.map((l) => p[k][l] ?? "")),
  ]);
}
export const toCsv = (rows: string[][]) => "\ufeff" + rows.map((r) => r.map((v) => {
  // Excel'in formül sanıp çalıştıracağı hücreler düz yazıya çevrilir
  const x = /^[=+\-@\t]/.test(v) ? `'${v}` : v;
  return /[";\n\r]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x;
}).join(";")).join("\r\n");

export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\ufeff/, ""), head = src.slice(0, src.search(/\r?\n|$/)), sep = head.split(";").length >= head.split(",").length ? ";" : ",";
  const rows: string[][] = [[]];
  let cell = "", quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) { if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"' && !cell) quoted = true;
    else if (c === sep) { rows.at(-1)!.push(cell); cell = ""; }
    else if (c === "\n") { rows.at(-1)!.push(cell.replace(/\r$/, "")); cell = ""; rows.push([]); }
    else cell += c;
  }
  rows.at(-1)!.push(cell);
  return rows;
}
export async function readTable(file: File): Promise<string[][]> {
  const buf = Buffer.from(await file.arrayBuffer());
  try {
    // xlsx bir zip dosyasıdır ve "PK" ile başlar; türü uzantıya göre değil içeriğe göre belirlenir
    const rows = buf.subarray(0, 2).toString() === "PK" ? (await readSheet(buf)).map((r) => r.map((v) => (v === null || v === undefined ? "" : String(v)))) : parseCsv(new TextDecoder("utf-8", { fatal: true }).decode(buf));
    return rows.map((r) => r.map((v) => v.trim().replace(/^'(?=[=+\-@])/, ""))).filter((r) => r.some(Boolean));
  } catch { throw new UserError("Dosya okunamadı. Excel (.xlsx) ya da UTF-8 CSV dosyası yükleyin."); }
}

type Change = { line: number; code: string; id?: number; values: Partial<typeof s.products.$inferInsert>; colors?: { colorId: number; stock: number }[]; collectionIds?: number[]; names?: L10n };
export type Plan = { create: number; update: number; errors: { line: number; text: string }[]; changes: Change[] };

/** Dosyayı veritabanıyla karşılaştırır; hiçbir şey yazmaz. */
export async function plan(d: DB, table: string[][]): Promise<Plan> {
  const [head = [], ...body] = table, key = (v: string) => fold(v).replace(/[^a-z]/g, ""), at = new Map(head.map((h, i) => [key(h), i]));
  if (!at.has(key("Model Kodu"))) throw new UserError("“Model Kodu” sütunu bulunamadı. Önce ürünleri dışa aktarıp o dosyayı şablon olarak kullanın.");
  if (body.length > 3000) throw new UserError("Tek dosyada en fazla 3000 ürün yüklenebilir.");
  const [prods, cats, colors, cols] = await Promise.all([d.select().from(s.products), d.select().from(s.categories), d.select().from(s.colors), d.select().from(s.collections)]);
  const byCode = new Map(prods.map((p) => [p.code.toLowerCase(), p])), paths = new Map(cats.map((c) => [chain(cats, c.id).map((x) => x.slug).join("/"), c.id]));
  const images = new Set((await d.selectDistinct({ id: s.productImages.productId }).from(s.productImages)).map((r) => r.id)), hasColor = new Set((await d.selectDistinct({ id: s.productColors.productId }).from(s.productColors)).map((r) => r.id));
  const out: Plan = { create: 0, update: 0, errors: [], changes: [] }, seen = new Set<string>();
  body.forEach((row, i) => {
    const line = i + 2, get = (c: string) => row[at.get(key(c)) ?? -1] ?? "", bad: string[] = [], code = get("Model Kodu"), old = byCode.get(code.toLowerCase());
    const oneOf = <V extends string>(c: string, list: readonly V[], names: Record<string, V> = {}): V | undefined => { const v = fold(get(c)); if (!v) return; const hit = list.find((x) => x === v) ?? names[v]; if (!hit) bad.push(`${c}: “${get(c)}” geçersiz (${list.join(", ")})`); return hit; };
    const bool = (c: string) => { const v = fold(get(c)); if (!v) return; if (["evet", "1", "true"].includes(v)) return true; if (["hayir", "0", "false"].includes(v)) return false; bad.push(`${c}: Evet ya da Hayır yazın`); };
    const pairs = (c: string, fallback?: number) => { const v = get(c); if (!v) return; return v.split(/[;,\n]/).map((x) => x.trim()).filter(Boolean).map((x) => { const k = x.lastIndexOf(":"), name = k < 0 ? x : x.slice(0, k).trim(), n = k < 0 ? fallback : Number(x.slice(k + 1)); if (!name || n === undefined || !Number.isInteger(n) || n < 0) bad.push(`${c}: “${x}” okunamadı`); return { name, n: n ?? 0 }; }); };
    if (!code || !/^[\p{L}\p{N}][\p{L}\p{N} ._/-]{0,39}$/u.test(code)) bad.push("Model kodu boş ya da geçersiz");
    if (seen.has(code.toLowerCase())) bad.push(`${code} dosyada iki kez geçiyor`);
    seen.add(code.toLowerCase());
    const values: Change["values"] = {}, path = get("Kategori").toLowerCase().replace(/\s/g, "");
    if (path) { const c = paths.get(path); if (c) values.categoryId = c; else bad.push(`Kategori “${path}” yok (örnek: kadin/gomlek)`); }
    const status = oneOf<Status>("Durum", STATUSES), season = oneOf<Season>("Sezon", SEASONS), unit = oneOf("Satış Birimi", ["seri", "adet"] as const), fresh = oneOf("Yeni", ["oto", "evet", "hayir"] as const, { otomatik: "oto" });
    if (status) values.status = status; if (season) values.season = season; if (unit) values.saleUnit = unit; if (fresh) values.newMode = fresh;
    const pack = pairs("Seri / Bedenler", 1);
    if (pack) { values.pack = pack.map(({ name, n }): PackItem => ({ size: name.slice(0, 20), qty: Math.max(1, n) })); if (new Set(values.pack.map((x) => x.size.toLowerCase())).size !== values.pack.length) bad.push("Aynı beden iki kez yazılmış"); }
    const min = get("En Az Sipariş"); if (min) { const n = Number(min); if (Number.isInteger(n) && n > 0 && n < 10000) values.minOrder = n; else bad.push("En az sipariş pozitif tam sayı olmalı"); }
    const made = bool("Siparişe Üretim"), best = bool("Çok Satan"); if (made !== undefined) values.madeToOrder = made; if (best !== undefined) values.bestSeller = best;
    if (get("Anahtar Kelimeler")) values.keywords = get("Anahtar Kelimeler").slice(0, 500);
    for (const k of T) { const text = Object.fromEntries(LANGS.map((l) => [l, get(`${TL[k]} (${l.toUpperCase()})`).slice(0, 5000)]).filter((x) => x[1])); if (Object.keys(text).length) values[k] = { ...old?.[k], ...text }; }
    const cPairs = pairs("Renk ve Stok", 0), cList = cPairs?.map(({ name, n }) => { const c = colors.find((x) => x.slug === fold(name) || fold(x.name.tr ?? "") === fold(name)); if (!c) bad.push(`Renk “${name}” tanımlı değil`); return { colorId: c?.id ?? 0, stock: n }; });
    if (cList && new Set(cList.map((c) => c.colorId)).size !== cList.length) bad.push("Aynı renk iki kez yazılmış");
    const colList = get("Koleksiyonlar") ? get("Koleksiyonlar").split(/[;,]/).map((x) => x.trim()).filter(Boolean).map((x) => { const c = cols.find((y) => y.slug === x || fold(y.name.tr ?? "") === fold(x)); if (!c) bad.push(`Koleksiyon “${x}” yok`); return c?.id ?? 0; }) : undefined;
    if (!old) {
      if (!values.categoryId && !path) bad.push("Yeni ürün için kategori gerekli");
      if (!values.name?.tr) bad.push("Yeni ürün için Ad (TR) gerekli");
      if (!values.pack) bad.push("Yeni ürün için Seri / Bedenler gerekli");
    }
    // Görsel dosyayla gelmez; görselsiz ürün yayına alınmaz
    if (values.status === "yayinda" && (!old || !images.has(old.id) || !(hasColor.has(old.id) || cList?.length))) { if (old) bad.push("Rengi ya da görseli olmayan ürün yayınlanamaz"); else values.status = "taslak"; }
    if (bad.length) return void out.errors.push(...bad.map((text) => ({ line, text })));
    if (old) out.update++; else out.create++;
    out.changes.push({ line, code, id: old?.id, values, colors: cList, collectionIds: colList });
  });
  return out;
}
