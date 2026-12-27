import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { PageForm } from "@/components/admin/other-forms";
import { Head } from "@/components/admin/shell";
import { can, requireUser } from "@/lib/admin/auth";
import type { PageInput } from "@/lib/admin/schemas";
import { db, pages } from "@/lib/db";

export const metadata = { title: "Sayfa" };
export default async function Page({ params }: PageProps<"/admin/sayfalar/[id]">) {
  const user = await requireUser(), { id } = await params;
  let p: PageInput = { slug: "", kind: "kurumsal", title: {}, body: {}, faqs: [], visible: true, needsReview: true, seoTitle: {}, seoDescription: {} };
  if (id !== "yeni") {
    if (!/^\d{1,9}$/.test(id)) notFound();
    const [r] = await (await db()).select().from(pages).where(eq(pages.id, Number(id)));
    if (!r) notFound();
    p = { id: r.id, slug: r.slug, kind: r.kind, title: r.title, body: r.body, faqs: r.faqs, visible: r.visible, needsReview: r.needsReview, seoTitle: r.seoTitle, seoDescription: r.seoDescription };
  }
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title={p.title.tr || "Yeni sayfa"} back="/admin/sayfalar" /><PageForm key={id} initial={p} canEdit={can(user, "editor")} /></div>;
}
