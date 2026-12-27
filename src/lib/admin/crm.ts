import "server-only";
import { and, asc, desc, eq, gte, inArray, isNotNull, like, lte, or, sql } from "drizzle-orm";
import { FIRM, ORDER_STATUSES, today, type Currency, type NameMap, type OrderLine } from "../crm";
import { db, type DB } from "../db";
import * as s from "../db/schema";
import { fold, LANGS, pick } from "../i18n/config";
import { dict } from "../i18n/dict";
import type { ListItem } from "../types";
import { when } from "./queries";

const SIZE = 50, safe = (w: string) => `%${w.replace(/[\\%_]/g, "\\$&")}%`;
/** "0532 111" gibi yazımlar da bulunsun: telefon ülke koduyla saklandığı için baştaki sıfır düşer. */
const words = (q: string) => fold(q).split(" ").map((w) => (/^[+\d()-]+$/.test(w) ? w.replace(/\D/g, "").replace(/^0+/, "") : w)).filter(Boolean).slice(0, 6);
const matches = (q: string) => words(q).map((w) => like(s.customers.searchText, safe(w)));

export type Due = { customerId: number; currency: Currency; due: number };
/** Müşterilerin kapanmamış hesapları: onaylanan siparişler eksi ödemeler, her para birimi ayrı. */
export async function dues(d: DB, customerId?: number): Promise<Due[]> {
  const only = customerId ? sql`and customer_id = ${customerId}` : sql``;
  const r = await d.execute(sql`select customer_id, currency, sum(v)::float8 as due from (select customer_id, currency, total as v from orders where status in ${FIRM} ${only} union all select customer_id, currency, -amount from payments where true ${only}) x group by 1, 2 having sum(v) <> 0`);
  return (r as unknown as { rows: { customer_id: number; currency: Currency; due: number }[] }).rows.map((x) => ({ customerId: x.customer_id, currency: x.currency, due: Number(x.due) }));
}

export type CustomerQ = { q: string; durum: string; liste: string; sayfa: number };
export async function customerTable(q: CustomerQ) {
  const d = await db(), open = await dues(d), owing = [...new Set(open.filter((x) => x.due > 0).map((x) => x.customerId))], due = and(isNotNull(s.customers.followOn), lte(s.customers.followOn, today()));
  const where = and(...matches(q.q), q.durum ? eq(s.customers.stage, q.durum as "aday") : undefined, q.liste === "borc" ? inArray(s.customers.id, owing.length ? owing : [0]) : q.liste === "takip" ? due : undefined);
  const [[{ n }], by, [{ follow }], rows] = await Promise.all([
    d.select({ n: sql<number>`count(*)::int` }).from(s.customers).where(where), d.select({ stage: s.customers.stage, n: sql<number>`count(*)::int` }).from(s.customers).groupBy(s.customers.stage), d.select({ follow: sql<number>`count(*)::int` }).from(s.customers).where(due),
    d.select({ id: s.customers.id, name: s.customers.name, contact: s.customers.contact, phone: s.customers.phone, phoneKey: s.customers.phoneKey, city: s.customers.city, country: s.customers.country, stage: s.customers.stage, followOn: s.customers.followOn, orders: sql<number>`(select count(*) from orders o where o.customer_id = "customers"."id" and o.status <> 'iptal')::int`, last: sql<string | null>`(select max(o.ordered_on)::text from orders o where o.customer_id = "customers"."id" and o.status <> 'iptal')` })
      .from(s.customers).where(where).orderBy(q.liste === "takip" ? asc(s.customers.followOn) : desc(s.customers.updatedAt), desc(s.customers.id)).limit(SIZE).offset((q.sayfa - 1) * SIZE),
  ]);
  const total: Partial<Record<Currency, number>> = {};
  for (const x of open) if (x.due > 0) total[x.currency] = (total[x.currency] ?? 0) + x.due;
  return { total: n, pages: Math.max(1, Math.ceil(n / SIZE)), counts: Object.fromEntries(by.map((b) => [b.stage, b.n])) as Record<string, number>, follow, owing: owing.length, receivable: total, rows: rows.map((r) => ({ ...r, due: open.filter((x) => x.customerId === r.id) })) };
}
export async function searchCustomers(d: DB, q: string) {
  return d.select({ id: s.customers.id, name: s.customers.name, contact: s.customers.contact, phone: s.customers.phone, phoneKey: s.customers.phoneKey, city: s.customers.city, lang: s.customers.lang, currency: s.customers.currency }).from(s.customers).where(and(...matches(q))).orderBy(desc(s.customers.updatedAt)).limit(8);
}
export type CustomerPick = Awaited<ReturnType<typeof searchCustomers>>[number];
export async function customerCard(id: number) {
  const d = await db(), [c] = await d.select().from(s.customers).where(eq(s.customers.id, id));
  if (!c) return null;
  const [notes, orders, payments, open] = await Promise.all([
    d.select().from(s.customerNotes).where(eq(s.customerNotes.customerId, id)).orderBy(desc(s.customerNotes.createdAt), desc(s.customerNotes.id)).limit(200), orderRows(d, eq(s.orders.customerId, id), 200), d.select().from(s.payments).where(eq(s.payments.customerId, id)).orderBy(desc(s.payments.paidOn), desc(s.payments.id)).limit(300), dues(d, id),
  ]);
  return { customer: c, notes: notes.map((n) => ({ id: n.id, text: n.text, author: n.author, at: when(n.createdAt) })), orders, payments, due: open };
}

async function orderRows(d: DB, where: ReturnType<typeof and>, limit: number, offset = 0) {
  return d.select({ id: s.orders.id, customerId: s.orders.customerId, customer: s.customers.name, status: s.orders.status, orderedOn: s.orders.orderedOn, currency: s.orders.currency, total: s.orders.total, pieces: s.orders.pieces, unpriced: sql<boolean>`exists (select 1 from jsonb_array_elements(${s.orders.items}) i where i->'price' = 'null'::jsonb)`, paid: sql<number>`coalesce((select sum(p.amount) from payments p where p.order_id = "orders"."id"), 0)::float8` })
    .from(s.orders).innerJoin(s.customers, eq(s.customers.id, s.orders.customerId)).where(where).orderBy(desc(s.orders.orderedOn), desc(s.orders.id)).limit(limit).offset(offset);
}
export type OrderRow = Awaited<ReturnType<typeof orderRows>>[number];
export type OrderQ = { q: string; durum: string; sayfa: number };
export async function orderTable(q: OrderQ) {
  const d = await db(), no = /^#?\s*(\d{4,9})$/.exec(q.q.trim())?.[1];
  const where = and(q.q.trim() ? or(and(...matches(q.q)), no ? eq(s.orders.id, Number(no) - 1000) : undefined, sql`${s.orders.items}::text ilike ${safe(q.q.trim())}`) : undefined, q.durum === "acik" ? inArray(s.orders.status, OPEN) : q.durum ? eq(s.orders.status, q.durum as "yeni") : undefined);
  const [[{ n }], by, rows] = await Promise.all([d.select({ n: sql<number>`count(*)::int` }).from(s.orders).innerJoin(s.customers, eq(s.customers.id, s.orders.customerId)).where(where), d.select({ status: s.orders.status, n: sql<number>`count(*)::int` }).from(s.orders).groupBy(s.orders.status), orderRows(d, where, SIZE, (q.sayfa - 1) * SIZE)]);
  return { total: n, pages: Math.max(1, Math.ceil(n / SIZE)), rows, counts: Object.fromEntries(by.map((b) => [b.status, b.n])) as Record<string, number> };
}
const OPEN = ORDER_STATUSES.filter((x) => x !== "teslim" && x !== "iptal");
export async function orderCard(id: number) {
  const d = await db(), [row] = await d.select({ order: s.orders, customer: s.customers }).from(s.orders).innerJoin(s.customers, eq(s.customers.id, s.orders.customerId)).where(eq(s.orders.id, id));
  if (!row) return null;
  const [payments, names] = await Promise.all([d.select().from(s.payments).where(eq(s.payments.orderId, id)).orderBy(desc(s.payments.paidOn), desc(s.payments.id)), nameMap(d, row.order.items)]);
  return { ...row, payments, names };
}
/** Müşteriye giden özet onun dilinde yazılsın diye ürün ve renk adlarının çevirileri */
async function nameMap(d: DB, items: OrderLine[]): Promise<NameMap> {
  const ids = items.flatMap((i) => i.productId ?? []), slugs = items.map((i) => i.color).filter(Boolean);
  const [p, c] = await Promise.all([ids.length ? d.select({ id: s.products.id, name: s.products.name }).from(s.products).where(inArray(s.products.id, ids)) : [], slugs.length ? d.select({ slug: s.colors.slug, name: s.colors.name }).from(s.colors).where(inArray(s.colors.slug, slugs)) : []]);
  return Object.fromEntries([...p.map((x) => [`p${x.id}`, x.name]), ...c.map((x) => [`c${x.slug}`, x.name])]);
}

/** Sipariş satırı için ürünler: arşivdeki ve taslaktaki ürün de sipariş edilebilir. */
export async function orderProducts(d: DB, ids: number[]) {
  if (!ids.length) return [];
  const rows = await d.select({ id: s.products.id, code: s.products.code, name: s.products.name, saleUnit: s.products.saleUnit, pack: s.products.pack, made: s.products.madeToOrder }).from(s.products).where(inArray(s.products.id, ids));
  const cols = await d.select({ productId: s.productColors.productId, id: s.colors.id, slug: s.colors.slug, name: s.colors.name, hex: s.colors.hex, stock: s.productColors.stock }).from(s.productColors).innerJoin(s.colors, eq(s.colors.id, s.productColors.colorId)).where(inArray(s.productColors.productId, ids)).orderBy(asc(s.productColors.position));
  const imgs = await d.select({ productId: s.productImages.productId, colorId: s.productImages.colorId, url: s.productImages.url }).from(s.productImages).where(inArray(s.productImages.productId, ids)).orderBy(asc(s.productImages.position), asc(s.productImages.id));
  return rows.map((p) => {
    const own = imgs.filter((i) => i.productId === p.id);
    return { id: p.id, code: p.code, name: pick(p.name, "tr"), saleUnit: p.saleUnit, pack: p.pack, made: p.made, colors: cols.filter((c) => c.productId === p.id).map((c) => ({ slug: c.slug, name: pick(c.name, "tr"), names: c.name, hex: c.hex, stock: c.stock, image: own.find((i) => i.colorId === c.id)?.url ?? own[0]?.url ?? "" })) };
  });
}
export type OrderProduct = Awaited<ReturnType<typeof orderProducts>>[number];
export const lineOf = (p: OrderProduct, color: OrderProduct["colors"][number] | undefined, sizes: OrderLine["sizes"], price: number | null = null): OrderLine => ({ productId: p.id, code: p.code, name: p.name, image: color?.image ?? "", color: color?.slug ?? "", colorName: color?.name ?? "", saleUnit: p.saleUnit, pack: p.pack, sizes, price });

/** Sitedeki sipariş listesini sipariş satırlarına çevirir. Ürün artık yoksa listedeki bilgisiyle kalır. */
export async function linesFromList(d: DB, items: ListItem[]): Promise<OrderLine[]> {
  const found = await orderProducts(d, [...new Set(items.map((i) => i.productId))]);
  return [...Map.groupBy(items, (i) => `${i.productId}|${i.color}`).values()].map((list) => {
    const i = list[0], p = found.find((x) => x.id === i.productId), sizes = list.map((x) => ({ size: x.size, units: x.units })), c = p?.colors.find((x) => x.slug === i.color);
    return p && p.saleUnit === i.saleUnit ? { ...lineOf(p, c, sizes), pack: i.pack, color: i.color, colorName: c?.name ?? pick(i.colorName, "tr") } : { productId: p?.id ?? null, code: i.code, name: pick(i.name, "tr"), image: i.image, color: i.color, colorName: pick(i.colorName, "tr"), saleUnit: i.saleUnit, pack: i.pack, sizes, price: null };
  });
}
export async function requestLines(d: DB, token: string) {
  const [r] = await d.select().from(s.orderRequests).where(eq(s.orderRequests.token, token));
  return r ? { lines: await linesFromList(d, r.items), lang: r.lang } : null;
}
const LABELS = (["code", "color", "sizeQty", "packs"] as const).map((k) => [k, LANGS.map((l) => fold(dict(l)[k]))] as const);
/** Sitenin hazırladığı WhatsApp mesajını okur (dört dilde). Uzun listelerde mesajdaki bağlantı izlenir. */
export async function readMessage(d: DB, text: string): Promise<{ lines: OrderLine[]; missing: string[]; request: string | null }> {
  const token = /\/liste\/([\w-]{10,60})/.exec(text)?.[1], long = token ? await requestLines(d, token) : null;
  if (long) return { lines: long.lines, missing: [], request: token! };
  const blocks: { code: string; color: string; sizes: { size: string; units: number }[]; packs: number }[] = [];
  let code = "", color = "", used = true;
  const push = (sizes: { size: string; units: number }[], packs = 0) => { if (code) { blocks.push({ code, color, sizes, packs }); used = true; } };
  for (const raw of text.split(/\r?\n/)) {
    const m = /^([^:]+?)\s*:\s*(.+)$/.exec(raw.replace(/[*_\u200e\u200f\u202a-\u202e]/g, "").trim()), key = m && LABELS.find(([, names]) => names.includes(fold(m[1])))?.[0];
    if (!m || !key) continue;
    const v = m[2].trim();
    if (key === "code") { if (!used) push([]); code = v; color = ""; used = false; }
    if (key === "color") color = v;
    if (key === "sizeQty") push(v.split(/[,،]/).flatMap((x) => { const y = /^(.+?)\s*:\s*(\d{1,5})$/.exec(x.trim()); return y && Number(y[2]) > 0 ? [{ size: y[1], units: Number(y[2]) }] : []; }));
    if (key === "packs") push([], Math.min(99999, Number(v.replace(/\D/g, "").slice(0, 6))));
  }
  if (!used) push([]);
  const codes = [...new Set(blocks.map((b) => b.code))], ids = codes.length ? await d.select({ id: s.products.id }).from(s.products).where(inArray(sql`lower(${s.products.code})`, codes.map((c) => c.toLowerCase()))) : [], found = await orderProducts(d, ids.map((x) => x.id));
  const missing: string[] = [], lines = blocks.flatMap((b): OrderLine[] => {
    const p = found.find((x) => x.code.toLowerCase() === b.code.toLowerCase());
    if (!p) { missing.push(b.code); return []; }
    const c = p.colors.find((x) => LANGS.some((l) => fold(pick(x.names, l)) === fold(b.color)));
    return [{ ...lineOf(p, c, p.saleUnit === "seri" ? (b.packs ? [{ size: "", units: b.packs }] : []) : b.sizes), ...(!c && { colorName: b.color }) }];
  });
  return { lines, missing: [...new Set(missing)], request: null };
}
/** Müşteriye bu ürün için en son verilen fiyat */
export async function lastPrice(d: DB, customerId: number, productId: number) {
  const rows = await d.select({ items: s.orders.items, currency: s.orders.currency, on: s.orders.orderedOn }).from(s.orders).where(and(eq(s.orders.customerId, customerId), sql`${s.orders.status} <> 'iptal'`, sql`${s.orders.items} @> ${JSON.stringify([{ productId }])}::jsonb`)).orderBy(desc(s.orders.orderedOn), desc(s.orders.id)).limit(3);
  for (const r of rows) { const price = r.items.find((i) => i.productId === productId && i.price !== null)?.price; if (price != null) return { price, currency: r.currency, on: r.on }; }
  return null;
}
/** Özet sayfasındaki satış bölümü */
export async function salesSummary() {
  const d = await db(), now = today(), due = and(isNotNull(s.customers.followOn), lte(s.customers.followOn, now));
  const [[{ open }], month, follow, last, all] = await Promise.all([
    d.select({ open: sql<number>`count(*)::int` }).from(s.orders).where(inArray(s.orders.status, OPEN)), d.select({ currency: s.orders.currency, n: sql<number>`count(*)::int`, total: sql<number>`sum(${s.orders.total})::float8` }).from(s.orders).where(and(inArray(s.orders.status, FIRM), gte(s.orders.orderedOn, `${now.slice(0, 8)}01`))).groupBy(s.orders.currency),
    d.select({ id: s.customers.id, name: s.customers.name, on: s.customers.followOn, note: s.customers.followNote }).from(s.customers).where(due).orderBy(asc(s.customers.followOn)).limit(5), orderRows(d, undefined, 5), dues(d),
  ]);
  const receivable: Partial<Record<Currency, number>> = {};
  for (const x of all) if (x.due > 0) receivable[x.currency] = (receivable[x.currency] ?? 0) + x.due;
  return { open, month, follow, last, receivable };
}
