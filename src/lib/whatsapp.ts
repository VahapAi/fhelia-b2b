import { fill, pick, type Lang, type L10n } from "./i18n/config.ts";
import type { Dict } from "./i18n/dict.ts";
import { groupItems, packLabel, sizeText, totals, unitPieces } from "./pack.ts";
import type { ListItem, PackItem, SaleUnit } from "./types.ts";

export type WaConfig = { number: string; greeting: L10n; closing: L10n; base: string };
type Ctx = { lang: Lang; t: Dict; wa: WaConfig };

export const waUrl = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
export const productUrl = (base: string, lang: Lang, slug: string) => `${base}/${lang}/urun/${slug}`;
/** Bu uzunluğun üstünde bazı telefonlar bağlantıyı kesiyor; uzun listeler bağlantı olarak gider. */
export const WA_LIMIT = 3500;

type P = { slug: string; code: string; name: L10n; saleUnit: SaleUnit; pack: PackItem[] };
/** Yalnızca müşterinin gerçekten seçtiği bilgiler yazılır: renk, beden ya da adet seçilmediyse mesajda geçmez. */
export function productMessage({ lang, t, wa }: Ctx, kind: "price" | "order", p: P, picked: { color?: L10n; units?: number; sizes?: { color: L10n; list: { size: string; units: number }[] }[] } = {}) {
  const lines = [pick(wa.greeting, lang) || (kind === "price" ? t.m_price : t.m_order), "", `${t.m_product}: ${pick(p.name, lang)}`, `${t.code}: ${p.code}`];
  const sizes = picked.sizes ?? [];
  if (picked.color && !sizes.length) lines.push(`${t.color}: ${pick(picked.color, lang)}`);
  if (p.saleUnit === "seri" && p.pack.length) lines.push(`${t.pack}: ${packLabel(p.pack)}`);
  for (const s of sizes) lines.push(`${t.color}: ${pick(s.color, lang)}`, `${t.sizeQty}: ${sizeText(s.list)}`);
  if (sizes.length) lines.push(`${t.totalPieces}: ${sizes.flatMap((s) => s.list).reduce((n, x) => n + x.units, 0)}`);
  if (p.saleUnit === "seri" && picked.units) lines.push(`${t.packs}: ${picked.units}`, `${t.totalPieces}: ${picked.units * unitPieces(p.saleUnit, p.pack)}`);
  lines.push(`${t.m_link}: ${productUrl(wa.base, lang, p.slug)}`, "", pick(wa.closing, lang) || t.m_ask);
  return lines.join("\n");
}

const totalLines = (t: Dict, items: ListItem[]) => {
  const s = totals(items);
  return [`${t.totalModels}: ${s.models}`, ...(s.packs ? [`${t.totalPacks}: ${s.packs}`] : []), `${t.totalPieces}: ${s.pieces}`];
};
export function listMessage({ lang, t, wa }: Ctx, items: ListItem[], link?: string) {
  const rows = groupItems(items).map(({ first: i, items: list, pieces }, n) => [
    `${n + 1}. ${pick(i.name, lang)}`, `${t.code}: ${i.code}`, `${t.color}: ${pick(i.colorName, lang)}`, i.saleUnit === "adet" ? `${t.sizeQty}: ${sizeText(list)}` : `${t.pack}: ${packLabel(i.pack)}`,
    ...(i.saleUnit === "seri" ? [`${t.packs}: ${i.units}`] : []), `${t.pieces}: ${pieces}`, productUrl(wa.base, lang, i.slug),
  ].join("\n"));
  const head = pick(wa.greeting, lang) || t.m_list, end = pick(wa.closing, lang) || t.m_ask;
  return link ? [head, "", ...totalLines(t, items), `${t.m_full}: ${link}`, "", end].join("\n") : [head, "", rows.join("\n\n"), "", ...totalLines(t, items), "", end].join("\n");
}
export const isLong = (text: string) => encodeURIComponent(text).length > WA_LIMIT;
export { fill };
