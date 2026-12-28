import { z } from "zod";
import { LANGS, type L10n } from "../i18n/config.ts";
import { ANNOUNCEMENT, FOOTER, NAV, SECTIONS, type Field, type SectionType } from "./defs.ts";

type Cta = { label: L10n; href: string };
export type Tile = { image: string; title: L10n; text: L10n; href: string };
export type Slide = { image: string; mobileImage: string; tone: string; title: L10n; text: L10n; ctas: Cta[] };
export type SectionData = {
  hero: { slides: Slide[] }; categories: { title: L10n; tiles: Tile[] }; collections: { title: L10n; tiles: Tile[] };
  products: { title: L10n; source: string; layout: string; count: number }; telegram: { title: L10n; text: L10n; cta: L10n };
  why: { title: L10n; items: { title: L10n; text: L10n }[] }; banner: { image: string; title: L10n; text: L10n; ctas: Cta[] };
};
export type Section = { [K in SectionType]: { id: string; type: K; on: boolean; data: SectionData[K] } }[SectionType];
export type SiteDoc = {
  announcement: { on: boolean; items: { text: L10n; href: string }[] };
  nav: { items: { label: L10n; href: string }[] };
  sections: Section[];
  footer: { about: L10n; groups: { title: L10n; links: { label: L10n; href: string }[] }[]; agency: L10n; agencyHref: string };
};

export const zL10n = (max: number) => z.object(Object.fromEntries(LANGS.map((l) => [l, z.string().max(max).optional()])) as Record<(typeof LANGS)[number], z.ZodOptional<z.ZodString>>).strip();
/** Site içi yol, https, tel ya da mailto. javascript: gibi adresler geçmez. */
export const zHref = z.string().trim().max(500).refine((v) => v === "" || /^\/(?![\/\\])/.test(v) || /^(https:\/\/|tel:|mailto:)/i.test(v), "Bağlantı / ya da https:// ile başlamalı");
/** Yalnızca bu sitenin görselleri ya da kendi Blob deposu */
export const zImage = z.string().trim().max(500).refine((v) => v === "" || /^\/(?!\/)[\w\-./]+$/.test(v) || /^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/[^\s"'<>]+$/.test(v), "Görsel medya kütüphanesinden seçilmeli");

function zField(f: Field): z.ZodType {
  switch (f.type) {
    case "metin": return zL10n(300).default({});
    case "uzun": return zL10n(2000).default({});
    case "gorsel": return zImage.default("");
    case "baglanti": return zHref.default("");
    case "secim": return z.enum(f.options.map((o) => o[0]) as [string, ...string[]]).catch(f.options[0][0]);
    case "sayi": return z.coerce.number().int().min(f.min).max(f.max).catch(f.min);
    case "liste": return z.array(zFields(f.fields)).max(f.max).default([]);
  }
}
export const zFields = (fields: Field[]) => z.object(Object.fromEntries(fields.map((f) => [f.key, zField(f)])));

const zSection = z.discriminatedUnion("type", (Object.keys(SECTIONS) as SectionType[]).map((type) =>
  z.object({ id: z.string().min(1).max(40), type: z.literal(type), on: z.boolean(), data: zFields(SECTIONS[type].fields) })) as never);
export const zSite = z.object({
  announcement: zFields(ANNOUNCEMENT).extend({ on: z.boolean() }), nav: zFields(NAV), sections: z.array(zSection).max(30), footer: zFields(FOOTER),
}) as unknown as z.ZodType<SiteDoc>;

/** Alan tanımına göre boş değer */
export const blank = (fields: Field[]): Record<string, unknown> => Object.fromEntries(fields.map((f) => [f.key,
  f.type === "liste" ? [] : f.type === "secim" ? f.options[0][0] : f.type === "sayi" ? f.min : f.type === "metin" || f.type === "uzun" ? {} : ""]));
