import { asc, sql } from "drizzle-orm";
import { OrderedLinks } from "@/components/admin/catalog-forms";
import { Head } from "@/components/admin/shell";
import { ButtonLink } from "@/components/admin/button";
import { Icon } from "@/components/ui/icons";
import { can, requireUser } from "@/lib/admin/auth";
import { collections, db } from "@/lib/db";

export const metadata = { title: "Koleksiyonlar" };
export default async function Page() {
  const user = await requireUser(), rows = await (await db()).select({ id: collections.id, name: collections.name, image: collections.image, visible: collections.visible, n: sql<number>`(select count(*)::int from collection_products c where c.collection_id = "collections"."id")` }).from(collections).orderBy(asc(collections.position), asc(collections.id));
  return <div className="page"><Head title="Koleksiyonlar" text="Ürünleri bir başlık altında toplar. Sıra sitede de aynıdır.">{can(user, "editor") && <ButtonLink href="/admin/koleksiyonlar/yeni"><Icon name="plus" className="size-4" />Koleksiyon ekle</ButtonLink>}</Head><OrderedLinks table="koleksiyon" canEdit={can(user, "editor")} rows={rows.map((c) => ({ id: c.id, title: c.name.tr ?? "", sub: `${c.n} ürün`, image: c.image, href: `/admin/koleksiyonlar/${c.id}`, tag: c.visible ? undefined : "Gizli" }))} /></div>;
}
