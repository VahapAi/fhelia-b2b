import { CustomerList } from "@/components/admin/crm-customers";
import { can, requireUser } from "@/lib/admin/auth";
import { customerTable } from "@/lib/admin/crm";
import { STAGES } from "@/lib/crm";

export const metadata = { title: "Müşteriler" };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export default async function Page({ searchParams }: PageProps<"/admin/musteriler">) {
  const user = await requireUser("editor"), sp = await searchParams;
  const q = { q: one(sp.q).slice(0, 80), durum: STAGES.find((x) => x === one(sp.durum)) ?? "", liste: ["borc", "takip"].find((x) => x === one(sp.liste)) ?? "", sayfa: Math.min(9999, Math.max(1, Math.floor(Number(one(sp.sayfa))) || 1)) };
  return <div className="page"><CustomerList key={JSON.stringify(q)} {...await customerTable(q)} q={q} canExport={can(user, "yonetici")} fresh={one(sp.yeni) === "1"} /></div>;
}
