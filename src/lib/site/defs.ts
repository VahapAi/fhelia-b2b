/** Canlı editörde düzenlenen bölümler. Yeni bölüm: buraya tanımı, src/components/shop/sections.tsx içine görünümü eklenir. */
export type Field =
  | { key: string; label: string; type: "metin" | "uzun"; help?: string } // dört dilli
  | { key: string; label: string; type: "gorsel" | "baglanti"; help?: string }
  | { key: string; label: string; type: "secim"; options: [string, string][]; help?: string }
  | { key: string; label: string; type: "sayi"; min: number; max: number; help?: string }
  | { key: string; label: string; type: "liste"; itemLabel: string; max: number; fields: Field[]; help?: string };
export type SectionDef = { label: string; fields: Field[]; once?: boolean };

const CTA: Field = { key: "ctas", label: "Düğmeler", type: "liste", itemLabel: "Düğme", max: 3, fields: [{ key: "label", label: "Yazı", type: "metin" }, { key: "href", label: "Bağlantı", type: "baglanti" }] };
const TILES = (max: number, help?: string): Field => ({
  key: "tiles", label: "Kutular", type: "liste", itemLabel: "Kutu", max,
  fields: [{ key: "image", label: "Görsel", type: "gorsel", help }, { key: "title", label: "Başlık", type: "metin" }, { key: "text", label: "Kısa açıklama", type: "metin" }, { key: "href", label: "Bağlantı", type: "baglanti" }],
});

export const SECTIONS = {
  hero: { label: "Ana banner", fields: [{
    key: "slides", label: "Slaytlar", type: "liste", itemLabel: "Slayt", max: 6, fields: [
      { key: "image", label: "Masaüstü görseli", type: "gorsel", help: "Yatay, en az 2000 px genişlik" }, { key: "mobileImage", label: "Mobil görseli", type: "gorsel", help: "Dikey, 3:4" },
      { key: "tone", label: "Yazı rengi", type: "secim", options: [["koyu", "Koyu yazı"], ["acik", "Açık yazı"]] },
      { key: "title", label: "Başlık", type: "metin" }, { key: "text", label: "Açıklama", type: "uzun" }, CTA,
    ] }] },
  categories: { label: "Ana kategoriler", fields: [{ key: "title", label: "Başlık", type: "metin" }, TILES(4)] },
  products: { label: "Ürün vitrini", fields: [
    { key: "title", label: "Başlık", type: "metin" }, { key: "source", label: "Hangi ürünler", type: "secim", options: [["cok-satanlar", "Çok satanlar"], ["yeni", "Yeni gelenler"]] },
    { key: "layout", label: "Dizilim", type: "secim", options: [["kaydir", "Yana kaydırılır"], ["izgara", "Izgara"]] }, { key: "count", label: "Ürün sayısı", type: "sayi", min: 4, max: 16 },
  ] },
  collections: { label: "Koleksiyon bannerları", fields: [{ key: "title", label: "Başlık", type: "metin" }, TILES(6, "Boş bırakırsanız koleksiyonun kendi görseli kullanılır. Onu Koleksiyonlar sayfasından değiştirin.")] },
  telegram: { label: "Telegram alanı", once: true, fields: [{ key: "title", label: "Başlık", type: "metin" }, { key: "text", label: "Açıklama", type: "uzun" }, { key: "cta", label: "Düğme yazısı", type: "metin" }] },
  why: { label: "Neden biz", fields: [{ key: "title", label: "Başlık", type: "metin" }, { key: "items", label: "Maddeler", type: "liste", itemLabel: "Madde", max: 8, fields: [{ key: "title", label: "Başlık", type: "metin" }, { key: "text", label: "Açıklama", type: "uzun" }] }] },
  banner: { label: "Görselli duyuru", fields: [{ key: "image", label: "Görsel", type: "gorsel" }, { key: "title", label: "Başlık", type: "metin" }, { key: "text", label: "Açıklama", type: "uzun" }, CTA] },
} satisfies Record<string, SectionDef>;
export type SectionType = keyof typeof SECTIONS;

export const ANNOUNCEMENT: Field[] = [{ key: "items", label: "Duyurular", type: "liste", itemLabel: "Duyuru", max: 5, fields: [{ key: "text", label: "Yazı", type: "metin" }, { key: "href", label: "Bağlantı (isteğe bağlı)", type: "baglanti" }] }];
export const NAV: Field[] = [{ key: "items", label: "Menü", type: "liste", itemLabel: "Menü öğesi", max: 12, help: "Kadın ve erkek kategorilerine bağlanan öğeler alt kategorileriyle açılır.", fields: [{ key: "label", label: "Yazı", type: "metin" }, { key: "href", label: "Bağlantı", type: "baglanti" }] }];
export const FOOTER: Field[] = [
  { key: "about", label: "Kısa tanıtım", type: "uzun" },
  { key: "groups", label: "Bağlantı grupları", type: "liste", itemLabel: "Grup", max: 5, fields: [{ key: "title", label: "Başlık", type: "metin" }, { key: "links", label: "Bağlantılar", type: "liste", itemLabel: "Bağlantı", max: 12, fields: [{ key: "label", label: "Yazı", type: "metin" }, { key: "href", label: "Bağlantı", type: "baglanti" }] }] },
  { key: "agency", label: "Ajans imzası", type: "metin" }, { key: "agencyHref", label: "Ajans bağlantısı", type: "baglanti" },
];
