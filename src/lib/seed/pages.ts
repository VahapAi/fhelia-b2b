import type { L10n } from "../i18n/config.ts";
import type { Faq } from "../types.ts";
import { L } from "./site.ts";

/** Metinlerde {marka}, {unvan}, {adres}, {eposta}, {telefon} yerine Ayarlar'daki bilgiler gelir.
 *  review: true olan sayfa, yönetici onaylayana kadar "taslak metin" uyarısıyla görünür. */
export const seedPages: { slug: string; kind: "kurumsal" | "yasal"; title: L10n; body: L10n; faqs?: Faq[]; review: boolean }[] = [
  { slug: "hakkimizda", kind: "kurumsal", review: false, title: L("Hakkımızda", "About Us", "О нас", "من نحن"), body: L(
`## Biz kimiz?
{marka}, modern kadının dinamik yaşam ritmine ayak uyduran, şıklığı ve konforu bir arada sunan bir kadın giyim markasıdır. **“Çaba sarf etmeden de göz alıcı olmak mümkün”** felsefesiyle yola çıktık. Koleksiyonlarımızı mağazalara, butiklere ve online satıcılara toptan sunuyoruz.

Tarzından ödün vermeden günün her anında özgürce hareket etmek isteyen kadınlar için zamansız ve işlevsel parçalar üretiyor, mağazanızla buluşturuyoruz.

## Tasarım kültürümüz ve kalite anlayışımız
{marka} koleksiyonlarının kalbinde minimalist estetik, modern kalıplar ve yüksek kalite yer alıyor.

### Pamuk dokunuşu
Cildin nefes almasını sağlayan, gün boyu konfor sunan %100 pamuk ve pamuklu kumaşları titizlikle seçiyoruz. Bir modelin kumaş içeriğini satış temsilcimize sorabilirsiniz.

### Çaba sarf etmeden şık
Oversize crop tişörtleri, vücuda iyi oturan taytları ve basic giyimin en konforlu hâllerini modern bir çizgiyle yeniden yorumluyoruz. Müşterinizin gardırobunda joker olacak parçalar bunlar.

### Sadelikten gelen güç
Ekru, taş rengi ve siyah gibi zamansız renkler birbiriyle kolayca kombinlenir. Mağazanızda yan yana sergileyebileceğiniz, trendlerin ötesinde bir stil sunuyoruz.

## Toptan nasıl çalışıyoruz?
Mağazanıza uygun modelleri katalogdan seçersiniz, gerisini birlikte konuşuruz.

### Beden ve adet sizde
Hangi renkten ve bedenden kaç adet alacağınızı siz belirlersiniz. Seçtiklerinizi sipariş listenizde toplarsınız.

### WhatsApp’tan sipariş
Listenizi tek mesajla gönderirsiniz. Sorularınızı ve siparişinizi satış temsilcimiz yanıtlar.

### Önce yazılı bilgi
Fiyat, stok ve teslimat bilgisi, siparişi onaylamadan önce size yazılı olarak iletilir.

## Misyonumuz ve vizyonumuz

### Misyonumuz
Kadınların içinde kendilerini hem en rahat hem de en güçlü hissedecekleri tasarımları, birlikte çalıştığımız mağazalar aracılığıyla ulaşılabilir kılmak. Sokak stilinin enerjisini ev konforunun rahatlığıyla birleştirerek modern bir yaşam tarzı sunmak.

### Vizyonumuz
Sürdürülebilir kalite anlayışımız ve özgün çizgimizle kadınların gardırobunda ve mağazaların raflarında kalıcı bir iz bırakmak. Konforlu şıklık denince akla gelen ilk toptan giyim markalarından biri olmak.`,
`## Who are we?
{marka} is a women's clothing brand that keeps pace with the modern woman's active life and brings style and comfort together. We set out with one belief: **“You can turn heads without trying hard.”** We supply our collections wholesale to stores, boutiques and online sellers.

We make timeless, functional pieces for women who want to move freely all day without giving up their style, and we bring them to your store.

## Our design culture and approach to quality
Minimalist aesthetics, modern cuts and high quality are at the heart of every {marka} collection.

### The touch of cotton
We carefully select 100% cotton and cotton-rich fabrics that let the skin breathe and stay comfortable all day. Ask our sales team for the fabric content of any style.

### Effortlessly stylish
We give a modern line to oversized cropped T-shirts, well-fitting leggings and the most comfortable forms of basic wear. These are the pieces your customers will reach for again and again.

### Strength in simplicity
Timeless colours such as ecru, stone and black are easy to combine. We offer a style beyond trends that you can display side by side in your store.

## How we work with wholesale customers
You choose the styles that suit your store from the catalogue, and we work out the rest together.

### You decide sizes and quantities
You choose how many pieces to take in each colour and size, and collect your choices in your order list.

### Order on WhatsApp
You send your list in a single message. A sales representative answers your questions and handles your order.

### Details in writing first
You receive price, stock and delivery details in writing before you confirm your order.

## Our mission and vision

### Our mission
To make designs in which women feel both most comfortable and most powerful accessible through the stores we work with. To offer a modern way of living by combining the energy of street style with the ease of home comfort.

### Our vision
To leave a lasting mark in women's wardrobes and on store shelves through our sustainable approach to quality and our original line. To be one of the first wholesale clothing brands that come to mind for comfortable style.`,
`## Кто мы?
{marka} — бренд женской одежды, который успевает за динамичным ритмом современной женщины и сочетает стиль с комфортом. Мы начали с убеждения: **«Выглядеть эффектно можно без усилий»**. Мы поставляем наши коллекции оптом магазинам, бутикам и онлайн-продавцам.

Мы создаём вневременные и функциональные вещи для женщин, которые хотят свободно двигаться весь день, не изменяя своему стилю, и привозим их в ваш магазин.

## Наша культура дизайна и подход к качеству
В основе коллекций {marka} — минималистичная эстетика, современный крой и высокое качество.

### Прикосновение хлопка
Мы тщательно отбираем ткани из 100% хлопка и с высоким содержанием хлопка: они дают коже дышать и сохраняют комфорт весь день. Состав ткани любой модели можно уточнить у менеджера.

### Стиль без усилий
Мы по-современному переосмысляем укороченные футболки оверсайз, хорошо сидящие леггинсы и самую удобную базовую одежду. Такие вещи станут для ваших покупательниц универсальными.

### Сила простоты
Вневременные цвета — экрю, каменный, чёрный — легко сочетаются между собой. Мы предлагаем стиль вне трендов, который удобно выставить в магазине рядом.

## Как мы работаем с оптовыми клиентами
Вы выбираете в каталоге модели для своего магазина, остальное мы обсуждаем вместе.

### Размеры и количество выбираете вы
Вы сами решаете, сколько штук взять в каждом цвете и размере, и собираете выбранное в список заказа.

### Заказ в WhatsApp
Вы отправляете список одним сообщением. На вопросы и заказ отвечает наш менеджер.

### Сначала условия письменно
Цену, наличие и условия доставки вы получаете письменно до подтверждения заказа.

## Наша миссия и наше видение

### Наша миссия
Делать доступными через магазины-партнёры вещи, в которых женщины чувствуют себя максимально комфортно и уверенно. Предлагать современный образ жизни, соединяя энергию уличного стиля с домашним комфортом.

### Наше видение
Оставить заметный след в гардеробах женщин и на полках магазинов благодаря устойчивому подходу к качеству и собственному стилю. Стать одним из первых оптовых брендов одежды, о которых вспоминают, когда речь идёт о комфортной элегантности.`,
`## من نحن؟
{marka} علامة أزياء نسائية تواكب إيقاع حياة المرأة العصرية وتجمع بين الأناقة والراحة. انطلقنا من قناعة واحدة: **«يمكنكِ أن تلفتي الأنظار دون عناء»**. نقدّم مجموعاتنا بالجملة للمتاجر والبوتيكات والبائعين عبر الإنترنت.

ننتج قطعًا عملية لا يحدّها زمن للنساء اللواتي يرغبن في الحركة بحرية طوال اليوم دون التخلي عن أسلوبهن، ونوصلها إلى متجركم.

## ثقافتنا في التصميم ومفهومنا للجودة
في قلب مجموعات {marka} جمالية بسيطة وقصّات عصرية وجودة عالية.

### لمسة القطن
نختار بعناية أقمشة من القطن 100% وأقمشة قطنية تسمح للبشرة بالتنفس وتمنح الراحة طوال اليوم. يمكنكم سؤال مندوب المبيعات عن مكوّنات قماش أي موديل.

### أناقة دون عناء
نعيد تقديم التيشيرتات القصيرة الواسعة والليغنز المتقن القَصّة وأكثر الملابس الأساسية راحةً بخط عصري. إنها قطع ستعود إليها زبوناتكم مرارًا.

### قوة البساطة
ألوان خالدة مثل البيج الفاتح والحجري والأسود يسهل تنسيقها معًا. نقدّم أسلوبًا يتجاوز الصيحات يمكنكم عرضه جنبًا إلى جنب في متجركم.

## كيف نعمل مع عملاء الجملة؟
تختارون من الكتالوج الموديلات المناسبة لمتجركم، ونتفق معًا على الباقي.

### المقاسات والكميات بيدكم
أنتم تحددون عدد القطع من كل لون ومقاس، وتجمعون اختياراتكم في قائمة الطلب.

### الطلب عبر واتساب
ترسلون قائمتكم في رسالة واحدة، ويجيب مندوب المبيعات عن أسئلتكم وطلبكم.

### المعلومات كتابيًا أولًا
تصلكم معلومات السعر والمخزون والتسليم كتابيًا قبل تأكيد الطلب.

## مهمتنا ورؤيتنا

### مهمتنا
أن نجعل التصاميم التي تشعر فيها النساء بأقصى درجات الراحة والقوة في متناولهن عبر المتاجر التي نعمل معها، وأن نقدّم أسلوب حياة عصريًا يجمع طاقة أزياء الشارع وراحة المنزل.

### رؤيتنا
أن نترك أثرًا دائمًا في خزائن النساء وعلى رفوف المتاجر بمفهومنا المستدام للجودة وخطنا المميز، وأن نكون من أوائل علامات الملابس بالجملة التي تخطر على البال عند ذكر الأناقة المريحة.`) },
  { slug: "uretim", kind: "kurumsal", review: true, title: L("Üretim", "Production", "Производство", "الإنتاج"), body: L(
`Kadın giyim modellerimiz sezonluk koleksiyonlar hâlinde hazırlanır ve kataloğa eklenir.

## Bedenler
Her modelin bedenleri ürün sayfasında yazar. Hangi bedenden kaç adet alacağınızı siz belirlersiniz.

## Kapasite ve süre
Üretim kapasitesi ve teslim süreleri doğrulandığında bu sayfada yayımlanacak. Güncel bilgi için satış temsilcimize yazın.`,
`Our women's styles are developed as seasonal collections and added to the catalogue.

## Sizes
Each product page lists the sizes of that style. You decide how many pieces of each size to order.

## Capacity and lead times
Production capacity and lead times will be published here once verified. Please message our sales team for current information.`,
`Женские модели разрабатываются сезонными коллекциями и добавляются в каталог.

## Размеры
Размеры модели указаны на странице товара. Количество по каждому размеру выбираете вы.

## Мощность и сроки
Данные о мощности и сроках производства появятся здесь после проверки. Актуальную информацию уточняйте у менеджера.`,
`تُطوَّر موديلاتنا النسائية ضمن مجموعات موسمية وتُضاف إلى الكتالوج.

## المقاسات
مقاسات كل موديل مكتوبة في صفحة المنتج، وأنت تحدد الكمية من كل مقاس.

## الطاقة والمدة
ستُنشر الطاقة الإنتاجية ومدد التسليم هنا بعد التحقق منها. للمعلومات الحالية راسل مندوب المبيعات.`) },
  { slug: "nasil-siparis-verilir", kind: "kurumsal", review: false, title: L("Nasıl Sipariş Verilir?", "How to Order", "Как заказать", "كيفية الطلب"), body: L(
`Bu sitede ödeme alınmaz. Listenizi hazırlarsınız, satış temsilcimiz WhatsApp'ta siparişinizi tamamlar.

## 1. Ürünleri seçin
Kataloğu kategoriye, bedene, renge ya da model koduna göre inceleyin.

## 2. Rengi seçin, beden adetlerini yazın
Her bedenden istediğiniz adedi yazın. Birden çok renk için rengi değiştirip devam edin. Toplam ürün adedi otomatik hesaplanır.

## 3. Sipariş listenize ekleyin
Listeye istediğiniz kadar model ve renk ekleyebilirsiniz. Liste bu cihazda saklanır.

## 4. Listeyi WhatsApp'a gönderin
Model kodları, renkler ve adetler hazır mesaj olarak açılır. Uzun listeler için bağlantı oluşturulur.

## 5. Onay
Temsilcimiz fiyatı, stoğu ve teslimatı bildirir. **Sipariş, temsilcimizin onayıyla kesinleşir;** listeyi göndermek tek başına sipariş sayılmaz.`,
`No payment is taken on this site. You prepare a list and our sales representative completes the order on WhatsApp.

## 1. Choose products
Browse the catalogue by category, size, colour or model code.

## 2. Pick the colour and enter quantities by size
Enter any quantity for each size. To order several colours, switch the colour and carry on. The total number of pieces is calculated for you.

## 3. Add to your order list
Add as many styles and colours as you like. The list is kept on this device.

## 4. Send the list on WhatsApp
Model codes, colours and quantities open as a ready-made message. Long lists are sent as a link.

## 5. Confirmation
Our representative confirms price, stock and delivery. **An order is final only once our representative confirms it;** sending the list is not an order in itself.`,
`Оплата на сайте не принимается. Вы готовите список, а менеджер оформляет заказ в WhatsApp.

## 1. Выберите товары
Смотрите каталог по категории, размеру, цвету или коду модели.

## 2. Выберите цвет и укажите количество по размерам
Укажите любое количество каждого размера. Для нескольких цветов смените цвет и продолжайте. Общее количество изделий считается автоматически.

## 3. Добавьте в список заказа
Можно добавить сколько угодно моделей и цветов. Список хранится на этом устройстве.

## 4. Отправьте список в WhatsApp
Коды, цвета и количество откроются готовым сообщением. Длинные списки отправляются ссылкой.

## 5. Подтверждение
Менеджер сообщит цену, наличие и доставку. **Заказ считается оформленным только после подтверждения менеджера;** отправка списка сама по себе заказом не является.`,
`لا يتم الدفع على هذا الموقع. تُعد قائمتك ويُكمل مندوب المبيعات طلبك عبر واتساب.

## 1. اختر المنتجات
تصفّح الكتالوج حسب الفئة أو المقاس أو اللون أو رمز الموديل.

## 2. اختر اللون وأدخل الكمية لكل مقاس
أدخل أي كمية من كل مقاس. لطلب عدة ألوان غيّر اللون وتابع. يُحسب إجمالي القطع تلقائيًا.

## 3. أضف إلى قائمة الطلب
يمكنك إضافة أي عدد من الموديلات والألوان. تُحفظ القائمة على هذا الجهاز.

## 4. أرسل القائمة عبر واتساب
تُفتح الرموز والألوان والكميات كرسالة جاهزة، وتُرسل القوائم الطويلة كرابط.

## 5. التأكيد
يخبرك المندوب بالسعر والمخزون والتسليم. **لا يصبح الطلب نهائيًا إلا بعد تأكيد المندوب؛** إرسال القائمة وحده ليس طلبًا.`) },
  { slug: "sikca-sorulan-sorular", kind: "kurumsal", review: false, title: L("Sıkça Sorulan Sorular", "Frequently Asked Questions", "Частые вопросы", "الأسئلة الشائعة"), body: {}, faqs: [
    { q: L("Fiyatları neden göremiyorum?", "Why can't I see prices?", "Почему не видно цен?", "لماذا لا أرى الأسعار؟"), a: L("Toptan fiyat adede ve modele göre değişir. Ürün üzerindeki WhatsApp düğmesiyle sorabilirsiniz.", "Wholesale prices depend on quantity and style. Use the WhatsApp button on a product to ask.", "Оптовая цена зависит от количества и модели. Спросите через кнопку WhatsApp у товара.", "يعتمد سعر الجملة على الكمية والموديل. اسأل عبر زر واتساب الموجود على المنتج.") },
    { q: L("Her bedenden istediğim adette alabilir miyim?", "Can I choose the quantity of each size?", "Можно выбрать количество каждого размера?", "هل يمكنني اختيار الكمية من كل مقاس؟"), a: L("Evet. Ürün sayfasında rengi seçip her bedenin adedini ayrı yazarsınız. Örneğin S: 5, M: 12, XL: 3 toplam 20 üründür.", "Yes. On the product page, pick the colour and enter a quantity for each size. For example, S: 5, M: 12, XL: 3 makes 20 pieces.", "Да. На странице товара выберите цвет и укажите количество каждого размера. Например, S: 5, M: 12, XL: 3 это 20 изделий.", "نعم. في صفحة المنتج اختر اللون وأدخل الكمية لكل مقاس. مثلًا S: 5، M: 12، XL: 3 تساوي 20 قطعة.") },
    { q: L("Listeyi gönderince sipariş vermiş olur muyum?", "Is sending the list the same as ordering?", "Отправка списка это уже заказ?", "هل إرسال القائمة يعني أنني طلبت؟"), a: L("Hayır. Temsilcimiz fiyatı ve stoğu bildirir; sipariş karşılıklı onayla kesinleşir.", "No. Our representative confirms price and stock, and the order is final once both sides agree.", "Нет. Менеджер сообщит цену и наличие; заказ оформляется после взаимного подтверждения.", "لا. يخبرك المندوب بالسعر والمخزون، ويصبح الطلب نهائيًا بعد تأكيد الطرفين.") },
    { q: L("Listem kaybolur mu?", "Will I lose my list?", "Пропадёт ли мой список?", "هل ستضيع قائمتي؟"), a: L("Liste bu cihazın tarayıcısında saklanır. Başka cihazda açmak için listeden paylaşım bağlantısı oluşturun.", "The list is stored in this browser. To open it on another device, create a share link from the list.", "Список хранится в этом браузере. Чтобы открыть его на другом устройстве, создайте ссылку.", "تُحفظ القائمة في هذا المتصفح. لفتحها على جهاز آخر أنشئ رابط مشاركة.") },
    { q: L("Yurt dışına satış yapıyor musunuz?", "Do you sell internationally?", "Продаёте ли вы за рубеж?", "هل تبيعون إلى الخارج؟"), a: L("Yurt dışı talepleri için WhatsApp'tan ülkenizi ve ilgilendiğiniz modelleri yazın; temsilcimiz koşulları iletir.", "For international requests, tell us your country and the styles you want on WhatsApp and we will send the terms.", "Напишите в WhatsApp страну и нужные модели, и менеджер сообщит условия.", "اكتب لنا عبر واتساب بلدك والموديلات المطلوبة وسيرسل لك المندوب الشروط.") },
  ] },
  { slug: "iletisim", kind: "kurumsal", review: false, title: L("İletişim", "Contact", "Контакты", "اتصل بنا"), body: L("Sorularınız, sipariş ve iade süreçleriniz için bize aşağıdaki kanallardan ulaşabilirsiniz. Mesajlarınıza çalışma saatleri içinde aynı gün dönüş yapıyoruz.", "Reach us through the channels below for questions, orders and returns. We reply the same day to messages sent during working hours.", "По вопросам, заказам и возвратам свяжитесь с нами любым удобным способом ниже. На сообщения в рабочее время отвечаем в тот же день.", "تواصل معنا عبر القنوات أدناه لأسئلتك وطلباتك وعمليات الإرجاع. نرد في اليوم نفسه على الرسائل المرسلة خلال ساعات العمل.") },
  { slug: "iade-ve-toptan-satis-kosullari", kind: "yasal", review: true, title: L("İade ve Toptan Satış Koşulları", "Returns and Wholesale Terms", "Возврат и условия опта", "الإرجاع وشروط البيع بالجملة"), body: L(
`Bu koşullar {unvan} ile toptan alım yapan işletmeler arasındaki satışlara uygulanır.

## Sipariş ve fiyat
Sitedeki ürünler teklif niteliğinde değildir. Fiyat, stok ve teslimat satış temsilcisi tarafından yazılı bildirilir; sipariş karşılıklı onayla kesinleşir.

## Satış birimi
Her bedenden istediğiniz adette sipariş verebilirsiniz. En az sipariş miktarı ürün sayfasında yazar.

## Kontrol ve ayıplı ürün
Teslim aldığınız ürünleri kontrol edin. Eksik, yanlış ya da kusurlu ürünleri fotoğrafıyla birlikte satış temsilcinize bildirin.

## İade
İade ve değişim koşulları sipariş onayında yazılı olarak belirlenir.`,
`These terms apply to sales between {unvan} and businesses buying wholesale.

## Orders and prices
Products on this site are not a binding offer. A sales representative confirms price, stock and delivery in writing, and an order is final once both sides agree.

## Selling unit
You can order any quantity of each size. The minimum order quantity is shown on the product page.

## Inspection and faults
Check the goods when you receive them. Report missing, wrong or faulty items to your sales representative with photos.

## Returns
Return and exchange terms are set in writing when the order is confirmed.`,
`Эти условия действуют для продаж между {unvan} и оптовыми покупателями.

## Заказ и цена
Товары на сайте не являются офертой. Цену, наличие и доставку письменно сообщает менеджер; заказ оформляется после взаимного подтверждения.

## Единица продажи
Можно заказать любое количество каждого размера. Минимальный заказ указан на странице товара.

## Проверка и брак
Проверьте товар при получении. О недостаче, ошибке или браке сообщите менеджеру с фотографиями.

## Возврат
Условия возврата и обмена письменно определяются при подтверждении заказа.`,
`تسري هذه الشروط على المبيعات بين {unvan} والشركات المشترية بالجملة.

## الطلب والسعر
المنتجات المعروضة ليست عرضًا ملزمًا. يؤكد المندوب السعر والمخزون والتسليم كتابيًا، ويصبح الطلب نهائيًا بموافقة الطرفين.

## وحدة البيع
يمكنك طلب أي كمية من كل مقاس. الحد الأدنى للطلب مكتوب في صفحة المنتج.

## الفحص والعيوب
افحص البضاعة عند الاستلام، وأبلغ المندوب بأي نقص أو خطأ أو عيب مع الصور.

## الإرجاع
تُحدد شروط الإرجاع والاستبدال كتابيًا عند تأكيد الطلب.`) },
  { slug: "gizlilik-politikasi", kind: "yasal", review: false, title: L("Gizlilik Politikası", "Privacy Policy", "Политика конфиденциальности", "سياسة الخصوصية"), body: L(
`Bu metin, sitemizi kullandığınızda hangi bilgilerin işlendiğini açıklar. Siteyi üye olmadan gezebilirsiniz; sitede ödeme alınmaz.

## Sipariş listesi
Listeniz tarayıcınızda saklanır. Paylaşım bağlantısı oluşturursanız listedeki ürünler sunucumuza kaydedilir ve bağlantı 90 gün sonra kapanır. Listeye ad ya da telefon eklenmez.

## Arama
Son aramalarınız yalnızca bu cihazın tarayıcısında durur. Arama panelinden tek tek ya da topluca silebilirsiniz.

Popüler aramaları göstermek için, seçtiğiniz aramanın ürün kataloğumuzdaki karşılığını sayarız. Bu sayıma adınız, IP adresiniz ya da sizi tanıtan başka bir bilgi eklenmez.

## Ziyaret istatistikleri
Hangi sayfa türlerinin ve ürünlerin görüntülendiğini, ülkeyi, dili, cihaz türünü ve geldiğiniz siteyi sayarız. Bu sayım çerez kullanmaz. IP adresinizi istatistiklere yazmayız; ziyaretçileri ayırmak için her gün değişen bir özet kullanırız.

## WhatsApp, telefon ve e-posta ile yazdığınızda
Paylaştığınız ad, iletişim, işletme, adres ve sipariş bilgilerini talebinizi yanıtlamak ve siparişinizi yürütmek için müşteri kayıtlarımızda tutarız. Bu kayıtlar sitede görünmez, yalnızca yetkili çalışanlarımız erişir. Ayrıntılar için [KVKK Aydınlatma Metni](/kvkk-aydinlatma-metni) sayfasına bakın.

WhatsApp ve Telegram bağlantılarına dokunduğunuzda ilgili uygulamanın kendi gizlilik koşulları geçerli olur.

## Google Haritalar
İletişim sayfasındaki harita Google tarafından sunulur. Bu sayfayı açtığınızda, çerez tercihinizden bağımsız olarak harita yüklenebilir ve IP adresiniz ile tarayıcı bilginiz Google’a iletilir. Google kendi çerezlerini kullanabilir. Ayrıntılar: [Google Gizlilik Politikası](https://policies.google.com/privacy)

## Google Analytics ve reklam ölçümü
Bu araçlar yalnızca çerez tercihlerinde izin verirseniz çalışır. İzin verirseniz gezdiğiniz sayfalar, görüntülediğiniz ürünler ve sitede yaptığınız aramalar Google’a iletilebilir. Ayrıntılar için [Çerez Politikası](/cerez-politikasi) sayfasına bakın.

## Barındırma
Site ve veritabanı, Vercel ve Neon adlı hizmet sağlayıcılarda barındırılır. Sunucuları yurt dışında olabilir. Bu sağlayıcılar, sitenin güvenliği ve çalışması için IP adresi gibi teknik erişim kayıtlarını kendi sürelerince tutabilir.

## Haklarınız ve iletişim
Hakkınızda hangi bilgileri tuttuğumuzu sorabilir, düzeltilmesini ya da silinmesini isteyebilirsiniz.

{unvan}, {adres}. E-posta: {eposta}`,
`This text explains what information is processed when you use our site. You can browse without an account, and no payment is taken on the site.

## Order list
Your list is stored in your browser. If you create a share link, the products in the list are saved on our server and the link closes after 90 days. No name or phone number is added to the list.

## Search
Your recent searches stay only in the browser of this device. You can delete them one by one or all at once in the search panel.

To show popular searches, we count the matching words from our product catalogue for the searches you choose. Your name, IP address or any other identifying information is not added to this count.

## Visit statistics
We count which types of pages and products are viewed, the country, the language, the device type and the referring site. This count uses no cookies. We do not write your IP address into the statistics; visitors are told apart with a digest that changes every day.

## When you write to us by WhatsApp, phone or email
We keep the name, contact, business, address and order details you share in our customer records, to answer your request and handle your order. These records are not shown on the site and only our authorised staff can access them. For details, see the [Data Protection Notice (KVKK)](/kvkk-aydinlatma-metni).

When you tap the WhatsApp and Telegram links, the privacy terms of those apps apply.

## Google Maps
The map on the contact page is provided by Google. When you open that page the map may load regardless of your cookie choice, and your IP address and browser information are sent to Google. Google may use its own cookies. Details: [Google Privacy Policy](https://policies.google.com/privacy)

## Google Analytics and advertising measurement
These tools run only if you allow them in the cookie preferences. If you do, the pages you visit, the products you view and the searches you make on the site may be sent to Google. For details, see the [Cookie Policy](/cerez-politikasi).

## Hosting
The site and its database are hosted by the service providers Vercel and Neon. Their servers may be outside Türkiye. For the security and operation of the site, these providers may keep technical access records such as IP addresses for their own retention periods.

## Your rights and contact
You can ask what information we hold about you and request that it be corrected or deleted.

{unvan}, {adres}. Email: {eposta}`,
`Здесь описано, какие данные обрабатываются при использовании сайта. Сайт можно просматривать без регистрации, оплата на сайте не принимается.

## Список заказа
Список хранится в вашем браузере. Если вы создаёте ссылку, товары из списка сохраняются на нашем сервере, а ссылка закрывается через 90 дней. Имя и телефон в список не добавляются.

## Поиск
Недавние запросы хранятся только в браузере этого устройства. Их можно удалить по одному или все сразу в панели поиска.

Чтобы показывать популярные запросы, мы считаем слова из нашего каталога, соответствующие выбранному вами запросу. Имя, IP-адрес и другие идентифицирующие данные к этому подсчёту не добавляются.

## Статистика посещений
Мы считаем просмотры типов страниц и товаров, страну, язык, тип устройства и сайт перехода. Для этого подсчёта cookie не используются. IP-адрес в статистику не записывается; посетители различаются по ежедневно меняющемуся хешу.

## Когда вы пишете нам в WhatsApp, по телефону или почте
Имя, контакты, сведения о компании, адрес и данные заказа, которые вы сообщаете, мы храним в записях о клиентах, чтобы ответить вам и выполнить заказ. Эти записи не видны на сайте, доступ к ним есть только у уполномоченных сотрудников. Подробнее: [Уведомление о защите данных (KVKK)](/kvkk-aydinlatma-metni).

При переходе по ссылкам WhatsApp и Telegram действуют условия конфиденциальности этих приложений.

## Google Карты
Карту на странице контактов предоставляет Google. При открытии этой страницы карта может загрузиться независимо от вашего выбора cookie, а ваш IP-адрес и сведения о браузере передаются Google. Google может использовать собственные cookie. Подробнее: [Политика конфиденциальности Google](https://policies.google.com/privacy)

## Google Analytics и измерение рекламы
Эти инструменты работают только с вашего согласия в настройках cookie. В этом случае посещённые страницы, просмотренные товары и поисковые запросы на сайте могут передаваться Google. Подробнее: [Политика cookie](/cerez-politikasi).

## Хостинг
Сайт и база данных размещены у поставщиков услуг Vercel и Neon. Их серверы могут находиться за пределами Турции. Для безопасности и работы сайта эти поставщики могут хранить технические записи доступа, например IP-адреса, в течение собственных сроков.

## Ваши права и контакты
Вы можете узнать, какие сведения о вас мы храним, и попросить исправить или удалить их.

{unvan}, {adres}. Эл. почта: {eposta}`,
`يوضح هذا النص المعلومات التي تُعالج عند استخدام موقعنا. يمكنك تصفّح الموقع دون تسجيل، ولا يُستلم أي دفع عبر الموقع.

## قائمة الطلب
تُحفظ قائمتك في متصفحك. إذا أنشأت رابط مشاركة تُحفظ المنتجات على خادمنا ويُغلق الرابط بعد 90 يومًا. لا يُضاف اسم أو هاتف إلى القائمة.

## البحث
تبقى عمليات بحثك الأخيرة في متصفح هذا الجهاز فقط، ويمكنك حذفها واحدة واحدة أو كلها من لوحة البحث.

لعرض عمليات البحث الشائعة نحصي الكلمات المطابقة في كتالوج منتجاتنا لعملية البحث التي تختارها. لا يُضاف إلى هذا الإحصاء اسمك أو عنوان IP أو أي معلومة تعرّف بك.

## إحصاءات الزيارة
نحصي أنواع الصفحات والمنتجات المشاهدة والبلد واللغة ونوع الجهاز والموقع المُحيل. لا يستخدم هذا الإحصاء ملفات ارتباط. لا نكتب عنوان IP في الإحصاءات، ونميّز الزوار ببصمة تتغير يوميًا.

## عندما تراسلنا عبر واتساب أو الهاتف أو البريد
نحفظ ما تشاركه من اسم وبيانات اتصال وعمل وعنوان وطلب في سجلات العملاء للرد عليك وتنفيذ طلبك. لا تظهر هذه السجلات في الموقع ولا يصل إليها إلا موظفونا المخوّلون. للتفاصيل راجع [إشعار حماية البيانات (KVKK)](/kvkk-aydinlatma-metni).

عند فتح روابط واتساب وتيليغرام تسري شروط خصوصية التطبيق المعني.

## خرائط Google
تقدّم Google الخريطة في صفحة الاتصال. عند فتح تلك الصفحة قد تُحمّل الخريطة بغض النظر عن اختيارك لملفات الارتباط، ويُرسل عنوان IP ومعلومات متصفحك إلى Google. وقد تستخدم Google ملفات ارتباط خاصة بها. التفاصيل: [سياسة خصوصية Google](https://policies.google.com/privacy)

## Google Analytics وقياس الإعلانات
لا تعمل هذه الأدوات إلا إذا سمحت بها في تفضيلات ملفات الارتباط. وعندها قد تُرسل إلى Google الصفحات التي تزورها والمنتجات التي تشاهدها وعمليات بحثك في الموقع. للتفاصيل راجع [سياسة ملفات الارتباط](/cerez-politikasi).

## الاستضافة
يُستضاف الموقع وقاعدة بياناته لدى مزوّدَي الخدمة Vercel وNeon، وقد تكون خوادمهما خارج تركيا. ولأمان الموقع وتشغيله قد يحتفظ هذان المزوّدان بسجلات وصول تقنية مثل عناوين IP للمدد الخاصة بهما.

## حقوقك والتواصل
يمكنك أن تسأل عن المعلومات التي نحتفظ بها عنك وأن تطلب تصحيحها أو حذفها.

{unvan}، {adres}. البريد: {eposta}`) },
  { slug: "cerez-politikasi", kind: "yasal", review: false, title: L("Çerez Politikası", "Cookie Policy", "Политика cookie", "سياسة ملفات الارتباط"), body: L(
`Bu sayfa, sitenin tarayıcınızda neleri sakladığını ve hangilerini sizin seçtiğinizi açıklar.

## Zorunlu kayıtlar
Bunlar sitenin çalışması için gereklidir, reklam ya da takip için kullanılmaz:

- **Sipariş listesi:** Eklediğiniz ürünler, renk, beden ve adetler. Siz silene kadar durur.
- **Çerez tercihi:** Analitik ve pazarlama için verdiğiniz karar. Siz değiştirene ya da silene kadar durur.
- **Dil çerezi (dil):** Dil değiştirdiğinizde seçiminizi hatırlar. 1 yıl durur.
- **Son aramalar:** Son 6 aramanız. Arama panelinden istediğiniz an silebilirsiniz.

## Analitik çerezler
Yalnızca izin verirseniz yüklenir. Google Analytics, sayfaların nasıl kullanıldığını ölçmek için adı “_ga” ile başlayan çerezler kullanır. Google bu çerezleri 2 yıla kadar saklayabilir.

## Pazarlama çerezleri
Yalnızca izin verirseniz yüklenir. Google etiketleri, reklamların sonucunu ölçmek için kullanılabilir.

## Google Haritalar
İletişim sayfasındaki harita Google’dan gelir ve çerez tercihinizden bağımsız olarak yüklenir. Google bu sırada kendi çerezlerini kullanabilir. Bunu istemezseniz tarayıcınızda üçüncü taraf çerezlerini engelleyebilirsiniz. Adresimiz aynı sayfada yazılı olarak da yer alır.

## Tercihinizi değiştirme
Kararınızı sayfanın altındaki “Çerez tercihleri” bağlantısından istediğiniz an değiştirebilirsiniz. Tarayıcınızın ayarlarından site verilerini sildiğinizde sipariş listeniz ve son aramalarınız da silinir.

Diğer bilgiler için [Gizlilik Politikası](/gizlilik-politikasi) sayfasına bakın.`,
`This page explains what the site stores in your browser and which parts you choose.

## Essential storage
These are needed for the site to work and are not used for advertising or tracking:

- **Order list:** The products, colours, sizes and quantities you add. Kept until you delete it.
- **Cookie choice:** Your decision on analytics and marketing. Kept until you change or delete it.
- **Language cookie (dil):** Remembers your choice when you change the language. Kept for 1 year.
- **Recent searches:** Your last 6 searches. You can delete them at any time in the search panel.

## Analytics cookies
Loaded only if you allow them. Google Analytics uses cookies whose names begin with “_ga” to measure how pages are used. Google may keep these cookies for up to 2 years.

## Marketing cookies
Loaded only if you allow them. Google tags may be used to measure the results of advertising.

## Google Maps
The map on the contact page comes from Google and loads regardless of your cookie choice. Google may use its own cookies when it does. If you do not want this, you can block third-party cookies in your browser. Our address is also written on the same page.

## Changing your choice
You can change your decision at any time with the “Cookie preferences” link at the bottom of the page. If you clear the site data in your browser settings, your order list and recent searches are deleted too.

For other information, see the [Privacy Policy](/gizlilik-politikasi).`,
`На этой странице описано, что сайт хранит в вашем браузере и что из этого выбираете вы.

## Необходимые данные
Они нужны для работы сайта и не используются для рекламы или отслеживания:

- **Список заказа:** добавленные товары, цвета, размеры и количество. Хранится, пока вы его не удалите.
- **Выбор cookie:** ваше решение об аналитике и маркетинге. Хранится, пока вы его не измените или не удалите.
- **Cookie языка (dil):** запоминает выбор при смене языка. Хранится 1 год.
- **Недавние запросы:** последние 6 запросов. Их можно удалить в любой момент в панели поиска.

## Аналитические cookie
Загружаются только с вашего согласия. Google Analytics использует cookie, имена которых начинаются с «_ga», чтобы измерять использование страниц. Google может хранить их до 2 лет.

## Маркетинговые cookie
Загружаются только с вашего согласия. Теги Google могут использоваться для измерения результатов рекламы.

## Google Карты
Карта на странице контактов поступает от Google и загружается независимо от вашего выбора cookie. При этом Google может использовать собственные cookie. Если вы этого не хотите, заблокируйте сторонние cookie в браузере. Наш адрес также указан текстом на той же странице.

## Как изменить выбор
Изменить решение можно в любой момент по ссылке «Настройки cookie» внизу страницы. Если вы удалите данные сайта в настройках браузера, список заказа и недавние запросы тоже удалятся.

Другие сведения приведены на странице [Политика конфиденциальности](/gizlilik-politikasi).`,
`توضح هذه الصفحة ما يخزّنه الموقع في متصفحك وما الذي تختاره أنت.

## التخزين الضروري
هذه البيانات لازمة لعمل الموقع ولا تُستخدم للإعلان أو التتبع:

- **قائمة الطلب:** المنتجات والألوان والمقاسات والكميات التي تضيفها. تبقى حتى تحذفها.
- **اختيار ملفات الارتباط:** قرارك بشأن التحليلات والتسويق. يبقى حتى تغيّره أو تحذفه.
- **ملف ارتباط اللغة (dil):** يتذكر اختيارك عند تغيير اللغة. يبقى سنة واحدة.
- **عمليات البحث الأخيرة:** آخر 6 عمليات بحث. يمكنك حذفها في أي وقت من لوحة البحث.

## ملفات التحليلات
لا تُحمّل إلا إذا سمحت بها. يستخدم Google Analytics ملفات ارتباط يبدأ اسمها بـ «_ga» لقياس كيفية استخدام الصفحات، وقد تحتفظ بها Google مدة تصل إلى سنتين.

## ملفات التسويق
لا تُحمّل إلا إذا سمحت بها. قد تُستخدم علامات Google لقياس نتائج الإعلانات.

## خرائط Google
تأتي الخريطة في صفحة الاتصال من Google وتُحمّل بغض النظر عن اختيارك لملفات الارتباط، وقد تستخدم Google حينها ملفات ارتباط خاصة بها. إذا لم ترغب في ذلك يمكنك حظر ملفات ارتباط الجهات الخارجية في متصفحك. عنواننا مكتوب أيضًا في الصفحة نفسها.

## تغيير اختيارك
يمكنك تغيير قرارك في أي وقت من رابط «تفضيلات ملفات الارتباط» أسفل الصفحة. وإذا مسحت بيانات الموقع من إعدادات المتصفح تُحذف أيضًا قائمة طلبك وعمليات بحثك الأخيرة.

لمعلومات أخرى راجع [سياسة الخصوصية](/gizlilik-politikasi).`) },
  { slug: "kvkk-aydinlatma-metni", kind: "yasal", review: true, title: L("KVKK Aydınlatma Metni", "Data Protection Notice (KVKK)", "Уведомление о защите данных (KVKK)", "إشعار حماية البيانات (KVKK)"), body: L(
`Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu’nun (KVKK) 10. maddesi uyarınca sizi bilgilendirmek için hazırlanmıştır.

## Veri sorumlusu
{unvan}, {adres}. E-posta: {eposta}

## Hangi verileri işliyoruz?
- **Kimlik ve iletişim:** Ad soyad, telefon, e-posta, ülke, şehir ve teslimat adresi.
- **İşletme:** İşletme adı, vergi dairesi ve vergi numarası.
- **Sipariş ve ödeme takibi:** Sipariş ettiğiniz ürünler, tutarlar, ödeme tarihi ve yöntemi, kargo bilgisi. Kart bilgisi istemeyiz ve saklamayız.
- **Görüşme:** Talebinizle ilgili yazışmalar ve notlar.
- **Site kullanımı:** Ziyaret istatistikleri ve izin verirseniz analitik ya da pazarlama çerezleri. Ayrıntılar [Gizlilik Politikası](/gizlilik-politikasi) ve [Çerez Politikası](/cerez-politikasi) sayfalarındadır.

Bu bilgilerin hepsini istemeyiz; yalnızca talebiniz için gerekenleri kaydederiz.

## Hangi amaçla işliyoruz?
- Sorularınızı yanıtlamak, fiyat ve stok bilgisi vermek
- Siparişinizi hazırlamak, teslim etmek ve ödemesini takip etmek
- İade ve değişim taleplerini sonuçlandırmak
- Fatura ve muhasebe gibi yasal yükümlülükleri yerine getirmek
- Sitenin güvenliğini sağlamak ve siteyi geliştirmek

## Nasıl topluyoruz ve hukuki sebep nedir?
Verileri WhatsApp, Telegram, telefon ve e-posta ile bize yazdığınızda ve siteyi kullandığınızda, elektronik ortamda topluyoruz. Dayandığımız hukuki sebepler şunlardır:

- **Sözleşme (KVKK m. 5/2-c):** Teklif, sipariş, teslimat ve iade işlemleri.
- **Hukuki yükümlülük (m. 5/2-ç):** Fatura ve muhasebe kayıtları.
- **Bir hakkın korunması (m. 5/2-e):** Olası uyuşmazlıklarda kayıtların kullanılması.
- **Meşru menfaat (m. 5/2-f):** Müşteri ilişkilerinin yürütülmesi, site güvenliği ve ziyaret istatistikleri.
- **Açık rıza (m. 5/1):** Analitik ve pazarlama çerezleri. Rızanızı istediğiniz an geri alabilirsiniz.

## Kimlere aktarıyoruz?
Verileri satmayız. Yalnızca işin gerektirdiği kadarını şu taraflarla paylaşırız:

- Teslimat için kargo ve nakliye firmaları
- Fatura ve muhasebe için mali müşavir
- Sitenin ve kayıtların barındırılması için Vercel ve Neon
- Yazışmalar için kullandığınız uygulamanın sağlayıcısı, örneğin WhatsApp
- İzin verirseniz ölçüm için Google
- Kanunen yetkili kamu kurumları

Vercel, Neon, WhatsApp ve Google yurt dışında sunucu kullanabilir. Bu nedenle verileriniz, KVKK’nın 9. maddesi kapsamında yurt dışına aktarılabilir.

## Ne kadar süre saklıyoruz?
Verileri, işlendikleri amaç için gereken süre ve ilgili mevzuatın öngördüğü süre boyunca saklarız. Süre dolduğunda siler, yok eder ya da anonim hâle getiririz.

## Haklarınız
KVKK’nın 11. maddesine göre şunları isteyebilirsiniz:

- Verilerinizin işlenip işlenmediğini öğrenmek ve bilgi almak
- İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenmek
- Yurt içinde ya da yurt dışında aktarıldığı kişileri bilmek
- Eksik ya da yanlış verilerin düzeltilmesini istemek
- Şartları oluştuğunda verilerin silinmesini ya da yok edilmesini istemek
- Düzeltme ve silme işleminin, verilerin aktarıldığı kişilere bildirilmesini istemek
- Yalnızca otomatik sistemlerle yapılan analiz sonucu aleyhinize çıkan bir sonuca itiraz etmek
- Kanuna aykırı işleme nedeniyle uğradığınız zararın giderilmesini istemek

## Nasıl başvurursunuz?
Başvurunuzu {eposta} adresine e-postayla ya da yukarıdaki adrese yazılı olarak gönderebilirsiniz. Adınızı, iletişim bilginizi ve talebinizi yazmanız yeterlidir; kimliğinizi doğrulamak için ek bilgi isteyebiliriz. Başvurunuzu en geç 30 gün içinde yanıtlarız. Yanıtı yeterli bulmazsanız Kişisel Verileri Koruma Kurulu’na şikâyette bulunabilirsiniz.`,
`This notice informs you in line with Article 10 of Turkish Law No. 6698 on the Protection of Personal Data (KVKK).

## Data controller
{unvan}, {adres}. Email: {eposta}

## What data do we process?
- **Identity and contact:** Full name, phone, email, country, city and delivery address.
- **Business:** Business name, tax office and tax number.
- **Order and payment tracking:** Products you order, amounts, payment date and method, delivery details. We do not ask for or store card details.
- **Conversations:** Messages and notes about your request.
- **Site use:** Visit statistics and, if you allow them, analytics or marketing cookies. Details are in the [Privacy Policy](/gizlilik-politikasi) and the [Cookie Policy](/cerez-politikasi).

We do not ask for all of this information; we record only what your request requires.

## Why do we process it?
- To answer your questions and give price and stock information
- To prepare and deliver your order and track its payment
- To settle return and exchange requests
- To meet legal obligations such as invoicing and accounting
- To keep the site secure and improve it

## How do we collect it and on what legal basis?
We collect data electronically when you write to us by WhatsApp, Telegram, phone or email and when you use the site. We rely on the following legal bases:

- **Contract (KVKK Art. 5/2-c):** Quotes, orders, delivery and returns.
- **Legal obligation (Art. 5/2-ç):** Invoices and accounting records.
- **Protection of a right (Art. 5/2-e):** Use of records in possible disputes.
- **Legitimate interest (Art. 5/2-f):** Managing customer relations, site security and visit statistics.
- **Explicit consent (Art. 5/1):** Analytics and marketing cookies. You can withdraw your consent at any time.

## Who do we share it with?
We do not sell data. We share only as much as the work requires with:

- Courier and freight companies, for delivery
- Our accountant, for invoicing and accounting
- Vercel and Neon, for hosting the site and records
- The provider of the app you use to write to us, such as WhatsApp
- Google, for measurement, if you allow it
- Public authorities entitled by law

Vercel, Neon, WhatsApp and Google may use servers outside Türkiye. Your data may therefore be transferred abroad under Article 9 of the KVKK.

## How long do we keep it?
We keep data for as long as its purpose requires and for the periods set by the relevant legislation. When the period ends, we delete, destroy or anonymise it.

## Your rights
Under Article 11 of the KVKK you can:

- Learn whether your data is processed and request information about it
- Learn the purpose of processing and whether the data is used accordingly
- Know the parties in Türkiye or abroad to whom it is transferred
- Ask for incomplete or incorrect data to be corrected
- Ask for data to be deleted or destroyed when the conditions are met
- Ask for corrections and deletions to be notified to the parties who received the data
- Object to a result against you that arises solely from automated analysis
- Claim compensation for damage caused by unlawful processing

## How do you apply?
Send your request by email to {eposta} or in writing to the address above. Your name, contact details and request are enough; we may ask for further information to verify your identity. We reply within 30 days at the latest. If you find the reply insufficient, you can complain to the Turkish Personal Data Protection Board.`,
`Это уведомление подготовлено в соответствии со статьёй 10 Закона Турции № 6698 о защите персональных данных (KVKK).

## Оператор данных
{unvan}, {adres}. Эл. почта: {eposta}

## Какие данные мы обрабатываем?
- **Личные и контактные данные:** имя и фамилия, телефон, эл. почта, страна, город и адрес доставки.
- **Компания:** название, налоговая инспекция и налоговый номер.
- **Заказы и учёт оплаты:** заказанные товары, суммы, дата и способ оплаты, данные доставки. Данные карт мы не запрашиваем и не храним.
- **Переписка:** сообщения и заметки по вашему запросу.
- **Использование сайта:** статистика посещений и, с вашего согласия, аналитические или маркетинговые cookie. Подробнее: [Политика конфиденциальности](/gizlilik-politikasi) и [Политика cookie](/cerez-politikasi).

Мы не запрашиваем все эти сведения; записываем только то, что нужно для вашего запроса.

## С какой целью?
- Отвечать на вопросы, сообщать цены и наличие
- Готовить и доставлять заказ, вести учёт его оплаты
- Рассматривать запросы на возврат и обмен
- Выполнять требования закона, например по счетам и бухгалтерии
- Обеспечивать безопасность сайта и улучшать его

## Как мы собираем данные и на каком основании?
Мы собираем данные в электронном виде, когда вы пишете нам в WhatsApp, Telegram, по телефону или почте и когда пользуетесь сайтом. Правовые основания:

- **Договор (KVKK, ст. 5/2-c):** предложения, заказы, доставка и возврат.
- **Требование закона (ст. 5/2-ç):** счета и бухгалтерские записи.
- **Защита права (ст. 5/2-e):** использование записей при возможных спорах.
- **Законный интерес (ст. 5/2-f):** работа с клиентами, безопасность сайта и статистика посещений.
- **Явное согласие (ст. 5/1):** аналитические и маркетинговые cookie. Согласие можно отозвать в любой момент.

## Кому мы передаём данные?
Мы не продаём данные. В объёме, необходимом для работы, мы передаём их:

- Курьерским и транспортным компаниям для доставки
- Бухгалтеру для счетов и учёта
- Vercel и Neon для размещения сайта и записей
- Поставщику приложения, через которое вы пишете, например WhatsApp
- Google для измерений, если вы дали согласие
- Государственным органам, уполномоченным законом

Vercel, Neon, WhatsApp и Google могут использовать серверы за пределами Турции. Поэтому ваши данные могут передаваться за границу в рамках статьи 9 KVKK.

## Как долго мы храним данные?
Мы храним данные столько, сколько требует цель обработки и соответствующее законодательство. По истечении срока мы удаляем, уничтожаем или обезличиваем их.

## Ваши права
Согласно статье 11 KVKK вы можете:

- Узнать, обрабатываются ли ваши данные, и получить сведения о них
- Узнать цель обработки и используются ли данные по назначению
- Знать, кому в Турции или за рубежом они переданы
- Требовать исправления неполных или неверных данных
- Требовать удаления или уничтожения данных при наличии условий
- Требовать, чтобы об исправлении и удалении сообщили получателям данных
- Возразить против неблагоприятного для вас результата исключительно автоматического анализа
- Требовать возмещения ущерба от незаконной обработки

## Как подать обращение?
Отправьте обращение на {eposta} или письменно по указанному выше адресу. Достаточно указать имя, контакты и суть запроса; для подтверждения личности мы можем попросить дополнительные сведения. Мы ответим не позднее чем через 30 дней. Если ответ вас не устроит, вы можете подать жалобу в Совет по защите персональных данных Турции.`,
`أُعدّ هذا الإشعار لإعلامك وفقًا للمادة 10 من القانون التركي رقم 6698 لحماية البيانات الشخصية (KVKK).

## المسؤول عن البيانات
{unvan}، {adres}. البريد: {eposta}

## ما البيانات التي نعالجها؟
- **الهوية والاتصال:** الاسم الكامل والهاتف والبريد والبلد والمدينة وعنوان التسليم.
- **العمل:** اسم النشاط التجاري ودائرة الضرائب والرقم الضريبي.
- **متابعة الطلب والدفع:** المنتجات التي تطلبها والمبالغ وتاريخ الدفع وطريقته ومعلومات الشحن. لا نطلب بيانات البطاقات ولا نخزنها.
- **المراسلات:** الرسائل والملاحظات المتعلقة بطلبك.
- **استخدام الموقع:** إحصاءات الزيارة، وملفات التحليلات أو التسويق إذا سمحت بها. التفاصيل في [سياسة الخصوصية](/gizlilik-politikasi) و[سياسة ملفات الارتباط](/cerez-politikasi).

لا نطلب كل هذه المعلومات، بل نسجّل ما يلزم لطلبك فقط.

## لماذا نعالجها؟
- الرد على أسئلتك وتقديم معلومات السعر والمخزون
- تجهيز طلبك وتسليمه ومتابعة دفعه
- البتّ في طلبات الإرجاع والاستبدال
- الوفاء بالالتزامات القانونية مثل الفواتير والمحاسبة
- حماية الموقع وتطويره

## كيف نجمعها وما الأساس القانوني؟
نجمع البيانات إلكترونيًا عندما تراسلنا عبر واتساب أو تيليغرام أو الهاتف أو البريد وعندما تستخدم الموقع. ونستند إلى الأسس القانونية التالية:

- **العقد (المادة 5/2-c من KVKK):** العروض والطلبات والتسليم والإرجاع.
- **الالتزام القانوني (المادة 5/2-ç):** الفواتير وسجلات المحاسبة.
- **حماية حق (المادة 5/2-e):** استخدام السجلات في النزاعات المحتملة.
- **المصلحة المشروعة (المادة 5/2-f):** إدارة علاقات العملاء وأمان الموقع وإحصاءات الزيارة.
- **الموافقة الصريحة (المادة 5/1):** ملفات التحليلات والتسويق. يمكنك سحب موافقتك في أي وقت.

## مع من نشاركها؟
لا نبيع البيانات. نشارك القدر اللازم للعمل فقط مع:

- شركات الشحن والنقل من أجل التسليم
- المحاسب من أجل الفواتير والمحاسبة
- Vercel وNeon لاستضافة الموقع والسجلات
- مزوّد التطبيق الذي تراسلنا عبره مثل واتساب
- Google من أجل القياس إذا سمحت بذلك
- الجهات الرسمية المخوّلة قانونًا

قد تستخدم Vercel وNeon وواتساب وGoogle خوادم خارج تركيا، ولذلك قد تُنقل بياناتك إلى الخارج في إطار المادة 9 من KVKK.

## كم نحتفظ بها؟
نحتفظ بالبيانات للمدة التي يتطلبها الغرض من معالجتها والمدد التي تحددها التشريعات ذات الصلة. وعند انتهاء المدة نحذفها أو نتلفها أو نجعلها مجهولة الهوية.

## حقوقك
وفقًا للمادة 11 من KVKK يمكنك:

- معرفة ما إذا كانت بياناتك تُعالج وطلب معلومات عنها
- معرفة الغرض من المعالجة وهل تُستخدم وفقًا له
- معرفة الجهات التي نُقلت إليها داخل تركيا أو خارجها
- طلب تصحيح البيانات الناقصة أو الخاطئة
- طلب حذف البيانات أو إتلافها عند توفر الشروط
- طلب إبلاغ الجهات التي نُقلت إليها البيانات بالتصحيح والحذف
- الاعتراض على نتيجة ضدك ناشئة عن تحليل آلي بحت
- طلب التعويض عن الضرر الناتج عن معالجة مخالفة للقانون

## كيف تقدّم طلبك؟
أرسل طلبك بالبريد الإلكتروني إلى {eposta} أو كتابيًا إلى العنوان أعلاه. يكفي أن تكتب اسمك وبيانات اتصالك وطلبك، وقد نطلب معلومات إضافية للتحقق من هويتك. نرد خلال 30 يومًا على الأكثر. وإذا لم تجد الرد كافيًا يمكنك تقديم شكوى إلى هيئة حماية البيانات الشخصية التركية.`) },
];
