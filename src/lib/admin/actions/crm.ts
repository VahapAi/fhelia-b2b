"use server";
import { and, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { getSettings } from "@/lib/catalog";
import { FIRM, orderTotals, phoneKey, today, type OrderLine } from "@/lib/crm";
import type { DB } from "@/lib/db";
import * as s from "@/lib/db/schema";
import { fold } from "@/lib/i18n/config";
import { lastPrice, lineOf, orderProducts, readMessage, searchCustomers } from "../crm";
import { refresh, run, UserError } from "../run";
import { id, zCustomer, zFollow, zNote, zPayment, zSale, type CustomerInput, type PaymentInput, type SaleInput } from "../schemas";
import { planStock } from "../stock";

/* Bu kayıtlar sitede görünmez; site önbelleği yalnızca stok değişince yenilenir. İzleyici yetkisi müşteri bilgisine erişemez. */
type Person = { name: string; contact: string; phone: string; email: string; city: string; country: string; taxNo: string };
const searchable = (c: Person) => `${fold([c.name, c.contact, c.city, c.country, c.email, c.taxNo].join(" "))} ${phoneKey(c.phone)}`;
async function freePhone(d: DB, phone: string, own?: number) {
  const key = phoneKey(phone);
  if (!key) return key;
  const [other] = await d.select({ name: s.customers.name }).from(s.customers).where(and(eq(s.customers.phoneKey, key), own ? ne(s.customers.id, own) : undefined));
  if (other) throw new UserError(`Bu telefon “${other.name}” müşterisinde kayıtlı.`);
  return key;
}
export async function saveCustomer(input: CustomerInput) {
  return run("editor", zCustomer, input, async ({ id: cid, ...c }, d, user) => {
    const values = { ...c, phoneKey: await freePhone(d, c.phone, cid), searchText: searchable(c), updatedAt: new Date() };
    if (!cid) return { id: (await d.insert(s.customers).values({ ...values, author: user.name }).returning({ id: s.customers.id }))[0].id };
    if (!(await d.update(s.customers).set(values).where(eq(s.customers.id, cid)).returning({ id: s.customers.id })).length) throw new UserError("Müşteri bulunamadı. Silinmiş olabilir.");
    return { id: cid };
  });
}
export async function deleteCustomer(input: number) {
  return run("yonetici", id, input, async (cid, d) => {
    const [n] = await d.select({ orders: sql<number>`(select count(*) from orders where customer_id = ${cid})::int`, payments: sql<number>`(select count(*) from payments where customer_id = ${cid})::int` }).from(s.customers).where(eq(s.customers.id, cid));
    if (n && (n.orders || n.payments)) throw new UserError(`Bu müşterinin ${n.orders} siparişi ve ${n.payments} ödemesi var. Önce onları silin ya da müşteriyi “Pasif” yapın.`);
    await d.delete(s.customers).where(eq(s.customers.id, cid));
  });
}
export async function setFollow(input: z.input<typeof zFollow>) {
  return run("editor", zFollow, input, (v, db, user) => db.transaction(async (d) => {
    const [old] = await d.select({ note: s.customers.followNote, on: s.customers.followOn }).from(s.customers).where(eq(s.customers.id, v.id));
    if (!old) throw new UserError("Müşteri bulunamadı. Silinmiş olabilir.");
    await d.update(s.customers).set(v.done || !v.followOn ? { followOn: null, followNote: "" } : { followOn: v.followOn, followNote: v.followNote }).where(eq(s.customers.id, v.id));
    if (v.done && old.on) await d.insert(s.customerNotes).values({ customerId: v.id, text: `Hatırlatma tamamlandı${old.note ? `: ${old.note}` : "."}`, author: user.name });
  }));
}
export async function addNote(input: z.input<typeof zNote>) {
  return run("editor", zNote, input, async (v, d, user) => { await d.insert(s.customerNotes).values({ ...v, author: user.name }); });
}
export async function deleteNote(input: number) {
  return run("editor", id, input, async (v, d) => { await d.delete(s.customerNotes).where(eq(s.customerNotes.id, v)); });
}
export async function findCustomers(input: string) {
  return run("editor", z.string().trim().min(1).max(60), input, async (q, d) => searchCustomers(d, q));
}

/** Katalogdaki ürünün bilgisi tarayıcıdan alınmaz: kayıtlı satır o günkü hâliyle, yeni satır veritabanından yazılır. */
async function settle(d: DB, items: OrderLine[], before: OrderLine[]): Promise<OrderLine[]> {
  const products = await orderProducts(d, [...new Set(items.flatMap((i) => i.productId ?? []))]);
  return items.map((i) => {
    if (!i.productId) return { ...i, image: "" }; // elle yazılan ürün
    const old = before.find((x) => x.productId === i.productId && x.color === i.color && x.saleUnit === i.saleUnit);
    if (old) return { ...old, sizes: i.sizes, price: i.price };
    const p = products.find((x) => x.id === i.productId);
    if (!p) throw new UserError(`“${i.name}” artık katalogda yok. Satırı silip elle ekleyin.`);
    const color = p.colors.find((x) => x.slug === i.color);
    return { ...lineOf(p, color, i.sizes, i.price), ...(!color && { colorName: i.colorName }) };
  });
}
export async function saveOrder(input: SaleInput) {
  const { stockTracking } = await getSettings();
  const r = await run("editor", zSale, input, (v, db, user) => db.transaction(async (d) => {
    const { id: oid, newCustomer, customerId: picked, request, force, ...o } = v;
    const [old] = oid ? await d.select().from(s.orders).where(eq(s.orders.id, oid)).for("update") : [];
    if (oid && !old) throw new UserError("Sipariş bulunamadı. Silinmiş olabilir.");
    const [list] = request && !old ? await d.select().from(s.orderRequests).where(eq(s.orderRequests.token, request)) : [];
    if (list) { const [same] = await d.select({ id: s.orders.id }).from(s.orders).where(eq(s.orders.request, list.token)); if (same) throw new UserError(`Bu talep zaten #${1000 + same.id} numaralı siparişe çevrildi.`); }
    const items = await settle(d, v.items, old?.items ?? []), t = orderTotals({ ...o, items });
    if (t.total < 0) throw new UserError("İndirim, siparişin tutarından büyük olamaz.");
    // Stok takibi kapalıyken onaylanmış sipariş sonradan stoktan düşmez; stoktan düşmüş sipariş ise iptalde geri verir
    const firm = FIRM.includes(o.status), counts = firm && (old?.stockUse ? true : stockTracking && !(old && FIRM.includes(old.status)));
    const stock = counts || old?.stockUse ? await planStock(d, counts ? items : null, old?.stockUse ?? null) : null;
    if (stock?.short.length && !force) return { id: null, short: stock.short, moved: 0 };
    let customerId = picked;
    if (newCustomer) {
      const c = { ...newCustomer, email: "", city: "", country: "", taxNo: "" };
      customerId = (await d.insert(s.customers).values({ ...newCustomer, phoneKey: await freePhone(d, c.phone), searchText: searchable(c), currency: o.currency, author: user.name, ...(list && { lang: list.lang as "tr", source: "site" as const }) }).returning({ id: s.customers.id }))[0].id;
    }
    const [customer] = customerId ? await d.select({ id: s.customers.id, stage: s.customers.stage }).from(s.customers).where(eq(s.customers.id, customerId)) : [];
    if (!customer) throw new UserError("Müşteri seçin ya da yeni müşterinin adını yazın.");
    const values = { ...o, customerId: customer.id, items, total: t.total, pieces: t.pieces, stockUse: stock?.use ?? null, updatedAt: new Date() };
    let saved = oid;
    if (old) {
      if (old.currency !== o.currency && (await d.select({ id: s.payments.id }).from(s.payments).where(eq(s.payments.orderId, old.id)).limit(1)).length) throw new UserError("Bu siparişe ödeme girilmiş, para birimi değiştirilemez. Önce ödemeyi silin.");
      await d.update(s.orders).set(values).where(eq(s.orders.id, old.id));
      if (old.customerId !== customer.id) await d.update(s.payments).set({ customerId: customer.id }).where(eq(s.payments.orderId, old.id));
    } else saved = (await d.insert(s.orders).values({ ...values, request: list?.token ?? null, author: user.name }).returning({ id: s.orders.id }))[0].id;
    await stock?.apply();
    if (list) await d.update(s.orderRequests).set({ seen: true }).where(eq(s.orderRequests.token, list.token));
    // Onaylanan ilk siparişle aday müşteri olur
    await d.update(s.customers).set({ updatedAt: new Date(), ...(customer.stage !== "aktif" && FIRM.includes(o.status) && { stage: "aktif" as const }) }).where(eq(s.customers.id, customer.id));
    return { id: saved!, short: stock?.short ?? [], moved: stock?.moved ?? 0 };
  }));
  if (r.ok && r.data.moved) refresh();
  return r;
}
export async function deleteOrder(input: number) {
  const r = await run("yonetici", id, input, (oid, db) => db.transaction(async (d) => {
    const [o] = await d.select({ status: s.orders.status, stockUse: s.orders.stockUse }).from(s.orders).where(eq(s.orders.id, oid)).for("update");
    if ((await d.select({ id: s.payments.id }).from(s.payments).where(eq(s.payments.orderId, oid)).limit(1)).length) throw new UserError("Bu siparişe ödeme girilmiş. Önce ödemeyi silin ya da siparişi “İptal” yapın.");
    // Teslim edilen mal depoda değildir; kaydı silinince stok geri eklenmez
    const stock = o?.stockUse && o.status !== "teslim" ? await planStock(d, null, o.stockUse) : null;
    await stock?.apply();
    await d.delete(s.orders).where(eq(s.orders.id, oid));
    return { moved: stock?.moved ?? 0 };
  }));
  if (r.ok && r.data.moved) refresh();
  return r;
}
export async function addPayment(input: PaymentInput) {
  return run("editor", zPayment, input, async (v, d, user) => {
    const [o] = v.orderId ? await d.select({ customerId: s.orders.customerId, currency: s.orders.currency }).from(s.orders).where(eq(s.orders.id, v.orderId)) : [];
    if (v.orderId && !o) throw new UserError("Sipariş bulunamadı. Silinmiş olabilir.");
    if (v.paidOn > today()) throw new UserError("Ödeme tarihi ileri bir gün olamaz.");
    if (!o && !(await d.select({ id: s.customers.id }).from(s.customers).where(eq(s.customers.id, v.customerId))).length) throw new UserError("Müşteri bulunamadı. Silinmiş olabilir.");
    // Siparişe bağlı ödeme siparişin müşterisine ve para birimine yazılır
    await d.insert(s.payments).values({ ...v, ...o, author: user.name });
  });
}
export async function deletePayment(input: number) {
  return run("editor", id, input, async (v, d) => { await d.delete(s.payments).where(eq(s.payments.id, v)); });
}
export async function orderProduct(input: { productId: number; customerId: number | null }) {
  const { stockTracking } = await getSettings();
  return run("editor", z.object({ productId: id, customerId: id.nullable() }), input, async (v, d) => {
    const [product] = await orderProducts(d, [v.productId]);
    if (!product) throw new UserError("Ürün bulunamadı. Silinmiş olabilir.");
    return { product, tracking: stockTracking && !product.made, last: v.customerId ? await lastPrice(d, v.customerId, v.productId) : null };
  });
}
export async function readOrderMessage(input: string) {
  return run("editor", z.string().trim().min(5, "Mesajı yapıştırın.").max(60000), input, async (text, d) => {
    const r = await readMessage(d, text);
    if (!r.lines.length) throw new UserError(r.missing.length ? `Mesajdaki ürünler katalogda bulunamadı: ${r.missing.slice(0, 5).join(", ")}` : "Mesajda sipariş bulunamadı. Siteden gelen WhatsApp mesajının tamamını yapıştırın.");
    return r;
  });
}
