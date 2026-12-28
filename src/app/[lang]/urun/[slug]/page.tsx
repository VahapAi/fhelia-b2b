import { langParam } from "@/lib/i18n/param";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs, JsonLd } from "@/components/shop/bits";
import { ProductView } from "@/components/shop/product-view";
import { Rail } from "@/components/shop/rail";
import { getProduct, getSettings, getSimilar } from "@/lib/catalog";
import { pick } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import { origin } from "@/lib/origin";
import { meta, seoText } from "@/lib/seo";

export const generateStaticParams = () => [];
type P = PageProps<"/[lang]/urun/[slug]">;
const load = async (params: P["params"]) => { const { lang: l, slug } = await params, lang = langParam(l), p = await getProduct(slug); return p ? { lang, p } : notFound(); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, p } = await load(params);
  return meta({ lang, path: `/urun/${p.slug}`, title: seoText(p.seoTitle, `${pick(p.name, lang)} ${p.code}`, lang), description: seoText(p.seoDescription, p.description, lang), image: p.images[0] });
}
export default async function Page({ params }: P) {
  const { lang, p } = await load(params), t = dict(lang), base = origin(), abs = (u: string) => (u.startsWith("http") ? u : base + u), [similar, s] = await Promise.all([getSimilar(p), getSettings()]);
  const crumbs = [...p.crumbs.map((c) => ({ name: pick(c.name, lang), href: `/kategori/${c.path}` })), { name: pick(p.name, lang) }];
  return (
    <>
      <div className="px-gutter pt-5 pb-5 max-lg:hidden"><Crumbs lang={lang} items={crumbs} /></div>
      <ProductView p={p} category={crumbs.slice(0, -1).map((c) => c.name).join(" / ")} />
      <div className="px-gutter pt-10 lg:hidden"><Crumbs lang={lang} items={crumbs} /></div>
      {similar.length > 0 && <section className="pt-16 md:pt-24"><Rail cards={similar} head={<h2 className="text-title">{t.similar}</h2>} /></section>}
      {/* Fiyat yayınlanmadığı için "offers" alanı yazılmaz; uydurma bilgi verilmez */}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Product", name: pick(p.name, lang), sku: p.code, image: p.gallery.slice(0, 6).map((i) => abs(i.url)), description: pick(p.description, lang) || undefined, brand: { "@type": "Brand", name: s.name }, category: crumbs.slice(0, -1).map((c) => c.name).join(" > "), color: p.colors.map((c) => pick(c.name, lang)).join(", "), size: p.pack.map((x) => x.size), material: pick(p.fabric, lang) || undefined, url: `${base}/${lang}/urun/${p.slug}` }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${base}/${lang}${"href" in c && c.href ? c.href : `/urun/${p.slug}`}` })) }} />
    </>
  );
}
