"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { GROUPS, SORTS, toParams, type Group, type Query, type Sort } from "@/lib/filters";
import { fill } from "@/lib/i18n/config";
import { track } from "@/lib/track";
import { swatch } from "./bits";
import { useShop } from "./context";

export type FacetView = { group: Group; options: { value: string; name: string; count: number; hex?: string }[] };
type Props = { query: Query; defaultSort: Sort; keep: Record<string, string>; facets: FacetView[]; total: number; pages: number; codes: string[]; list: string; children: ReactNode };

export function Listing({ query, defaultSort, keep, facets, total, pages, codes, list, children }: Props) {
  const { t } = useShop(), router = useRouter(), path = usePathname();
  const [wait, start] = useTransition(), [drawer, setDrawer] = useState(false), [next, setNext] = useState<{ from: Query; to: Query } | null>(null);
  // Sunucudan yanıt gelene kadar tıklanan kutu hemen işaretlenir
  const q = next && next.from === query ? next.to : query;
  const url = (v: Query) => path + toParams(v, defaultSort, keep);
  const go = (v: Partial<Query>) => { const to = { ...q, page: 1, ...v }; setNext({ from: query, to }); start(() => router.push(url(to), { scroll: false })); };
  const toggle = (g: Group, v: string) => go({ filters: { ...q.filters, [g]: q.filters[g].includes(v) ? q.filters[g].filter((x) => x !== v) : [...q.filters[g], v] } });
  const clear = () => go({ filters: Object.fromEntries(GROUPS.map((g) => [g, []])) as unknown as Query["filters"] });
  const chosen = facets.flatMap((f) => q.filters[f.group].map((v) => ({ group: f.group, value: v, name: f.options.find((o) => o.value === v)?.name ?? v })));
  const key = codes.join();
  useEffect(() => { if (key) track("view_item_list", { item_list_name: list, items: key.split(",").map((c) => ({ item_id: c })) }); }, [key, list]);

  const groups = (
    <div className="divide-y divide-line border-y border-line">
      {facets.map((f, i) => (
        <details key={f.group} open={i < 4 || q.filters[f.group].length > 0}>
          <summary className="flex min-h-12 items-center justify-between text-sm font-semibold">{t[`f_${f.group}`]}<Icon name="down" className="size-4" /></summary>
          {f.group === "renk" ? (
            <ul className="grid grid-cols-2 gap-x-2 pb-4 lg:grid-cols-1">{f.options.map((o) => <Option key={o.value} o={o} group={f.group} on={q.filters[f.group].includes(o.value)} toggle={toggle}><span className="size-4 shrink-0 rounded-full ring-1 ring-ink/20" style={{ background: swatch(o.value, o.hex) }} /></Option>)}</ul>
          ) : f.group === "beden" ? (
            <ul className="flex flex-wrap gap-1.5 pb-4">{f.options.map((o) => <li key={o.value}><button type="button" aria-pressed={q.filters.beden.includes(o.value)} disabled={!o.count && !q.filters.beden.includes(o.value)} onClick={() => toggle("beden", o.value)} className="min-h-10 min-w-11 border border-line bg-white px-2 text-sm font-semibold hover:border-ink disabled:opacity-40 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">{o.name}</button></li>)}</ul>
          ) : <ul className="pb-3">{f.options.map((o) => <Option key={o.value} o={o} group={f.group} on={q.filters[f.group].includes(o.value)} toggle={toggle} />)}</ul>}
        </details>
      ))}
    </div>
  );
  const sort = <label className="flex items-center gap-2 text-sm"><span className="text-soft max-sm:sr-only">{t.sort}</span><select value={q.sort} onChange={(e) => go({ sort: e.target.value as Sort })} className="h-11 border border-line bg-white ps-3 pe-2 font-semibold">{SORTS.map((s) => <option key={s} value={s}>{t[`sort_${s}`]}</option>)}</select></label>;

  return (
    <div className="px-gutter lg:grid lg:grid-cols-[14.5rem_1fr] lg:gap-10">
      <aside aria-label={t.filters} className="hidden lg:block"><div className="sticky top-[calc(var(--header)+1rem)] max-h-[calc(100dvh-var(--header)-2rem)] overflow-y-auto pb-4 [scrollbar-width:thin]">{groups}</div></aside>
      <div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <Button kind="quiet" className="lg:hidden" onClick={() => setDrawer(true)}><Icon name="filter" className="size-4" />{t.filters}{chosen.length > 0 && <span className="grid size-5 place-items-center rounded-full bg-ink text-micro text-paper">{chosen.length}</span>}</Button>
          <p role="status" className="hidden text-sm text-soft sm:block">{fill(t.products, { n: total })}</p>
          {sort}
        </div>
        {chosen.length > 0 && (
          <ul className="mb-5 flex flex-wrap items-center gap-2">
            {chosen.map((c) => <li key={c.group + c.value}><button type="button" onClick={() => toggle(c.group, c.value)} aria-label={fill(t.removeFilter, { name: c.name })} className="flex min-h-9 items-center gap-1.5 bg-fill ps-3 pe-2 text-xs font-semibold hover:bg-sand">{c.name}<Icon name="close" className="size-3.5" /></button></li>)}
            <li><button type="button" onClick={clear} className="px-2 py-2 text-xs font-semibold underline underline-offset-4">{t.clear}</button></li>
          </ul>
        )}
        <div aria-busy={wait} className={`transition-opacity ${wait ? "opacity-50" : ""}`}>
          {total ? children : <div className="border-y border-line py-20 text-center"><p className="text-lg font-semibold">{t.noProducts}</p><p className="mt-1.5 text-sm text-soft">{t.noProductsHint}</p>{chosen.length > 0 && <Button className="mt-6" onClick={clear}>{t.clear}</Button>}</div>}
        </div>
        {pages > 1 && (
          <nav aria-label={fill(t.page, { n: query.page })} className="mt-14 flex items-center justify-center gap-1">
            {query.page > 1 && <Link href={url({ ...query, page: query.page - 1 })} rel="prev" aria-label={t.prev} className="grid size-11 place-items-center border border-line hover:border-ink"><Icon name="left" className="size-4 flip" /></Link>}
            {Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - query.page) < 2).map((n, i, a) => (
              <span key={n} className="flex items-center">{i > 0 && n - a[i - 1] > 1 && <span className="px-2 text-soft">…</span>}<Link href={url({ ...query, page: n })} aria-label={fill(t.page, { n })} aria-current={n === query.page ? "page" : undefined} className="grid size-11 place-items-center text-sm font-semibold hover:bg-fill aria-[current]:bg-ink aria-[current]:text-paper">{n}</Link></span>
            ))}
            {query.page < pages && <Link href={url({ ...query, page: query.page + 1 })} rel="next" aria-label={t.next} className="grid size-11 place-items-center border border-line hover:border-ink"><Icon name="right" className="size-4 flip" /></Link>}
          </nav>
        )}
      </div>
      <Sheet open={drawer} onClose={() => setDrawer(false)} label={t.filters} side="start">
        <div className="flex h-full flex-col">
          <div className="flex h-15 items-center justify-between border-b border-line px-4"><h2 className="text-lg">{t.filters}</h2><button type="button" onClick={() => setDrawer(false)} aria-label={t.close} className="-me-2 grid size-11 place-items-center"><Icon name="close" /></button></div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-6">{groups}</div>
          <div className="grid grid-cols-[auto_1fr] gap-2 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"><Button kind="quiet" onClick={clear} disabled={!chosen.length}>{t.clear}</Button><Button onClick={() => setDrawer(false)} aria-busy={wait}>{fill(t.showResults, { n: total })}</Button></div>
        </div>
      </Sheet>
    </div>
  );
}
function Option({ o, group, on, toggle, children }: { o: FacetView["options"][0]; group: Group; on: boolean; toggle: (g: Group, v: string) => void; children?: ReactNode }) {
  return <li><label className={`flex min-h-9 items-center gap-2.5 text-sm ${!o.count && !on ? "opacity-45" : ""}`}><input type="checkbox" checked={on} disabled={!o.count && !on} onChange={() => toggle(group, o.value)} className="size-4 shrink-0 accent-ink" />{children}<span className="min-w-0 py-1 leading-snug break-words">{o.name}</span><span className="ms-auto text-xs text-soft tabular-nums">{o.count}</span></label></li>;
}
