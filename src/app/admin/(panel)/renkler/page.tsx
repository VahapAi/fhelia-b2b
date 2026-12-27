import { asc, sql } from "drizzle-orm";
import { Colors } from "@/components/admin/catalog-forms";
import { Head } from "@/components/admin/shell";
import { can, requireUser } from "@/lib/admin/auth";
import { colors, db } from "@/lib/db";

export const metadata = { title: "Renkler" };
export default async function Page() {
  const user = await requireUser(), rows = await (await db()).select({ id: colors.id, name: colors.name, hex: colors.hex, used: sql<number>`(select count(*)::int from product_colors c where c.color_id = "colors"."id")` }).from(colors).orderBy(asc(colors.position), asc(colors.id));
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title="Renkler" text="Ürünlerde ve filtrede kullanılan renkler." /><Colors rows={rows} canEdit={can(user, "editor")} /></div>;
}
