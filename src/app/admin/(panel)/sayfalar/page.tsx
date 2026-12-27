import { asc } from "drizzle-orm";
import { OrderedLinks } from "@/components/admin/catalog-forms";
import { Head } from "@/components/admin/shell";
import { ButtonLink } from "@/components/ui/button";
import { can, requireUser } from "@/lib/admin/auth";
import { db, pages } from "@/lib/db";

export const metadata = { title: "Sayfalar" };
export default async function Page() {
  const user = await requireUser(), rows = await (await db()).select().from(pages).orderBy(asc(pages.position), asc(pages.id));
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title="Sayfalar" text="Kurumsal ve yasal metinler. Onaylanmayan metinler sitede “taslak” uyarısıyla durur.">{can(user, "editor") && <ButtonLink href="/admin/sayfalar/yeni">Sayfa ekle</ButtonLink>}</Head><OrderedLinks table="sayfa" canEdit={can(user, "editor")} rows={rows.map((p) => ({ id: p.id, title: p.title.tr ?? "", sub: `/${p.slug}`, href: `/admin/sayfalar/${p.id}`, tag: !p.visible ? "Gizli" : p.needsReview ? "Onay bekliyor" : undefined }))} /></div>;
}
