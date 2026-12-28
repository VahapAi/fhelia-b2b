import { langParam } from "@/lib/i18n/param";
import type { Metadata } from "next";
import { Catalogue } from "@/components/shop/catalogue";
import { getIndex } from "@/lib/catalog";
import { fill } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import { searchProducts } from "@/lib/search";
import { meta } from "@/lib/seo";

type P = PageProps<"/[lang]/arama">;
const term = async (sp: P["searchParams"]) => { const q = (await sp).q; return (Array.isArray(q) ? q[0] : q ?? "").trim().slice(0, 80); };
export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const lang = langParam((await params).lang), t = dict(lang), q = await term(searchParams);
  return meta({ lang, path: "/arama", title: q ? fill(t.searchResults, { q }) : t.search, noindex: true });
}
export default async function Page({ params, searchParams }: P) {
  const lang = langParam((await params).lang), t = dict(lang), q = await term(searchParams), [index, { ids, fixed }] = await Promise.all([getIndex(), searchProducts(q, lang)]), hit = new Set(ids);
  return <Catalogue lang={lang} rows={q ? index.filter((r) => hit.has(r.id)) : index} params={await searchParams} title={q ? fill(t.searchResults, { q }) : t.search} text={fixed && fill(t.searchFixed, { q: fixed })} crumbs={[{ name: t.search }]} keep={q ? { q } : {}} empty={fill(t.searchNone, { q })} />;
}
