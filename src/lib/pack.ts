import type { ListItem, PackItem, SaleUnit } from "./types.ts";

/** Bir satış birimindeki ürün: seri satışta serinin toplamı, adet satışta 1. */
export const unitPieces = (saleUnit: SaleUnit, pack: PackItem[]) => (saleUnit === "seri" ? Math.max(1, pack.reduce((n, p) => n + p.qty, 0)) : 1);
/** S-M-L-XL; bir bedenden birden çok varsa S-Mx2-L */
export const packLabel = (pack: PackItem[]) => pack.map((p) => (p.qty > 1 ? `${p.size}x${p.qty}` : p.size)).join(pack.some((p) => p.size.includes("-")) ? " / " : "-");
export const itemKey = (productId: number, color: string, size: string) => `${productId}|${color}|${size}`;
export const totals = (items: Pick<ListItem, "productId" | "saleUnit" | "pack" | "units">[]) => ({
  models: new Set(items.map((i) => i.productId)).size,
  packs: items.reduce((n, i) => n + (i.saleUnit === "seri" ? i.units : 0), 0),
  pieces: items.reduce((n, i) => n + i.units * unitPieces(i.saleUnit, i.pack), 0),
});
/** Adet satışta her beden ayrı satırdır ve 1'den başlar; en az sipariş modelin toplamına bakar. */
export const lineMin = (i: Pick<ListItem, "saleUnit" | "minOrder">) => (i.saleUnit === "seri" ? i.minOrder : 1);
/** Aynı ürünün aynı rengindeki bedenleri tek satırda toplar. Bedenler ürünün beden sırasıyla dizilir. */
export function groupItems<T extends ListItem>(items: T[]) {
  const order = (i: T) => i.pack.findIndex((x) => x.size === i.size);
  return [...Map.groupBy(items, (i) => itemKey(i.productId, i.color, ""))].map(([key, list]) => ({ key, first: list[0], items: list.toSorted((a, b) => order(a) - order(b)), pieces: totals(list).pieces }));
}
/** S: 5, M: 12 */
export const sizeText = (list: { size: string; units: number }[]) => list.map((x) => `${x.size}: ${x.units}`).join(", ");
