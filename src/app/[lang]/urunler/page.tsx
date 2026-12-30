import { langParam } from "@/lib/i18n/param";
import type { Metadata } from "next";
import { Catalogue, isFiltered } from "@/components/shop/catalogue";
import { getCategories, getIndex } from "@/lib/catalog";
import { categoryTiles } from "@/lib/category-tiles";
import { dict } from "@/lib/i18n/dict";
import { meta } from "@/lib/seo";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/urunler">): Promise<Metadata> {
  const lang = langParam((await params).lang), t = dict(lang);
  return meta({ lang, path: "/urunler", title: t.allProducts, description: t.allProductsText, noindex: isFiltered(await searchParams) });
}
export default async function Page({ params, searchParams }: PageProps<"/[lang]/urunler">) {
  const lang = langParam((await params).lang), t = dict(lang), tree = (await getCategories()).filter((c) => c.count);
  // "Tişört" kadında da erkekte de var; birden çok ana kategori varken kartta hangisi olduğu yazılır
  const tiles = tree.length > 1 ? [...tree.map((cat) => ({ cat })), ...tree.flatMap((group) => group.children.map((cat) => ({ cat, group })))] : tree.flatMap((c) => c.children.map((cat) => ({ cat })));
  return <Catalogue lang={lang} rows={await getIndex()} params={await searchParams} title={t.allProducts} text={t.allProductsText} crumbs={[{ name: t.allProducts }]} links={await categoryTiles(tiles, lang)} />;
}
