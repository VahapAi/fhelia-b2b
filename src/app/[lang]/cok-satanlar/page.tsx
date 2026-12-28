import { langParam } from "@/lib/i18n/param";
import type { Metadata } from "next";
import { Catalogue, isFiltered } from "@/components/shop/catalogue";
import { getIndex } from "@/lib/catalog";
import { dict } from "@/lib/i18n/dict";
import { meta } from "@/lib/seo";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/cok-satanlar">): Promise<Metadata> {
  const lang = langParam((await params).lang), t = dict(lang);
  return meta({ lang, path: "/cok-satanlar", title: t["sort_cok-satan"], description: t.bestText, noindex: isFiltered(await searchParams) });
}
export default async function Page({ params, searchParams }: PageProps<"/[lang]/cok-satanlar">) {
  const lang = langParam((await params).lang), t = dict(lang), title = t["sort_cok-satan"];
  return <Catalogue lang={lang} rows={(await getIndex()).filter((r) => r.best)} params={await searchParams} title={title} text={t.bestText} crumbs={[{ name: title }]} defaultSort="cok-satan" />;
}
