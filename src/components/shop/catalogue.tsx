import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { flat, getCards, getCategories, getColors } from "@/lib/catalog";
import { GROUPS, parseQuery, run, sizeSort, type Group, type IndexRow, type Sort } from "@/lib/filters";
import { pick, to, type Lang } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import { SEASONS, STOCKS } from "@/lib/types";
import { Crumbs } from "./bits";
import { Grid } from "./card";
import { Listing, type FacetView } from "./listing";

type Props = { lang: Lang; rows: IndexRow[]; params: Record<string, string | string[] | undefined>; title: string; text?: string; crumbs: { name: string; href?: string }[]; defaultSort?: Sort; keep?: Record<string, string>; depth?: number; links?: { name: string; href: string }[]; empty?: string };

/** Filtreli ürün listesi. depth: kategori sayfasının derinliği; üst düzey zaten seçili olduğu için o filtre gösterilmez. */
export async function Catalogue({ lang, rows, params, title, text, crumbs, defaultSort = "yeni", keep = {}, depth = 0, links = [], empty }: Props) {
  const t = dict(lang), q = parseQuery(params, defaultSort), r = run(rows, q, lang);
  const [cards, tree, colors] = await Promise.all([getCards(r.ids), getCategories(), getColors()]), cats = flat(tree);
  const name = (g: Group, v: string) => g === "cinsiyet" || g === "kategori" || g === "alt" ? pick(cats.find((c) => c.slug === v)?.name, lang) || v : g === "renk" ? pick(colors.find((c) => c.slug === v)?.name, lang) || v : g === "sezon" ? t[`season_${v as (typeof SEASONS)[number]}`] : g === "stok" ? t[`stock_${v as (typeof STOCKS)[number]}`] : v;
  const order: Record<Group, (a: string, b: string) => number> = Object.fromEntries(GROUPS.map((g) => {
    const by = (list: readonly string[]) => (a: string, b: string) => list.indexOf(a) - list.indexOf(b);
    return [g, g === "beden" ? sizeSort : g === "renk" ? by(colors.map((c) => c.slug)) : g === "sezon" ? by(SEASONS) : g === "stok" ? by(STOCKS) : by(cats.map((c) => c.slug))];
  })) as never;
  const facets: FacetView[] = GROUPS.filter((g, i) => i >= depth && (r.facets[g].length > 1 || q.filters[g].length)).map((g) => ({
    group: g, options: [...r.facets[g]].sort((a, b) => order[g](a.value, b.value)).map((o) => ({ ...o, name: name(g, o.value), ...(g === "renk" && { hex: colors.find((c) => c.slug === o.value)?.hex }) })),
  }));
  return (
    <>
      <header className="px-gutter pt-5 pb-8 md:pt-7 md:pb-10">
        <Crumbs lang={lang} items={crumbs} />
        <h1 className="mt-5 text-[clamp(1.875rem,1.4rem+2vw,3.25rem)] leading-[1.05] tracking-[-0.035em]">{title}</h1>
        {text && <p className="mt-3 max-w-2xl text-soft">{text}</p>}
        {links.length > 0 && <ul className="no-bar -mx-(--gutter) mt-6 flex gap-2 overflow-x-auto px-gutter md:flex-wrap">{links.map((l) => <li key={l.href} className="shrink-0"><Link href={to(lang, l.href)} className="block border border-line bg-white px-3.5 py-2 text-sm hover:border-ink">{l.name}</Link></li>)}</ul>}
      </header>
      {rows.length ? <Listing query={{ ...q, page: r.page }} defaultSort={defaultSort} keep={keep} facets={facets} total={r.total} pages={r.pages} codes={cards.map((c) => c.code)} list={title}><Grid cards={cards} eager={4} /></Listing>
        : <div className="mx-gutter border-y border-line py-20 text-center"><p className="text-lg font-semibold">{empty ?? t.emptyCategory}</p><ButtonLink href={to(lang, "/urunler")} className="mt-6">{t.allProducts}</ButtonLink></div>}
    </>
  );
}
/** Filtrelenmiş adresler dizine girmez, canonical ana listeyi gösterir */
export const isFiltered = (params: Props["params"]) => [...GROUPS, "sirala", "sayfa"].some((k) => params[k]);
