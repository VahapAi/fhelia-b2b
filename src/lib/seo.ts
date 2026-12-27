import "server-only";
import type { Metadata } from "next";
import { getSettings } from "./catalog";
import { pick, type Lang, type L10n } from "./i18n/config";
import { origin } from "./origin";

const LOCALE: Record<Lang, string> = { tr: "tr_TR", en: "en_US", ru: "ru_RU", ar: "ar_AR" };
/** Sayfanın başlık, açıklama, canonical, hreflang ve paylaşım bilgileri. path dil öneki içermez: "/urunler" */
export async function meta({ lang, path, title, description, image, noindex }: { lang: Lang; path: string; title?: string; description?: string; image?: string; noindex?: boolean }): Promise<Metadata> {
  const s = await getSettings(), base = origin(), url = (l: Lang) => `${base}/${l}${path === "/" ? "" : path}`, abs = (src: string) => (src.startsWith("http") ? src : base + src);
  const full = title ? `${title} | ${s.name}` : pick(s.seo.title, lang), text = (description || pick(s.seo.description, lang)).slice(0, 300), pic = image || s.seo.image;
  return {
    metadataBase: new URL(base), title: full, description: text,
    alternates: { canonical: url(lang), languages: { ...Object.fromEntries(s.langs.map((l) => [l, url(l)])), "x-default": url("tr") } },
    openGraph: { type: "website", siteName: s.name, locale: LOCALE[lang], url: url(lang), title: full, description: text, images: pic ? [abs(pic)] : [] },
    twitter: { card: "summary_large_image" },
    robots: s.siteOpen && !noindex ? undefined : { index: false, follow: true },
    ...(s.seo.verification && { verification: { google: s.seo.verification } }),
  };
}
export const seoText = (custom: L10n, fallback: L10n | string, lang: Lang) => pick(custom, lang) || (typeof fallback === "string" ? fallback : pick(fallback, lang)).replace(/\s+/g, " ").slice(0, 160);
