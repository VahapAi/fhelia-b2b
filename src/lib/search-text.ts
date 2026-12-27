import { fold, LANGS, type L10n } from "./i18n/config.ts";

/** Ürünün aranabilir metni: dört dilde ad, kategori ve renk adları, model kodu ve anahtar kelimeler. */
export const searchText = (p: { code: string; name: L10n; keywords: string; categories: L10n[]; colors: L10n[] }) =>
  [...new Set(fold([p.code, p.code.replace(/[^a-z0-9]/gi, ""), p.keywords, ...LANGS.flatMap((l) => [p.name[l], ...p.categories.map((c) => c[l]), ...p.colors.map((c) => c[l])])].filter(Boolean).join(" ")).split(" "))].join(" ");
