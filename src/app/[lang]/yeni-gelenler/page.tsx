import { langParam } from "@/lib/i18n/param";
import type { Metadata } from "next";
import { Catalogue, isFiltered } from "@/components/shop/catalogue";
import { getIndex, getSettings, isNewAt } from "@/lib/catalog";
import { sortRows } from "@/lib/filters";
import { dict } from "@/lib/i18n/dict";
import { meta } from "@/lib/seo";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/yeni-gelenler">): Promise<Metadata> {
  const lang = langParam((await params).lang), t = dict(lang);
  return meta({ lang, path: "/yeni-gelenler", title: t.searchNew, description: t.newText, noindex: isFiltered(await searchParams) });
}
export default async function Page({ params, searchParams }: PageProps<"/[lang]/yeni-gelenler">) {
  const lang = langParam((await params).lang), t = dict(lang), [index, s] = await Promise.all([getIndex(), getSettings()]), fresh = index.filter((r) => isNewAt(r, s.newDays));
  // Süre içinde eklenen ürün yoksa en son eklenenler gösterilir
  return <Catalogue lang={lang} rows={fresh.length ? fresh : sortRows(index, "yeni", lang).slice(0, 24)} params={await searchParams} title={t.searchNew} text={t.newText} crumbs={[{ name: t.searchNew }]} />;
}
