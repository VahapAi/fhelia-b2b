import { desc, gt, isNotNull } from "drizzle-orm";
import { Requests } from "@/components/admin/other-forms";
import { Head } from "@/components/admin/shell";
import { can, requireUser } from "@/lib/admin/auth";
import { when } from "@/lib/admin/queries";
import { db, orderRequests, orders } from "@/lib/db";
import type { Lang } from "@/lib/i18n/config";

export const metadata = { title: "Sipariş talepleri" };
export default async function Page() {
  const user = await requireUser(), d = await db(), canEdit = can(user, "editor"), made = canEdit ? await d.select({ id: orders.id, token: orders.request }).from(orders).where(isNotNull(orders.request)) : [], rows = await d.select().from(orderRequests).where(gt(orderRequests.expiresAt, new Date())).orderBy(desc(orderRequests.createdAt)).limit(200);
  return <div className="page"><Head title="Sipariş talepleri" text="Müşterilerin bağlantı oluşturarak paylaştığı listeler. Kısa listeler doğrudan WhatsApp’a gider ve burada görünmez. Listeler 90 gün saklanır." /><Requests rows={rows.map((r) => ({ token: r.token, lang: r.lang as Lang, items: r.items, seen: r.seen, date: when(r.createdAt), order: made.find((o) => o.token === r.token)?.id ?? null }))} canEdit={canEdit} /></div>;
}
