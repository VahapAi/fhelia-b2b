import type { L10n } from "../i18n/config.ts";
import type { Season } from "../types.ts";
import { L } from "./site.ts";

export const seedColors: [string, L10n, string][] = [
  ["siyah", L("Siyah", "Black", "Чёрный", "أسود"), "#24272a"], ["antrasit", L("Antrasit", "Anthracite", "Антрацит", "أنثراسيت"), "#474a4e"], ["gri", L("Gri", "Grey", "Серый", "رمادي"), "#a3a6a8"],
  ["beyaz", L("Beyaz", "White", "Белый", "أبيض"), "#f1f0ec"], ["ekru", L("Ekru", "Ecru", "Экрю", "بيج فاتح"), "#e2d9c6"], ["kum", L("Kum", "Sand", "Песочный", "رملي"), "#c0ab8b"],
  ["toprak", L("Toprak", "Earth", "Терракотовый", "ترابي"), "#8a5a3f"], ["haki", L("Haki", "Khaki", "Хаки", "كاكي"), "#6b7052"], ["adacayi", L("Adaçayı", "Sage", "Шалфей", "أخضر مريمية"), "#9aa78d"],
  ["orman", L("Orman yeşili", "Forest green", "Лесной зелёный", "أخضر غامق"), "#2c4a3e"], ["mavi", L("Mavi", "Blue", "Синий", "أزرق"), "#4a7fb0"], ["lacivert", L("Lacivert", "Navy", "Тёмно-синий", "كحلي"), "#29364f"],
  ["bordo", L("Bordo", "Burgundy", "Бордовый", "عنابي"), "#66303a"], ["hardal", L("Hardal", "Mustard", "Горчичный", "خردلي"), "#d99a3c"],
  ["kahverengi", L("Kahverengi", "Brown", "Коричневый", "بني"), "#5e4033"], ["krem", L("Krem", "Cream", "Кремовый", "كريمي"), "#eadfca"], ["bej", L("Bej", "Beige", "Бежевый", "بيج"), "#d6bd98"], ["pembe", L("Pembe", "Pink", "Розовый", "وردي"), "#eda3b8"],
  ["somon", L("Somon", "Salmon", "Лососевый", "سلموني"), "#f5a084"], ["kirmizi", L("Kırmızı", "Red", "Красный", "أحمر"), "#b5121b"], ["yesil", L("Yeşil", "Green", "Зелёный", "أخضر"), "#6f9876"], ["turkuaz", L("Turkuaz", "Turquoise", "Бирюзовый", "تركوازي"), "#8fbfb5"],
  ["petrol-mavi", L("Petrol mavisi", "Petrol blue", "Петроль", "أزرق بترولي"), "#0f4a55"], ["acik-gri", L("Açık gri", "Light grey", "Светло-серый", "رمادي فاتح"), "#cfcfce"], ["metalik", L("Metalik", "Metallic", "Металлик", "معدني"), "#b9bcc0"],
  ["cok-renkli", L("Çok renkli", "Multicolour", "Разноцветный", "متعدد الألوان"), "#9a8f88"],
];

const C = {
  tisort: L("Tişört", "T-shirts", "Футболки", "تيشيرتات"), bluz: L("Bluz", "Blouses", "Блузки", "بلوزات"), gomlek: L("Gömlek", "Shirts", "Рубашки", "قمصان"), elbise: L("Elbise", "Dresses", "Платья", "فساتين"),
  pantolon: L("Pantolon", "Trousers", "Брюки", "بناطيل"), etek: L("Etek", "Skirts", "Юбки", "تنانير"), takim: L("Takım", "Sets", "Комплекты", "أطقم"), triko: L("Triko", "Knitwear", "Трикотаж", "تريكو"),
  sweatshirt: L("Sweatshirt", "Sweatshirts", "Свитшоты", "سويت شيرت"), ceket: L("Ceket", "Jackets", "Куртки и жакеты", "سترات"), "dis-giyim": L("Dış giyim", "Outerwear", "Верхняя одежда", "ملابس خارجية"),
  body: L("Body", "Bodysuits", "Боди", "بودي"), tayt: L("Tayt", "Leggings", "Леггинсы", "ليقنز"), hirka: L("Hırka", "Cardigans", "Кофты", "سترات كارديغان"), bustiyer: L("Büstiyer", "Crop tops", "Топы", "توبات قصيرة"),
  polo: L("Polo yaka", "Polo shirts", "Поло", "بولو"), esofman: L("Eşofman", "Tracksuits", "Спортивные костюмы", "بدلات رياضية"),
};
type Sub = keyof typeof C;
export const seedCategories: { slug: string; name: L10n; intro: L10n; image: string; children: [string, L10n][] }[] = [
  { slug: "kadin", name: L("Kadın", "Women", "Женщинам", "نساء"), intro: L("Butiğiniz için kadın giyim modelleri.", "Womenswear for your store.", "Женская одежда для вашего магазина.", "ملابس نسائية لمتجرك."), image: "/urun/uykuznkl/bordo-1.webp",
    children: (["tisort", "sweatshirt", "body", "pantolon", "takim", "hirka", "triko", "tayt", "bustiyer", "bluz", "gomlek", "elbise", "etek", "ceket", "dis-giyim"] as Sub[]).map((k) => [k, C[k]]) },
  { slug: "erkek", name: L("Erkek", "Men", "Мужчинам", "رجال"), intro: L("Mağazanız için erkek giyim modelleri.", "Menswear for your store.", "Мужская одежда для вашего магазина.", "ملابس رجالية لمتجرك."), image: "/gecici/kampanya/erkek.webp",
    children: (["tisort", "polo", "gomlek", "pantolon", "esofman", "sweatshirt", "triko", "takim", "ceket", "dis-giyim"] as Sub[]).map((k) => [k, C[k]]) },
];

export const seedCollections: { slug: string; name: L10n; intro: L10n; image: string; seasons?: Season[]; cats?: string[]; fresh?: true }[] = [
  { slug: "ilkbahar-yaz", name: L("İlkbahar / Yaz", "Spring / Summer", "Весна / Лето", "ربيع / صيف"), intro: L("Kısa kollu tişörtler ve çoklu paketler.", "Short-sleeve T-shirts and multipacks.", "Футболки с коротким рукавом и наборы.", "تيشيرتات بأكمام قصيرة وعبوات متعددة."), image: "/urun/vyktsrt/bordo-1.webp", seasons: ["ilkbahar-yaz"] },
  { slug: "sonbahar-kis", name: L("Sonbahar / Kış", "Autumn / Winter", "Осень / Зима", "خريف / شتاء"), intro: L("Sweatshirt, hırka ve triko.", "Sweatshirts, cardigans and knitwear.", "Свитшоты, кофты и трикотаж.", "سويت شيرت وسترات وتريكو."), image: "/urun/05/lacivert-5.webp", seasons: ["sonbahar-kis"] },
  { slug: "gunluk-giyim", name: L("Günlük Giyim", "Everyday Wear", "Повседневная одежда", "ملابس يومية"), intro: L("Her gün giyilen, raflarda kalmayan temel parçalar.", "Everyday basics for steady sales.", "Базовые вещи на каждый день.", "قطع أساسية لكل يوم."), image: "/gecici/kampanya/gunluk.webp", cats: ["tisort", "body", "pantolon", "takim", "tayt"] },
  { slug: "yeni-sezon", name: L("Yeni Sezon", "New Season", "Новый сезон", "الموسم الجديد"), intro: L("Kataloğa son eklenen modeller.", "The latest additions to the catalogue.", "Последние поступления каталога.", "أحدث الإضافات إلى الكتالوج."), image: "/gecici/kampanya/yeni-sezon.webp", fresh: true },
];
