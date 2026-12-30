import { langParam } from "@/lib/i18n/param";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/shop/bits";
import { Catalogue, isFiltered } from "@/components/shop/catalogue";
import { flat, getCategories, getIndex } from "@/lib/catalog";
import { categoryTiles } from "@/lib/category-tiles";
import { pick } from "@/lib/i18n/config";
import { origin } from "@/lib/origin";
import { meta, seoText } from "@/lib/seo";

type P = PageProps<"/[lang]/kategori/[...slug]">;
async function load(params: P["params"]) {
  const { lang: l, slug } = await params, lang = langParam(l), all = flat(await getCategories()), path = slug.join("/"), cat = all.find((c) => c.path === path);
  if (!cat) notFound();
  const chain = slug.map((_, i) => all.find((c) => c.path === slug.slice(0, i + 1).join("/"))!);
  // "Tişört" kadında da erkekte de var; başlıkta hangisi olduğu yazılır
  return { lang, path, cat, chain, name: [...chain.slice(0, 1).filter((c) => c !== cat), cat].map((c) => pick(c.name, lang)).join(" ") };
}
export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { lang, path, cat, name } = await load(params);
  return meta({ lang, path: `/kategori/${path}`, title: seoText(cat.seoTitle, name, lang), description: seoText(cat.seoDescription, cat.intro, lang), image: cat.image, noindex: isFiltered(await searchParams) });
}
export default async function Page({ params, searchParams }: P) {
  const { lang, path, cat, chain, name } = await load(params), depth = path.split("/").length, base = `${origin()}/${lang}`;
  const rows = (await getIndex()).filter((r) => r.path.slice(0, depth).join("/") === path);
  // En alt kategoride kardeşleri gösterilir: müşteri geri dönmeden öbürüne geçer
  const near = cat.children.some((c) => c.count) ? cat.children : (chain.at(-2)?.children ?? []), tiles = await categoryTiles(near.map((c) => ({ cat: c })), lang, path);
  return (
    <>
      <Catalogue lang={lang} rows={rows} params={await searchParams} title={name} text={pick(cat.intro, lang)} depth={depth} links={tiles.length > 1 || tiles.some((x) => !x.current) ? tiles : []}
        crumbs={chain.map((c, i) => ({ name: pick(c.name, lang), href: i < chain.length - 1 ? `/kategori/${c.path}` : undefined }))} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: chain.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: pick(c.name, lang), item: `${base}/kategori/${c.path}` })) }} />
    </>
  );
}
