import type { ListItem, PackItem, SaleUnit } from "./types.ts";

/** Bir satış birimindeki ürün: seri satışta serinin toplamı, adet satışta 1. */
export const unitPieces = (saleUnit: SaleUnit, pack: PackItem[]) => (saleUnit === "seri" ? Math.max(1, pack.reduce((n, p) => n + p.qty, 0)) : 1);
/** S-M-L-XL; bir bedenden birden çok varsa S-Mx2-L */
export const packLabel = (pack: PackItem[]) => pack.map((p) => (p.qty > 1 ? `${p.size}x${p.qty}` : p.size)).join("-");
export const itemKey = (productId: number, color: string, size: string) => `${productId}|${color}|${size}`;
export const totals = (items: Pick<ListItem, "productId" | "saleUnit" | "pack" | "units">[]) => ({
  models: new Set(items.map((i) => i.productId)).size,
  packs: items.reduce((n, i) => n + (i.saleUnit === "seri" ? i.units : 0), 0),
  pieces: items.reduce((n, i) => n + i.units * unitPieces(i.saleUnit, i.pack), 0),
});
