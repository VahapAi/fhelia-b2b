import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { CollectionForm } from "@/components/admin/catalog-forms";
import { Head } from "@/components/admin/shell";
import { can, requireUser } from "@/lib/admin/auth";
import { picks } from "@/lib/admin/queries";
import type { CollectionInput } from "@/lib/admin/schemas";
import { collectionProducts, collections, db } from "@/lib/db";

export const metadata = { title: "Koleksiyon" };
export default async function Page({ params }: PageProps<"/admin/koleksiyonlar/[id]">) {
  const user = await requireUser(), { id } = await params, all = await picks();
  let c: CollectionInput = { slug: "", name: {}, intro: {}, image: "", visible: true, seoTitle: {}, seoDescription: {}, productIds: [] };
  if (id !== "yeni") {
    if (!/^\d{1,9}$/.test(id)) notFound();
    const d = await db(), [row] = await d.select().from(collections).where(eq(collections.id, Number(id)));
    if (!row) notFound();
    const items = await d.select({ id: collectionProducts.productId }).from(collectionProducts).where(eq(collectionProducts.collectionId, row.id)).orderBy(asc(collectionProducts.position));
    c = { id: row.id, slug: row.slug, name: row.name, intro: row.intro, image: row.image, visible: row.visible, seoTitle: row.seoTitle, seoDescription: row.seoDescription, productIds: items.map((i) => i.id) };
  }
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title={c.name.tr || "Yeni koleksiyon"} back="/admin/koleksiyonlar" /><CollectionForm key={id} initial={c} products={all} canEdit={can(user, "editor")} /></div>;
}
