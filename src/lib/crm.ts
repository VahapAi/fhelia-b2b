/** Müşteri ve sipariş defterinin sunucu ile panelde ortak kullanılan kuralları. */
import { pick, type L10n, type Lang } from "./i18n/config.ts";
import { packLabel, sizeText, unitPieces } from "./pack.ts";
import type { PackItem, SaleUnit } from "./types.ts";

export const CURRENCIES = ["TRY", "USD", "EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];
export const CURRENCY_NAMES: Record<Currency, string> = { TRY: "Türk lirası (₺)", USD: "Dolar ($)", EUR: "Euro (€)" };
export const STAGES = ["aday", "aktif", "pasif"] as const;
export type CustomerStage = (typeof STAGES)[number];
export const STAGE_NAMES: Record<CustomerStage, string> = { aday: "Aday", aktif: "Aktif", pasif: "Pasif" };
export const SOURCES = ["whatsapp", "telegram", "instagram", "site", "telefon", "magaza", "fuar", "tavsiye", "diger"] as const;
export type Source = (typeof SOURCES)[number];
export const SOURCE_NAMES: Record<Source, string> = { whatsapp: "WhatsApp", telegram: "Telegram", instagram: "Instagram", site: "Web sitesi", telefon: "Telefon", magaza: "Mağaza", fuar: "Fuar", tavsiye: "Tavsiye", diger: "Diğer" };
export const METHODS = ["havale", "nakit", "kart", "cek", "diger"] as const;
export type Method = (typeof METHODS)[number];
export const METHOD_NAMES: Record<Method, string> = { havale: "Havale / EFT", nakit: "Nakit", kart: "Kart", cek: "Çek / senet", diger: "Diğer" };
export const ORDER_STATUSES = ["yeni", "onaylandi", "hazirlaniyor", "kargoda", "teslim", "iptal"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const ORDER_NAMES: Record<OrderStatus, string> = { yeni: "Yeni", onaylandi: "Onaylandı", hazirlaniyor: "Hazırlanıyor", kargoda: "Kargoda", teslim: "Teslim edildi", iptal: "İptal" };
/** Bakiyeye ve ciroya yazılan durumlar: onaylanmamış ve iptal edilmiş sipariş borç sayılmaz. */
export const FIRM: OrderStatus[] = ["onaylandi", "hazirlaniyor", "kargoda", "teslim"];

/** Bir ürünün bir rengi. Ürün sonradan değişse ya da silinse de sipariş o günkü bilgisiyle kalır. */
export type OrderLine = {
  productId: number | null; code: string; name: string; image: string; color: string; colorName: string;
  saleUnit: SaleUnit; pack: PackItem[]; /** Seri satışta tek satırdır ve bedeni boştur */ sizes: { size: string; units: number }[];
  /** Bir ürünün (adedin) fiyatı, kuruş. Fiyat henüz verilmediyse boştur. */ price: number | null;
};
/** Siparişin stoktan aldığı. `taken`, stok yetmediyse `units`ten azdır; iptalde yalnızca alınan geri verilir. */
export type StockUse = { productId: number; colorId: number; units: number; taken: number };
export const linePieces = (l: Pick<OrderLine, "sizes" | "saleUnit" | "pack">) => l.sizes.reduce((n, x) => n + x.units, 0) * unitPieces(l.saleUnit, l.pack);
export const lineTotal = (l: OrderLine) => linePieces(l) * (l.price ?? 0);
export function orderTotals(o: { items: OrderLine[]; discount: number; shipping: number }) {
  const sum = o.items.reduce((n, l) => n + lineTotal(l), 0);
  return { sum, total: sum - o.discount + o.shipping, pieces: o.items.reduce((n, l) => n + linePieces(l), 0), unpriced: o.items.filter((l) => l.price === null).length };
}
export const lineText = (l: OrderLine) => (l.saleUnit === "seri" ? `${l.sizes[0]?.units ?? 0} seri (${packLabel(l.pack)})` : sizeText(l.sizes.filter((x) => x.size)));

export const orderNo = (id: number) => `#${1000 + id}`;
export const formatMoney = (v: number, c: Currency, lang: Lang = "tr") => new Intl.NumberFormat(lang === "ar" ? "ar-u-nu-latn" : lang, { style: "currency", currency: c, currencyDisplay: "narrowSymbol", minimumFractionDigits: v % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(v / 100);
/** Kutuda gösterilecek biçim: 1250,50 */
export const moneyInput = (v: number | null) => (v === null ? "" : (v / 100).toFixed(v % 100 ? 2 : 0).replace(".", ","));
/** "1.250,50", "1250.5" ve "₺1.250" yazımlarını kuruşa çevirir; sayı değilse null. */
export function parseMoney(text: string): number | null {
  let v = text.replace(/[\s₺$€]|TL|TRY|USD|EUR/gi, "");
  v = v.includes(",") ? v.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(v) ? v.replace(/\./g, "") : v;
  return /^\d{1,10}(\.\d{0,2})?$/.test(v) ? Math.round(Number(v) * 100) : null;
}
/** Telefonu ülke koduyla ve yalnızca rakamla yazar. Ülke kodu yoksa Türkiye sayılır. */
export function phoneKey(phone: string) {
  const plus = /^\s*(\+|00)/.test(phone), d = phone.replace(/\D/g, "").replace(/^00/, "");
  return plus ? d : /^0\d{10}$/.test(d) ? `9${d}` : /^5\d{9}$/.test(d) ? `90${d}` : d;
}
/** İstanbul'a göre bugün: 2026-01-31 */
export const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
export const day = (v: string) => new Date(`${v}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });

/** Müşteriye WhatsApp'tan gönderilen sipariş özeti, müşterinin dilinde. */
const MSG: Record<Lang, { hello: string; no: string; pcs: string; discount: string; shipping: string; total: string; pieces: string; tracking: string; ask: string }> = {
  tr: { hello: "Merhaba, sipariş özetiniz:", no: "Sipariş no", pcs: "adet", discount: "İndirim", shipping: "Kargo", total: "Toplam", pieces: "Toplam ürün adedi", tracking: "Kargo takip", ask: "Onaylıyor musunuz?" },
  en: { hello: "Hello, here is your order summary:", no: "Order no", pcs: "pcs", discount: "Discount", shipping: "Shipping", total: "Total", pieces: "Total pieces", tracking: "Tracking", ask: "Do you confirm the order?" },
  ru: { hello: "Здравствуйте! Ваш заказ:", no: "Номер заказа", pcs: "шт.", discount: "Скидка", shipping: "Доставка", total: "Итого", pieces: "Всего изделий", tracking: "Отслеживание", ask: "Подтверждаете заказ?" },
  ar: { hello: "مرحبًا، ملخص طلبكم:", no: "رقم الطلب", pcs: "قطعة", discount: "الخصم", shipping: "الشحن", total: "الإجمالي", pieces: "إجمالي القطع", tracking: "تتبع الشحنة", ask: "هل تؤكدون الطلب؟" },
};
export type NameMap = Record<string, L10n>;
export function orderMessage(o: { id: number; status: OrderStatus; currency: Currency; items: OrderLine[]; discount: number; shipping: number; carrier: string; tracking: string }, lang: Lang, names: NameMap = {}) {
  const m = MSG[lang], t = orderTotals(o), f = (v: number) => formatMoney(v, o.currency, lang);
  const rows = o.items.map((l, i) => {
    const name = pick(names[`p${l.productId}`], lang) || l.name, color = pick(names[`c${l.color}`], lang) || l.colorName, sizes = l.saleUnit === "seri" ? packLabel(l.pack) : sizeText(l.sizes.filter((x) => x.size));
    return [`${i + 1}. ${name}${l.code ? ` (${l.code})` : ""}`, [color, sizes].filter(Boolean).join(", "), `${linePieces(l)} ${m.pcs}${l.price === null ? "" : ` × ${f(l.price)} = ${f(lineTotal(l))}`}`].filter(Boolean).join("\n");
  });
  return [m.hello, `${m.no}: ${orderNo(o.id)}`, "", rows.join("\n\n"), "", `${m.pieces}: ${t.pieces}`, ...(o.discount ? [`${m.discount}: ${f(o.discount)}`] : []), ...(o.shipping ? [`${m.shipping}: ${f(o.shipping)}`] : []), ...(t.unpriced ? [] : [`${m.total}: ${f(t.total)}`]), ...(o.tracking ? [`${m.tracking}: ${[o.carrier, o.tracking].filter(Boolean).join(" ")}`] : []), ...(o.status === "yeni" ? ["", m.ask] : [])].join("\n");
}
