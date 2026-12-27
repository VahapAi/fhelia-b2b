import { desc, gt } from "drizzle-orm";
import { Requests } from "@/components/admin/other-forms";
import { Head } from "@/components/admin/shell";
import { can, requireUser } from "@/lib/admin/auth";
import { when } from "@/lib/admin/queries";
import { db, orderRequests } from "@/lib/db";
import type { Lang } from "@/lib/i18n/config";

export const metadata = { title: "Sipariş talepleri" };
export default async function Page() {
  const user = await requireUser(), rows = await (await db()).select().from(orderRequests).where(gt(orderRequests.expiresAt, new Date())).orderBy(desc(orderRequests.createdAt)).limit(200);
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title="Sipariş talepleri" text="Müşterilerin bağlantı oluşturarak paylaştığı listeler. Kısa listeler doğrudan WhatsApp’a gider ve burada görünmez. Listeler 90 gün saklanır." /><Requests rows={rows.map((r) => ({ token: r.token, lang: r.lang as Lang, items: r.items, seen: r.seen, date: when(r.createdAt) }))} canEdit={can(user, "editor")} /></div>;
}
