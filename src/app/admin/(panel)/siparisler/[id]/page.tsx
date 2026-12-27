import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { OrderForm, type SaleDraft } from "@/components/admin/crm-orders";
import { PaidBadge } from "@/components/admin/crm-parts";
import { ORDER_TONE } from "@/components/admin/labels";
import { Head } from "@/components/admin/shell";
import { Badge } from "@/components/admin/ui";
import { can, requireUser } from "@/lib/admin/auth";
import { orderCard, requestLines, type CustomerPick } from "@/lib/admin/crm";
import { getSettings } from "@/lib/catalog";
import { day, ORDER_NAMES, orderNo, orderTotals, today } from "@/lib/crm";
import { customers, db, orders } from "@/lib/db";

export const metadata = { title: "Sipariş" };
const brief = (c: typeof customers.$inferSelect): CustomerPick => ({ id: c.id, name: c.name, contact: c.contact, phone: c.phone, phoneKey: c.phoneKey, city: c.city, lang: c.lang, currency: c.currency });
export default async function Page({ params, searchParams }: PageProps<"/admin/siparisler/[id]">) {
  const user = await requireUser("editor"), { id } = await params, sp = await searchParams, { stockTracking } = await getSettings();
  if (id === "yeni") {
    const d = await db(), token = typeof sp.talep === "string" ? sp.talep.slice(0, 60) : "", who = typeof sp.musteri === "string" && /^\d{1,9}$/.test(sp.musteri) ? Number(sp.musteri) : 0;
    if (token) { const [same] = await d.select({ id: orders.id }).from(orders).where(eq(orders.request, token)); if (same) redirect(`/admin/siparisler/${same.id}`); }
    const list = token ? await requestLines(d, token) : null, [c] = who ? await d.select().from(customers).where(eq(customers.id, who)) : [];
    if (token && !list) notFound();
    const draft: SaleDraft = { status: "yeni", orderedOn: today(), currency: c?.currency ?? "TRY", items: list?.lines ?? [], discount: 0, shipping: 0, carrier: "", tracking: "", note: "", request: list ? token : null };
    return <div className="page"><Head title="Yeni sipariş" back={list ? "/admin/talepler" : "/admin/siparisler"} text={list ? "Ürünler sitedeki talepten alındı. Müşteriyi ve fiyatları ekleyin." : "Müşteriyi seçin, ürünleri ekleyin. Fiyatlar yalnızca burada görünür, siteye yazılmaz."} /><OrderForm key="yeni" initial={draft} customer={c ? brief(c) : null} tracking={stockTracking} /></div>;
  }
  const card = /^\d{1,9}$/.test(id) ? await orderCard(Number(id)) : null;
  if (!card) notFound();
  const { order: o, customer: c, payments, names } = card, paid = payments.reduce((n, p) => n + p.amount, 0);
  return (
    <div className="page">
      <Head title={`Sipariş ${orderNo(o.id)}`} back="/admin/siparisler" text={`${c.name}, ${day(o.orderedOn)}`} badge={<><Badge dot tone={ORDER_TONE[o.status]}>{ORDER_NAMES[o.status]}</Badge><PaidBadge o={{ status: o.status, total: o.total, paid, unpriced: orderTotals(o).unpriced > 0 }} /></>} />
      <OrderForm key={`${o.id}-${c.id}`} initial={{ id: o.id, status: o.status, orderedOn: o.orderedOn, currency: o.currency, items: o.items, discount: o.discount, shipping: o.shipping, carrier: o.carrier, tracking: o.tracking, note: o.note, request: o.request }} customer={brief(c)} tracking={stockTracking} extra={{ status: o.status, stockUse: o.stockUse, payments, names, author: o.author, canDelete: can(user, "yonetici") }} />
    </div>
  );
}
