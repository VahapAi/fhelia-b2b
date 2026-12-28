import type { L10n, Lang } from "./i18n/config.ts";

export const SEASONS = ["ilkbahar-yaz", "sonbahar-kis", "dort-mevsim"] as const;
export type Season = (typeof SEASONS)[number];
export const STOCKS = ["stokta", "sinirli", "sor", "uretim", "tukendi"] as const;
export type Stock = (typeof STOCKS)[number];
export const STATUSES = ["taslak", "yayinda", "arsiv"] as const;
export type Status = (typeof STATUSES)[number];
export type SaleUnit = "seri" | "adet";
export type PackItem = { size: string; qty: number };
export type Faq = { q: L10n; a: L10n };
export const ROLES = ["yonetici", "editor", "izleyici"] as const;
export type Role = (typeof ROLES)[number];
const LEVEL: Record<Role, number> = { izleyici: 0, editor: 1, yonetici: 2 };
export const atLeast = (have: Role, need: Role) => LEVEL[have] >= LEVEL[need];

export type Settings = {
  name: string; logo: string; siteOpen: boolean; placeholder: boolean;
  phone: string; whatsapp: string; telegram: string; email: string; address: L10n; hours: L10n; mapUrl: string;
  social: { instagram: string; facebook: string; tiktok: string; youtube: string; linkedin: string };
  company: { title: string; taxOffice: string; taxNo: string; mersis: string };
  langs: Lang[]; newDays: number; lowStock: number; stockTracking: boolean;
  messages: { greeting: L10n; closing: L10n };
  seo: { title: L10n; description: L10n; image: string; verification: string };
  ga4: string; gtm: string;
};

export type CardColor = { slug: string; name: L10n; hex: string; image: string; /** Aynı rengin sonraki görselleri */ more: string[]; stock: Stock; soldOutSizes: string[] };
export type Card = {
  id: number; slug: string; code: string; name: L10n; category: L10n; categoryPath: string;
  colors: CardColor[]; pack: PackItem[]; saleUnit: SaleUnit; minOrder: number; stock: Stock; isNew: boolean; images: string[];
};
export type ProductImage = { url: string; color: string | null };
export type Product = Card & {
  description: L10n; fabric: L10n; care: L10n; season: Season; gallery: ProductImage[];
  seoTitle: L10n; seoDescription: L10n; categoryId: number; crumbs: { name: L10n; path: string }[];
};
export type Category = { id: number; parentId: number | null; slug: string; path: string; name: L10n; intro: L10n; image: string; seoTitle: L10n; seoDescription: L10n; count: number; children: Category[] };
export type Collection = { id: number; slug: string; name: L10n; intro: L10n; image: string; seoTitle: L10n; seoDescription: L10n };

/** Sipariş listesi satırı. Tarayıcıda durur; ad ve görsel gösterim içindir, liste açılınca sunucudan tazelenir. */
export type ListItem = {
  key: string; productId: number; slug: string; code: string; name: L10n; image: string;
  color: string; colorName: L10n; size: string; saleUnit: SaleUnit; pack: PackItem[]; minOrder: number; units: number;
};

/* ── Arama ── */
export type SearchItem = { id: number; slug: string; code: string; name: string; image: string; /** Aranan renk */ color: string };
export type SearchLink = { name: string; href: string; image: string };
export type SearchStart = { popular: string[]; categories: SearchLink[]; fresh: SearchItem[] };
export type SearchResult = { total: number; items: SearchItem[]; categories: SearchLink[]; collections: SearchLink[]; words: string[]; /** Yazılanın tamamlanmış hâli */ complete: string; /** Yazım hatası düzeltildiyse aranan sözcük */ fixed: string };
