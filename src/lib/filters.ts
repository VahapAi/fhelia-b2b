import type { L10n, Lang } from "./i18n/config.ts";
import { pick } from "./i18n/config.ts";
import type { Season, Stock } from "./types.ts";

export const GROUPS = ["cinsiyet", "kategori", "alt", "beden", "renk", "sezon", "stok"] as const;
export type Group = (typeof GROUPS)[number];
export const SORTS = ["karisik", "yeni", "cok-satan", "ad", "kod"] as const;
export type Sort = (typeof SORTS)[number];
export type Filters = Record<Group, string[]>;
export type Query = { filters: Filters; sort: Sort; page: number };
/** Filtreleme için gereken en küçük ürün kaydı */
export type IndexRow = { id: number; code: string; name: L10n; path: string[]; sizes: string[]; colors: { slug: string; stock: Stock }[]; season: Season; stock: Stock; best: boolean; position: number; at: number; newMode: "oto" | "evet" | "hayir" };
export type Facets = Record<Group, { value: string; count: number }[]>;
export const PAGE_SIZE = 36;

type Params = Record<string, string | string[] | undefined>;
export function parseQuery(params: Params, defaultSort: Sort = "karisik"): Query {
  const one = (k: string) => { const v = params[k]; return (Array.isArray(v) ? v.join(",") : v) ?? ""; };
  const filters = Object.fromEntries(GROUPS.map((g) => [g, [...new Set(one(g).split(",").map((v) => v.trim()).filter((v) => v && v.length <= 40))].slice(0, 40)])) as Filters;
  const sort = one("sirala") as Sort, page = Math.floor(Number(one("sayfa")));
  return { filters, sort: SORTS.includes(sort) ? sort : defaultSort, page: page > 1 && page < 10000 ? page : 1 };
}
export function toParams(q: Query, defaultSort: Sort = "karisik", keep?: Record<string, string>) {
  const p = new URLSearchParams(keep);
  for (const g of GROUPS) if (q.filters[g].length) p.set(g, q.filters[g].join(","));
  if (q.sort !== defaultSort) p.set("sirala", q.sort);
  if (q.page > 1) p.set("sayfa", String(q.page));
  // Virgül adres çubuğunda okunur kalsın
  const s = p.toString().replace(/%2C/g, ",");
  return s ? `?${s}` : "";
}

const values: Record<Group, (r: IndexRow) => string[]> = {
  cinsiyet: (r) => r.path.slice(0, 1), kategori: (r) => r.path.slice(1, 2), alt: (r) => r.path.slice(2, 3), beden: (r) => r.sizes, renk: (r) => r.colors.map((c) => c.slug), sezon: (r) => [r.season], stok: (r) => [...new Set(r.colors.map((c) => c.stock))],
};
/** Renk ve stok birlikte seçilince aynı renkte aranır: "siyah + stokta" yalnızca siyahı stokta olanları getirir. */
const matches = (r: IndexRow, f: Filters, skip?: Group) => {
  const renk = skip === "renk" ? [] : f.renk, stok = skip === "stok" ? [] : f.stok;
  if ((renk.length || stok.length) && !r.colors.some((c) => (!renk.length || renk.includes(c.slug)) && (!stok.length || stok.includes(c.stock)))) return false;
  return GROUPS.every((g) => g === skip || g === "renk" || g === "stok" || !f[g].length || values[g](r).some((v) => f[g].includes(v)));
};
const codeOrder = new Intl.Collator("tr", { numeric: true });

export const sortRows = (rows: IndexRow[], sort: Sort, lang: Lang) => {
  const newest = (a: IndexRow, b: IndexRow) => b.at - a.at || b.id - a.id, names = new Intl.Collator(lang);
  return [...rows].sort(sort === "ad" ? (a, b) => names.compare(pick(a.name, lang), pick(b.name, lang)) || newest(a, b)
    : sort === "kod" ? (a, b) => codeOrder.compare(a.code, b.code)
    : sort === "cok-satan" ? (a, b) => Number(b.best) - Number(a.best) || a.position - b.position || newest(a, b) : newest);
};

/** Listede her renk ayrı karttır: ürün, renk sayısı kadar satıra açılır. Filtre ve sayılar da kart üzerinden hesaplanır. */
const byColor = (rows: IndexRow[]) => rows.flatMap((r) => (r.colors.length ? r.colors.map((c) => ({ ...r, colors: [c] })) : [r]));

/** Adrese ve güne bağlı olmayan sabit karışıklık: sayfalar arasında kart atlanmaz ya da tekrar etmez */
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32; };
const colorOf = (r: IndexRow) => r.colors[0]?.slug ?? "";
/** Her modelin renkleri listenin başından sonuna eşit aralıklarla dağılır */
const scatter = (rows: IndexRow[]) => {
  const groups = new Map<number, IndexRow[]>();
  for (const r of rows) groups.set(r.id, [...(groups.get(r.id) ?? []), r]);
  return [...groups].flatMap(([id, g]) => g.sort((a, b) => hash(`${id}-${colorOf(a)}`) - hash(`${id}-${colorOf(b)}`)).map((r, i) => ({ r, at: (i + hash(`m${id}`)) / g.length }))).sort((a, b) => a.at - b.at || a.r.id - b.r.id).map((x) => x.r);
};
/** Aynı model son GAP kart içinde tekrarlanmaz (4 sütunda yan yana da alt alta da gelmez); olabildiğince aynı renk de peş peşe gelmez. Model sayısı yetmezse en uzaktaki seçilir. */
const GAP = 5, AHEAD = 12;
const spread = (rows: IndexRow[]) => {
  const left = [...rows], out: IndexRow[] = [], last = new Map<number, number>();
  const waiting = new Map<number, number>();
  for (const r of left) waiting.set(r.id, (waiting.get(r.id) ?? 0) + 1);
  const far = (r: IndexRow) => (last.has(r.id) ? out.length - last.get(r.id)! : Infinity);
  while (left.length) {
    // Kalan kartların çoğu tek modele aitse o model bekletilmez, yoksa sonda yan yana kalır
    const crowded = (r: IndexRow) => waiting.get(r.id)! * 2 > left.length, prev = out.at(-1);
    let i = left.findIndex((r) => crowded(r) && far(r) > 1);
    if (i < 0) i = left.findIndex((r, n) => n < AHEAD && far(r) > GAP && colorOf(r) !== (prev && colorOf(prev)));
    if (i < 0) i = left.findIndex((r) => far(r) > GAP);
    if (i < 0) { const max = Math.max(...left.map(far)); i = left.findIndex((r) => far(r) === max); }
    const [r] = left.splice(i, 1);
    last.set(r.id, out.length); waiting.set(r.id, waiting.get(r.id)! - 1); out.push(r);
  }
  return out;
};
const arrange = (rows: IndexRow[], sort: Sort, lang: Lang) => (sort === "karisik" ? spread(scatter(rows)) : sort === "ad" || sort === "kod" ? sortRows(rows, sort, lang) : spread(sortRows(rows, sort, lang)));

export function run(products: IndexRow[], q: Query, lang: Lang) {
  const rows = byColor(products);
  const found = arrange(rows.filter((r) => matches(r, q.filters)), q.sort, lang);
  // Her grubun sayıları, o grup dışındaki seçimlere göre hesaplanır
  const facets = Object.fromEntries(GROUPS.map((g) => {
    const counts = new Map<string, number>();
    for (const r of rows) for (const v of values[g](r)) if (!counts.has(v)) counts.set(v, 0);
    for (const r of rows) if (matches(r, q.filters, g)) for (const v of values[g](r)) counts.set(v, counts.get(v)! + 1);
    return [g, [...counts].map(([value, count]) => ({ value, count }))];
  })) as Facets;
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE)), page = Math.min(q.page, pages);
  return { shown: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((r) => ({ id: r.id, color: r.colors[0]?.slug ?? "" })), total: found.length, pages, page, facets };
}

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "4XL", "5XL"];
export const sizeSort = (a: string, b: string) => {
  const x = SIZE_ORDER.indexOf(a), y = SIZE_ORDER.indexOf(b);
  return x >= 0 && y >= 0 ? x - y : x >= 0 ? -1 : y >= 0 ? 1 : codeOrder.compare(a, b);
};
