import { asc, sql } from "drizzle-orm";
import { Categories } from "@/components/admin/catalog-forms";
import { Head } from "@/components/admin/shell";
import { can, requireUser } from "@/lib/admin/auth";
import { picks } from "@/lib/admin/queries";
import { categories, db, products } from "@/lib/db";

export const metadata = { title: "Kategoriler" };
export default async function Page() {
  const user = await requireUser(), d = await db();
  const [cats, counts, all] = await Promise.all([d.select().from(categories).orderBy(asc(categories.position), asc(categories.id)), d.select({ id: products.categoryId, n: sql<number>`count(*)::int` }).from(products).groupBy(products.categoryId), picks()]);
  const own = new Map(counts.map((c) => [c.id, c.n])), count = (id: number): number => (own.get(id) ?? 0) + cats.filter((c) => c.parentId === id).reduce((n, c) => n + count(c.id), 0);
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title="Kategoriler" text="Buradaki sıra menüde ve filtrelerde de kullanılır." /><Categories cats={cats.map((c) => ({ ...c, count: count(c.id) }))} products={all} canEdit={can(user, "editor")} /></div>;
}
