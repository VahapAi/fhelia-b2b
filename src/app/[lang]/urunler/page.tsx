import type { Metadata } from "next";
import { Catalogue, isFiltered } from "@/components/shop/catalogue";
import { getCategories, getIndex } from "@/lib/catalog";
import { pick, type Lang } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import { meta } from "@/lib/seo";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/urunler">): Promise<Metadata> {
  const lang = (await params).lang as Lang, t = dict(lang);
  return meta({ lang, path: "/urunler", title: t.allProducts, description: t.allProductsText, noindex: isFiltered(await searchParams) });
}
export default async function Page({ params, searchParams }: PageProps<"/[lang]/urunler">) {
  const lang = (await params).lang as Lang, t = dict(lang), tree = await getCategories();
  return <Catalogue lang={lang} rows={await getIndex()} params={await searchParams} title={t.allProducts} text={t.allProductsText} crumbs={[{ name: t.allProducts }]} links={(tree.filter((c) => c.count).length > 1 ? tree.filter((c) => c.count) : (tree.find((c) => c.count)?.children ?? []).filter((c) => c.count)).map((c) => ({ name: pick(c.name, lang), href: `/kategori/${c.path}` }))} />;
}
