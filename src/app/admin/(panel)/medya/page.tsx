import { desc } from "drizzle-orm";
import { MediaGrid } from "@/components/admin/other-forms";
import { Head } from "@/components/admin/shell";
import { can, requireUser } from "@/lib/admin/auth";
import { db, media } from "@/lib/db";

export const metadata = { title: "Medya" };
export default async function Page() {
  const user = await requireUser(), rows = await (await db()).select().from(media).orderBy(desc(media.id)).limit(1000);
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title="Medya" text="Yüklediğiniz görseller. JPG, PNG, WebP ve AVIF yükleyebilirsiniz; site için kendiliğinden küçültülür." /><MediaGrid rows={rows} canEdit={can(user, "editor")} /></div>;
}
