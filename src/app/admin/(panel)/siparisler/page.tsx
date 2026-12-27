import { ButtonLink } from "@/components/admin/button";
import { OrderList } from "@/components/admin/crm-orders";
import { Sign } from "@/components/admin/icons";
import { Head } from "@/components/admin/shell";
import { requireUser } from "@/lib/admin/auth";
import { orderTable } from "@/lib/admin/crm";
import { ORDER_STATUSES } from "@/lib/crm";

export const metadata = { title: "Siparişler" };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export default async function Page({ searchParams }: PageProps<"/admin/siparisler">) {
  await requireUser("editor");
  const sp = await searchParams, q = { q: one(sp.q).slice(0, 80), durum: ["acik", ...ORDER_STATUSES].find((x) => x === one(sp.durum)) ?? "", sayfa: Math.min(9999, Math.max(1, Math.floor(Number(one(sp.sayfa))) || 1)) };
  return <div className="page"><Head title="Siparişler" text="WhatsApp, telefon ya da mağazadan alınan siparişler. Yalnızca yönetici ve editörler görür."><ButtonLink href="/admin/siparisler/yeni"><Sign name="plus" className="size-4" />Sipariş gir</ButtonLink></Head><OrderList key={JSON.stringify(q)} {...await orderTable(q)} q={q} /></div>;
}
