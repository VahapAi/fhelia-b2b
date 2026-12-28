import type { L10n } from "../i18n/config.ts";
import type { SiteDoc } from "../site/doc.ts";
import type { Settings } from "../types.ts";

export const L = (tr: string, en: string, ru: string, ar: string): L10n => ({ tr, en, ru, ar });
const K = (n: string) => `/gecici/kampanya/${n}.webp`;

export const seedSettings: Settings = {
  name: "Fhelia", logo: "", siteOpen: false, placeholder: true,
  phone: "", whatsapp: "905545742838", telegram: "", email: "info@fhelia.com", mapUrl: "https://www.google.com/maps/search/?api=1&query=40.175532,29.089815",
  address: L("Zümrütevler Mah. 7. Kartal Sk.\nNo: 10 İç Kapı No: 2\nYıldırım / Bursa", "Zümrütevler Mah. 7. Kartal Sk.\nNo: 10, Door 2\nYıldırım / Bursa, Türkiye", "Zümrütevler Mah. 7. Kartal Sk.\nNo: 10, пом. 2\nYıldırım / Bursa, Турция", "Zümrütevler Mah. 7. Kartal Sk.\nNo: 10, Door 2\nYıldırım / Bursa, Türkiye"),
  hours: L("Hafta içi 09:00 – 18:00\nHafta sonu gönderilen mesajlara ilk iş günü dönüş yapılır.", "Weekdays 09:00 – 18:00 (Türkiye time)\nMessages sent at the weekend are answered on the next working day.", "По будням 09:00 – 18:00 (время Турции)\nНа сообщения, отправленные в выходные, отвечаем в первый рабочий день.", "أيام العمل 09:00 – 18:00 (بتوقيت تركيا)\nنرد على رسائل عطلة نهاية الأسبوع في أول يوم عمل."),
  social: { instagram: "https://www.instagram.com/fhelia.giyim/", facebook: "", tiktok: "", youtube: "", linkedin: "" },
  company: { title: "", taxOffice: "", taxNo: "", mersis: "" },
  langs: ["tr", "en", "ru", "ar"], newDays: 120, lowStock: 5, stockTracking: false,
  messages: { greeting: {}, closing: {} },
  seo: {
    title: L("Fhelia | Kadın ve Erkek Toptan Giyim", "Fhelia | Women's and Men's Wholesale Clothing", "Fhelia | Женская и мужская одежда оптом", "فيليا | ملابس نسائية ورجالية بالجملة"),
    description: L("Üreticiden doğrudan kadın ve erkek toptan giyim. Kataloğu inceleyin, sipariş listenizi WhatsApp'tan gönderin.", "Women's and men's wholesale clothing direct from the manufacturer. Browse the catalogue and send your order list on WhatsApp.", "Женская и мужская одежда оптом напрямую от производителя. Изучите каталог и отправьте список заказа в WhatsApp.", "ملابس نسائية ورجالية بالجملة مباشرة من المصنّع. تصفّح الكتالوج وأرسل قائمة طلبك عبر واتساب."),
    image: K("kapak"), verification: "",
  },
  ga4: "", gtm: "",
};

const all = L("Tüm Ürünler", "All Products", "Все товары", "كل المنتجات"), women = L("Kadın", "Women", "Женщинам", "نساء"), men = L("Erkek", "Men", "Мужчинам", "رجال");
const fresh = L("Yeni Gelenler", "New Arrivals", "Новинки", "وصل حديثًا"), best = L("Çok Satanlar", "Best Sellers", "Хиты продаж", "الأكثر مبيعًا"), cols = L("Koleksiyonlar", "Collections", "Коллекции", "المجموعات");
const how = L("Nasıl Sipariş Verilir?", "How to Order", "Как заказать", "كيفية الطلب"), about = L("Hakkımızda", "About Us", "О нас", "من نحن"), contact = L("İletişim", "Contact", "Контакты", "اتصل بنا");
const ss = L("İlkbahar / Yaz", "Spring / Summer", "Весна / Лето", "ربيع / صيف"), fw = L("Sonbahar / Kış", "Autumn / Winter", "Осень / Зима", "خريف / شتاء"), daily = L("Günlük Giyim", "Everyday Wear", "Повседневная одежда", "ملابس يومية"), season = L("Yeni Sezon", "New Season", "Новый сезон", "الموسم الجديد");

export const seedSite: SiteDoc = {
  announcement: { on: true, items: [
    { text: L("Üreticiden doğrudan toptan giyim", "Wholesale clothing direct from the manufacturer", "Одежда оптом напрямую от производителя", "ملابس بالجملة مباشرة من المصنّع"), href: "" },
    { text: L("Toptan siparişleriniz için WhatsApp üzerinden iletişime geçin", "Contact us on WhatsApp for wholesale orders", "По оптовым заказам пишите нам в WhatsApp", "تواصل معنا عبر واتساب لطلبات الجملة"), href: "/nasil-siparis-verilir" },
  ] },
  nav: { items: [
    { label: all, href: "/urunler" }, { label: women, href: "/kategori/kadin" }, { label: men, href: "/kategori/erkek" }, { label: fresh, href: "/yeni-gelenler" }, { label: best, href: "/cok-satanlar" },
    { label: cols, href: "/koleksiyonlar" }, { label: how, href: "/nasil-siparis-verilir" }, { label: about, href: "/hakkimizda" }, { label: contact, href: "/iletisim" },
  ] },
  sections: [
    { id: "kapak", type: "hero", on: true, data: { slides: [{
      image: K("kapak"), mobileImage: K("kapak-dikey"), tone: "koyu",
      title: L("Üreticiden Doğrudan Toptan Moda", "Wholesale Fashion, Direct from the Maker", "Мода оптом напрямую от производителя", "أزياء بالجملة مباشرة من المصنّع"),
      text: L("İşletmeniz için kadın ve erkek giyim koleksiyonlarını keşfedin.", "Explore women's and men's collections for your business.", "Откройте женские и мужские коллекции для вашего бизнеса.", "اكتشف مجموعات الملابس النسائية والرجالية لأعمالك."),
      ctas: [
        { label: L("Kadın Koleksiyonunu Keşfet", "Explore Women", "Женская коллекция", "اكتشف مجموعة النساء"), href: "/kategori/kadin" },
        { label: L("Erkek Koleksiyonunu Keşfet", "Explore Men", "Мужская коллекция", "اكتشف مجموعة الرجال"), href: "/kategori/erkek" },
      ],
    }] } },
    { id: "kategoriler", type: "categories", on: true, data: { title: {}, tiles: [
      { image: "/urun/crptshrt/yesil-1.webp", title: L("Tişört", "T-shirts", "Футболки", "تيشيرتات"), text: {}, href: "/kategori/kadin/tisort" }, { image: "/urun/crpswt/pembe-1.webp", title: L("Sweatshirt", "Sweatshirts", "Свитшоты", "سويت شيرت"), text: {}, href: "/kategori/kadin/sweatshirt" },
      { image: "/urun/01/bordo-1.webp", title: L("Body", "Bodysuits", "Боди", "بودي"), text: {}, href: "/kategori/kadin/body" }, { image: "/urun/tekaltknn/krem-1.webp", title: L("Pantolon", "Trousers", "Брюки", "بناطيل"), text: {}, href: "/kategori/kadin/pantolon" },
    ] } },
    { id: "cok-satanlar", type: "products", on: true, data: { title: best, source: "cok-satanlar", layout: "kaydir", count: 10 } },
    { id: "koleksiyonlar", type: "collections", on: true, data: { title: cols, tiles: [
      { image: "/urun/vyktsrt/bordo-1.webp", title: ss, text: {}, href: "/koleksiyon/ilkbahar-yaz" }, { image: "/urun/05/lacivert-5.webp", title: fw, text: {}, href: "/koleksiyon/sonbahar-kis" },
      { image: K("gunluk"), title: daily, text: {}, href: "/koleksiyon/gunluk-giyim" }, { image: K("yeni-sezon"), title: season, text: {}, href: "/koleksiyon/yeni-sezon" },
    ] } },
    { id: "yeni-gelenler", type: "products", on: true, data: { title: fresh, source: "yeni", layout: "izgara", count: 8 } },
    { id: "neden", type: "why", on: true, data: { title: L("Neden bizimle çalışmalısınız?", "Why work with us?", "Почему стоит работать с нами?", "لماذا تعمل معنا؟"), items: [
      { title: L("Doğrudan üreticiden tedarik", "Supply direct from the maker", "Поставки от производителя", "توريد مباشر من المصنّع"), text: L("Arada aracı yok. Sorunuzu ürünü üreten ekibe sorarsınız.", "No middlemen. You talk to the team that makes the product.", "Без посредников. Вы общаетесь с командой, которая шьёт изделие.", "بدون وسطاء. تتحدث مع الفريق الذي يصنع المنتج.") },
      { title: L("Toptan satış", "Wholesale only", "Только опт", "بيع بالجملة"), text: L("Her bedenden istediğiniz adedi siz belirlersiniz.", "You set the quantity for each size.", "Количество по каждому размеру выбираете вы.", "أنت تحدد الكمية من كل مقاس.") },
      { title: L("Kolay WhatsApp siparişi", "Easy WhatsApp ordering", "Простой заказ в WhatsApp", "طلب سهل عبر واتساب"), text: L("Listenizi oluşturup tek dokunuşla satış temsilcisine gönderin.", "Build your list and send it to a sales rep in one tap.", "Соберите список и отправьте менеджеру одним касанием.", "أنشئ قائمتك وأرسلها إلى مندوب المبيعات بلمسة واحدة.") },
      { title: L("Yenilenen koleksiyonlar", "Collections that keep moving", "Обновляемые коллекции", "مجموعات متجددة"), text: L("Yeni modeller kataloğa eklendikçe burada görünür.", "New styles appear here as they join the catalogue.", "Новые модели появляются здесь по мере добавления.", "تظهر الموديلات الجديدة هنا فور إضافتها.") },
      { title: L("Türkiye ve uluslararası satış", "Türkiye and international sales", "Продажи в Турции и за рубежом", "مبيعات في تركيا وخارجها"), text: L("Dört dilde katalog ve sipariş desteği.", "Catalogue and order support in four languages.", "Каталог и поддержка заказов на четырёх языках.", "كتالوج ودعم للطلبات بأربع لغات.") },
    ] } },
    { id: "telegram", type: "telegram", on: true, data: { title: L("Yeni modelleri ilk siz görün", "See new styles first", "Узнавайте о новинках первыми", "كن أول من يرى الموديلات الجديدة"), text: L("Yeni gelen ürünleri ve koleksiyonları Telegram kanalımızda paylaşıyoruz.", "We share new arrivals and collections on our Telegram channel.", "Новинки и коллекции публикуем в нашем Telegram-канале.", "ننشر المنتجات والمجموعات الجديدة على قناتنا في تيليغرام."), cta: L("Telegram Kanalına Katıl", "Join the Telegram Channel", "Подписаться в Telegram", "انضم إلى قناة تيليغرام") } },
  ],
  footer: {
    about: L("Kadın ve erkek giyimde toptan üretim ve satış.", "Wholesale manufacturing and sales of women's and men's clothing.", "Производство и оптовая продажа женской и мужской одежды.", "تصنيع وبيع الملابس النسائية والرجالية بالجملة."),
    groups: [
      { title: cols, links: [{ label: ss, href: "/koleksiyon/ilkbahar-yaz" }, { label: fw, href: "/koleksiyon/sonbahar-kis" }, { label: daily, href: "/koleksiyon/gunluk-giyim" }, { label: season, href: "/koleksiyon/yeni-sezon" }] },
      { title: L("Kurumsal", "Company", "Компания", "الشركة"), links: [{ label: about, href: "/hakkimizda" }, { label: L("Üretim", "Production", "Производство", "الإنتاج"), href: "/uretim" }, { label: contact, href: "/iletisim" }] },
      { title: L("Sipariş rehberi", "Ordering guide", "Как заказать", "دليل الطلب"), links: [{ label: how, href: "/nasil-siparis-verilir" }, { label: L("Sıkça Sorulan Sorular", "FAQ", "Частые вопросы", "الأسئلة الشائعة"), href: "/sikca-sorulan-sorular" }, { label: L("İade ve Toptan Satış Koşulları", "Returns and Wholesale Terms", "Возврат и условия опта", "الإرجاع وشروط الجملة"), href: "/iade-ve-toptan-satis-kosullari" }] },
      { title: L("Yasal", "Legal", "Правовая информация", "قانوني"), links: [{ label: L("Gizlilik Politikası", "Privacy Policy", "Политика конфиденциальности", "سياسة الخصوصية"), href: "/gizlilik-politikasi" }, { label: L("Çerez Politikası", "Cookie Policy", "Политика cookie", "سياسة ملفات الارتباط"), href: "/cerez-politikasi" }, { label: L("KVKK Aydınlatma Metni", "Data Protection Notice (KVKK)", "Уведомление о защите данных (KVKK)", "إشعار حماية البيانات (KVKK)"), href: "/kvkk-aydinlatma-metni" }] },
    ],
    agency: L("Tasarım ve yazılım: Neksus Digital", "Design and development: Neksus Digital", "Дизайн и разработка: Neksus Digital", "تصميم وتطوير: Neksus Digital"), agencyHref: "https://neksusdigital.com/",
  },
};
