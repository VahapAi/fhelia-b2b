import { z } from "zod";
import { CURRENCIES, METHODS, ORDER_STATUSES, phoneKey, SOURCES, STAGES } from "../crm.ts";
import { LANGS } from "../i18n/config.ts";
import { zHref, zImage, zL10n } from "../site/doc.ts";
import { ROLES, SEASONS, STATUSES } from "../types.ts";

export const id = z.number().int().positive();
export const ids = z.array(id).min(1, "Önce seçim yapın.").max(2000);
const name = (what: string) => zL10n(200).refine((v) => !!v.tr?.trim(), `${what} Türkçe yazılmalı.`);
const slug = z.string().trim().max(90).regex(/^[a-z0-9]*(-[a-z0-9]+)*$/, "Adres yalnızca küçük harf, rakam ve tire içerebilir.");
const seo = { seoTitle: zL10n(120), seoDescription: zL10n(320) };

export const zProduct = z.object({
  id: id.optional(), code: z.string().trim().min(1, "Model kodu gerekli.").max(40).regex(/^[\p{L}\p{N}][\p{L}\p{N} ._/-]*$/u, "Model kodunda yalnızca harf, rakam, boşluk ve . _ / - olabilir."), slug, categoryId: z.number().int().positive("Kategori seçin."),
  status: z.enum(STATUSES), season: z.enum(SEASONS), name: name("Ürün adı"), description: zL10n(5000), fabric: zL10n(500), care: zL10n(2000), ...seo, keywords: z.string().trim().max(500),
  saleUnit: z.enum(["seri", "adet"]), pack: z.array(z.object({ size: z.string().trim().min(1, "Beden adı boş olamaz.").max(20), qty: z.number().int().min(1).max(999) })).min(1, "En az bir beden ekleyin.").max(30).refine((p) => new Set(p.map((x) => x.size.toLocaleLowerCase("tr"))).size === p.length, "Aynı beden iki kez yazılmış."),
  minOrder: z.number().int().min(1, "En az sipariş 1 olmalı.").max(9999), madeToOrder: z.boolean(), newMode: z.enum(["oto", "evet", "hayir"]), bestSeller: z.boolean(),
  colors: z.array(z.object({ colorId: id, stock: z.number().int().min(0, "Stok 0'dan küçük olamaz.").max(1_000_000), /** Sayfa açıldığındaki stok: değiştirilmediyse o sırada düşen sipariş ezilmez */ was: z.number().int().optional(), soldOutSizes: z.array(z.string().max(20)).max(30) })).max(40).refine((c) => new Set(c.map((x) => x.colorId)).size === c.length, "Aynı renk iki kez eklenmiş."),
  images: z.array(z.object({ url: zImage.refine((v) => !!v, "Görsel adresi boş."), colorId: id.nullable() })).max(60), collectionIds: z.array(id).max(100),
}).refine((p) => p.status !== "yayinda" || (p.colors.length > 0 && p.images.length > 0), "Yayınlamak için en az bir renk ve bir görsel ekleyin. Şimdilik taslak olarak kaydedebilirsiniz.");
export type ProductInput = z.input<typeof zProduct>;

export const zBulk = z.discriminatedUnion("op", [
  z.object({ op: z.literal("durum"), ids, value: z.enum(STATUSES) }), z.object({ op: z.literal("kategori"), ids, value: id }), z.object({ op: z.literal("sezon"), ids, value: z.enum(SEASONS) }),
  z.object({ op: z.literal("stok"), ids, value: z.number().int().min(0).max(1_000_000) }), z.object({ op: z.literal("cok-satan"), ids, value: z.boolean() }), z.object({ op: z.literal("yeni"), ids, value: z.enum(["oto", "evet", "hayir"]) }),
  z.object({ op: z.literal("koleksiyon"), ids, value: id }), z.object({ op: z.literal("sil"), ids }),
]);
export type BulkInput = z.input<typeof zBulk>;

export const zCategory = z.object({ id: id.optional(), parentId: id.nullable(), slug, name: name("Kategori adı"), intro: zL10n(1000), image: zImage, visible: z.boolean(), ...seo });
export const zCollection = z.object({ id: id.optional(), slug, name: name("Koleksiyon adı"), intro: zL10n(1000), image: zImage, visible: z.boolean(), ...seo, productIds: z.array(id).max(2000) });
export const zColor = z.object({ id: id.optional(), name: name("Renk adı"), hex: z.string().regex(/^#[0-9a-f]{6}$/i, "Renk kodu #RRGGBB biçiminde olmalı.") });
export const zPage = z.object({ id: id.optional(), slug: slug.min(2, "Sayfa adresi gerekli."), kind: z.enum(["kurumsal", "yasal"]), title: name("Sayfa başlığı"), body: zL10n(60000), faqs: z.array(z.object({ q: zL10n(300), a: zL10n(3000) })).max(60), visible: z.boolean(), needsReview: z.boolean(), ...seo });
export type CategoryInput = z.input<typeof zCategory>;
export type CollectionInput = z.input<typeof zCollection>;
export type ColorInput = z.input<typeof zColor>;
export type PageInput = z.input<typeof zPage>;

const url = (what: string, max = 300) => z.string().trim().max(max).refine((v) => v === "" || (/^https:\/\//i.test(v) && URL.canParse(v)), `${what} https:// ile başlamalı.`);
export const zSettings = z.object({
  name: z.string().trim().min(1, "Marka adı gerekli.").max(60), logo: zImage, siteOpen: z.boolean(), placeholder: z.boolean(),
  phone: z.string().trim().max(40), whatsapp: z.string().trim().max(30).refine((v) => v === "" || /^[1-9]\d{9,14}$/.test(v.replace(/\D/g, "")), "WhatsApp numarasını ülke koduyla yazın: 90 5XX XXX XX XX"),
  telegram: url("Telegram bağlantısı"), email: z.union([z.literal(""), z.email("E-posta adresi hatalı.")]), address: zL10n(500), hours: zL10n(300), mapUrl: url("Harita bağlantısı", 1000),
  social: z.object({ instagram: url("Instagram bağlantısı"), facebook: url("Facebook bağlantısı"), tiktok: url("TikTok bağlantısı"), youtube: url("YouTube bağlantısı"), linkedin: url("LinkedIn bağlantısı") }),
  company: z.object({ title: z.string().trim().max(200), taxOffice: z.string().trim().max(100), taxNo: z.string().trim().max(20), mersis: z.string().trim().max(30) }),
  langs: z.array(z.enum(LANGS)).refine((l) => l.includes("tr"), "Türkçe kapatılamaz.").transform((l) => LANGS.filter((x) => l.includes(x))), newDays: z.number().int().min(1).max(365), lowStock: z.number().int().min(0).max(10000), stockTracking: z.boolean(),
  messages: z.object({ greeting: zL10n(500), closing: zL10n(500) }), seo: z.object({ title: zL10n(120), description: zL10n(320), image: zImage, verification: z.string().trim().max(200).regex(/^[\w-]*$/, "Google doğrulama kodunun yalnızca içeriğini yazın.") }),
  ga4: z.string().trim().toUpperCase().regex(/^(G-[A-Z0-9]{4,20})?$/, "GA4 ölçüm kimliği G- ile başlar."), gtm: z.string().trim().toUpperCase().regex(/^(GTM-[A-Z0-9]{4,12})?$/, "Tag Manager kimliği GTM- ile başlar."),
});
export const password = z.string().min(10, "Parola en az 10 karakter olmalı.").max(200).refine((v) => !/^\d+$/.test(v) && new Set(v).size >= 5, "Bu parola kolay tahmin edilir. Harf de içeren, daha karışık bir parola yazın.");
export const email = z.string().trim().toLowerCase().max(200).pipe(z.email("E-posta adresi hatalı."));
export const zUser = z.object({ id: id.optional(), email, name: z.string().trim().min(2, "Ad gerekli.").max(80), role: z.enum(ROLES), active: z.boolean(), password: z.union([z.literal(""), password]) });
export type UserInput = z.input<typeof zUser>;
export { zHref };

/* ── Müşteri ve sipariş defteri ── */
const line = (max: number) => z.string().trim().max(max, `En fazla ${max} karakter yazılabilir.`);
const isoDay = z.string().regex(/^20\d\d-\d\d-\d\d$/, "Tarih seçin.").refine((v) => !Number.isNaN(Date.parse(v)), "Tarih hatalı.");
const amount = z.number().int().min(0, "Tutar eksi olamaz.").max(1e12, "Tutar çok büyük.");
const phone = line(40).refine((v) => v === "" || /^\d{8,15}$/.test(phoneKey(v)), "Telefon numarası eksik ya da hatalı.");
export const zCustomer = z.object({
  id: id.optional(), name: line(160).min(2, "Firma ya da müşteri adı gerekli."), contact: line(120), phone, email: z.union([z.literal(""), z.email("E-posta adresi hatalı.")]), lang: z.enum(LANGS), country: line(80), city: line(80), address: line(600),
  taxOffice: line(100), taxNo: line(30), stage: z.enum(STAGES), source: z.enum(SOURCES), currency: z.enum(CURRENCIES),
});
export const zFollow = z.object({ id, followOn: isoDay.nullable(), followNote: line(300), done: z.boolean().optional() });
export const zNote = z.object({ customerId: id, text: line(4000).min(1, "Not boş olamaz.") });
export const zOrderLine = z.object({
  productId: id.nullable(), code: line(60), name: line(200).min(1, "Ürün adı gerekli."), image: z.string().max(600), color: line(60), colorName: line(80), saleUnit: z.enum(["seri", "adet"]), pack: z.array(z.object({ size: line(20), qty: z.number().int().min(1).max(99) })).max(40),
  sizes: z.array(z.object({ size: line(20), units: z.number().int().min(1).max(99999) })).min(1, "Adedi yazılmamış ürün var.").max(40), price: amount.nullable(),
});
export const zSale = z.object({
  id: id.optional(), customerId: id.nullable(), newCustomer: z.object({ name: line(160).min(2, "Yeni müşterinin adını yazın."), contact: line(120), phone }).nullable(), status: z.enum(ORDER_STATUSES), orderedOn: isoDay, currency: z.enum(CURRENCIES),
  items: z.array(zOrderLine).min(1, "Siparişe en az bir ürün ekleyin.").max(500), discount: amount, shipping: amount, carrier: line(80), tracking: line(120), note: line(4000), request: z.string().max(60).nullable(), /** Stok yetmese de kaydet */ force: z.boolean().optional(),
});
export const zPayment = z.object({ customerId: id, orderId: id.nullable(), amount: amount.min(1, "Ödeme tutarını yazın."), currency: z.enum(CURRENCIES), method: z.enum(METHODS), paidOn: isoDay, note: line(300) });
export type CustomerInput = z.input<typeof zCustomer>;
export type SaleInput = z.input<typeof zSale>;
export type PaymentInput = z.input<typeof zPayment>;
