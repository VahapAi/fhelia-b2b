import { desc, inArray } from "drizzle-orm";
import { SiteEditor, type LinkOption } from "@/components/admin/site-editor";
import { can, requireUser } from "@/lib/admin/auth";
import { when } from "@/lib/admin/queries";
import { flat, getCategories, getCollections, getPageSlugs, getSettings } from "@/lib/catalog";
import { db, documents, pages, siteVersions } from "@/lib/db";
import { pick } from "@/lib/i18n/config";
import { seedSite } from "@/lib/seed/site";
import type { SiteDoc } from "@/lib/site/doc";

export const metadata = { title: "Site tasarımı" };
export default async function Page() {
  const user = await requireUser(), d = await db();
  const [docs, versions, cats, cols, slugs, titles, s] = await Promise.all([d.select().from(documents).where(inArray(documents.key, ["site-taslak", "site-yayin"])), d.select({ id: siteVersions.id, author: siteVersions.author, at: siteVersions.createdAt }).from(siteVersions).orderBy(desc(siteVersions.id)).limit(20), getCategories(), getCollections(), getPageSlugs(), d.select({ slug: pages.slug, title: pages.title }).from(pages), getSettings()]);
  let draft = docs.find((x) => x.key === "site-taslak"), live = docs.find((x) => x.key === "site-yayin");
  if (!draft) [draft] = await d.insert(documents).values({ key: "site-taslak", data: live?.data ?? seedSite }).returning();
  live ??= draft;
  const roots = new Map(cats.map((c) => [c.slug, pick(c.name, "tr")]));
  const links: LinkOption[] = [
    { href: "/", label: "Ana sayfa" }, { href: "/urunler", label: "Tüm Ürünler" }, { href: "/yeni-gelenler", label: "Yeni Gelenler" }, { href: "/cok-satanlar", label: "Çok Satanlar" }, { href: "/koleksiyonlar", label: "Koleksiyonlar" },
    ...flat(cats).map((c) => ({ href: `/kategori/${c.path}`, label: c.parentId ? `${roots.get(c.path.split("/")[0])} / ${pick(c.name, "tr")}` : `${pick(c.name, "tr")} (kategori)` })), ...cols.map((c) => ({ href: `/koleksiyon/${c.slug}`, label: `${pick(c.name, "tr")} (koleksiyon)` })),
    ...slugs.map((p) => ({ href: `/${p.slug}`, label: `${pick(titles.find((t) => t.slug === p.slug)?.title, "tr")} (sayfa)` })),
  ];
  const { rev } = draft, doc = draft.data as SiteDoc;
  return <SiteEditor initial={doc} rev={rev} changed={JSON.stringify(doc) !== JSON.stringify(live.data)} langs={s.langs} links={links} versions={versions.map((v) => ({ id: v.id, label: `${when(v.at)}, ${v.author}` }))} canEdit={can(user, "editor")} />;
}
