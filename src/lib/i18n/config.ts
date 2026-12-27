export const LANGS = ["tr", "en", "ru", "ar"] as const;
export type Lang = (typeof LANGS)[number];
/** Dört dilde içerik. Boş kalan dil Türkçeye düşer. */
export type L10n = Partial<Record<Lang, string>>;

export const LANG_NAMES: Record<Lang, string> = { tr: "Türkçe", en: "English", ru: "Русский", ar: "العربية" };
export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);
export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");
export const pick = (v: L10n | null | undefined, lang: Lang) => v?.[lang]?.trim() || v?.tr?.trim() || v?.en?.trim() || "";

/** Metindeki {ad} yer tutucularını doldurur. */
export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => String(values[k] ?? m));

/** Site içi yolları dile bağlar; dış bağlantılara dokunmaz. */
export const to = (lang: Lang, href: string) => (href.startsWith("/") && !href.startsWith("//") ? `/${lang}${href === "/" ? "" : href}` : href);

const MAP: Record<string, string> = { ı: "i", ş: "s", ğ: "g", ç: "c", ö: "o", ü: "u", â: "a", î: "i", û: "u", ё: "е" };
/** Arama için sadeleştirme: küçük harf, Türkçe harfler ve aksanlar düşer. */
export const fold = (v: string) => v.toLocaleLowerCase("tr").replace(/[ışğçöüâîûё]/g, (c) => MAP[c]).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
export const slugify = (v: string) => fold(v).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);
