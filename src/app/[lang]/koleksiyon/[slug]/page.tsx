import { langParam } from "@/lib/i18n/param";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalogue, isFiltered } from "@/components/shop/catalogue";
import { getCollectionIds, getCollections, getIndex } from "@/lib/catalog";
import { pick } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import { meta, seoText } from "@/lib/seo";

type P = PageProps<"/[lang]/koleksiyon/[slug]">;
const load = async (params: P["params"]) => {
  const { lang: l, slug } = await params, lang = langParam(l), col = (await getCollections()).find((c) => c.slug === slug);
  return col ? { lang, col } : notFound();
};
export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { lang, col } = await load(params);
  return meta({ lang, path: `/koleksiyon/${col.slug}`, title: seoText(col.seoTitle, col.name, lang), description: seoText(col.seoDescription, col.intro, lang), image: col.image, noindex: isFiltered(await searchParams) });
}
export default async function Page({ params, searchParams }: P) {
  const { lang, col } = await load(params), t = dict(lang), ids = new Set(await getCollectionIds(col.id)), name = pick(col.name, lang);
  return <Catalogue lang={lang} rows={(await getIndex()).filter((r) => ids.has(r.id))} params={await searchParams} title={name} text={pick(col.intro, lang)} crumbs={[{ name: t.collections, href: "/koleksiyonlar" }, { name }]} />;
}
