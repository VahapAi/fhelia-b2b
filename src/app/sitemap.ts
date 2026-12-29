import type { MetadataRoute } from "next";
import { flat, getCategories, getCollections, getEmptyPaths, getPage, getPageSlugs, getProductSlugs, getSettings } from "@/lib/catalog";
import { origin } from "@/lib/origin";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const s = await getSettings();
  if (!s.siteOpen) return [];
  const [cats, cols, products, pages, empty] = await Promise.all([getCategories(), getCollections(), getProductSlugs(), getPageSlugs(), getEmptyPaths()]), base = origin();
  const ready = (await Promise.all(pages.map((p) => getPage(p.slug)))).filter((p) => p && !p.needsReview);
  const entry = (path: string, at?: string) => s.langs.map((lang) => ({ url: `${base}/${lang}${path}`, lastModified: at, alternates: { languages: { ...Object.fromEntries(s.langs.map((l) => [l, `${base}/${l}${path}`])), "x-default": `${base}/tr${path}` } } }));
  return [
    ...["", "/urunler", "/yeni-gelenler", "/cok-satanlar", "/koleksiyonlar"].filter((p) => !empty.includes(p)).flatMap((p) => entry(p)), ...flat(cats).filter((c) => c.count).flatMap((c) => entry(`/kategori/${c.path}`)),
    ...cols.flatMap((c) => entry(`/koleksiyon/${c.slug}`)), ...products.flatMap((p) => entry(`/urun/${p.slug}`, p.at)), ...ready.flatMap((p) => entry(`/${p!.slug}`, p!.updatedAt)),
  ];
}
