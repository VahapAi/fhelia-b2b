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
`Kadın ve erkek giyim modellerimiz sezonluk koleksiyonlar hâlinde hazırlanır ve kataloğa eklenir.

## Bedenler
Her modelin bedenleri ürün sayfasında yazar. Hangi bedenden kaç adet alacağınızı siz belirlersiniz.

## Kapasite ve süre
Üretim kapasitesi ve teslim süreleri doğrulandığında bu sayfada yayımlanacak. Güncel bilgi için satış temsilcimize yazın.`,
`Our women's and men's styles are developed as seasonal collections and added to the catalogue.

## Sizes
Each product page lists the sizes of that style. You decide how many pieces of each size to order.

## Capacity and lead times
Production capacity and lead times will be published here once verified. Please message our sales team for current information.`,
`Женские и мужские модели разрабатываются сезонными коллекциями и добавляются в каталог.

## Размеры
Размеры модели указаны на странице товара. Количество по каждому размеру выбираете вы.

## Мощность и сроки
Данные о мощности и сроках производства появятся здесь после проверки. Актуальную информацию уточняйте у менеджера.`,
`تُطوَّر موديلاتنا النسائية والرجالية ضمن مجموعات موسمية وتُضاف إلى الكتالوج.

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
  { slug: "gizlilik-politikasi", kind: "yasal", review: true, title: L("Gizlilik Politikası", "Privacy Policy", "Политика конфиденциальности", "سياسة الخصوصية"), body: L(
`Bu metin, sitemizi kullandığınızda hangi bilgilerin işlendiğini açıklar.

## Sipariş listesi
Listeniz tarayıcınızda saklanır. Paylaşım bağlantısı oluşturursanız listedeki ürünler sunucumuza kaydedilir ve 90 gün sonra bağlantı kapanır. Listeye ad ya da telefon eklenmez.

## Ziyaret istatistikleri
Hangi ürünlerin görüntülendiğini, ülkeyi, dili ve geldiğiniz siteyi sayarız. IP adresinizi saklamayız; ziyaretçileri ayırmak için her gün değişen bir özet kullanırız.

## Google araçları
Google Analytics yalnızca çerez tercihlerinde izin verirseniz çalışır.

## WhatsApp ve Telegram
Bu bağlantılara dokunduğunuzda ilgili uygulamanın gizlilik koşulları geçerli olur.

## Bize ulaşın
{unvan}, {adres}. E-posta: {eposta}`,
`This text explains what information is processed when you use our site.

## Order list
Your list is stored in your browser. If you create a share link, the products in the list are saved on our server and the link closes after 90 days. No name or phone number is added to the list.

## Visit statistics
We count which products are viewed, the country, the language and the referring site. We do not store your IP address; visitors are told apart with a digest that changes every day.

## Google tools
Google Analytics runs only if you allow it in the cookie preferences.

## WhatsApp and Telegram
When you tap these links, the privacy terms of those apps apply.

## Contact us
{unvan}, {adres}. Email: {eposta}`,
`Здесь описано, какие данные обрабатываются при использовании сайта.

## Список заказа
Список хранится в вашем браузере. Если вы создаёте ссылку, товары из списка сохраняются на сервере, а ссылка закрывается через 90 дней. Имя и телефон не добавляются.

## Статистика посещений
Мы считаем просмотры товаров, страну, язык и сайт перехода. IP-адрес не хранится; посетители различаются по ежедневно меняющемуся хешу.

## Инструменты Google
Google Analytics работает только с вашего согласия в настройках cookie.

## WhatsApp и Telegram
При переходе по этим ссылкам действуют условия соответствующих приложений.

## Контакты
{unvan}, {adres}. Эл. почта: {eposta}`,
`يوضح هذا النص المعلومات التي تُعالج عند استخدام موقعنا.

## قائمة الطلب
تُحفظ قائمتك في متصفحك. إذا أنشأت رابط مشاركة تُحفظ المنتجات على خادمنا ويُغلق الرابط بعد 90 يومًا. لا يُضاف اسم أو هاتف إلى القائمة.

## إحصاءات الزيارة
نحصي المنتجات المشاهدة والبلد واللغة والموقع المُحيل. لا نخزن عنوان IP، ونميّز الزوار ببصمة تتغير يوميًا.

## أدوات Google
يعمل Google Analytics فقط إذا سمحت بذلك في تفضيلات ملفات الارتباط.

## واتساب وتيليغرام
عند فتح هذه الروابط تسري شروط خصوصية التطبيق المعني.

## تواصل معنا
{unvan}، {adres}. البريد: {eposta}`) },
  { slug: "cerez-politikasi", kind: "yasal", review: true, title: L("Çerez Politikası", "Cookie Policy", "Политика cookie", "سياسة ملفات الارتباط"), body: L(
`## Zorunlu kayıtlar
Sipariş listeniz ve çerez tercihiniz tarayıcınızda saklanır. Site bunlar olmadan doğru çalışmaz.

## Analitik
İzin verirseniz Google Analytics, sayfaların nasıl kullanıldığını ölçer.

## Pazarlama
İzin verirseniz Google etiketleri reklamların sonucunu ölçmek için kullanılabilir.

Tercihinizi sayfanın altındaki "Çerez tercihleri" bağlantısından istediğiniz an değiştirebilirsiniz.`,
`## Essential storage
Your order list and cookie choice are stored in your browser. The site does not work properly without them.

## Analytics
If you allow it, Google Analytics measures how pages are used.

## Marketing
If you allow it, Google tags may be used to measure the results of advertising.

You can change your choice at any time with the "Cookie preferences" link at the bottom of the page.`,
`## Необходимые данные
Список заказа и выбор cookie хранятся в браузере. Без них сайт не работает правильно.

## Аналитика
С вашего согласия Google Analytics измеряет использование страниц.

## Маркетинг
С вашего согласия теги Google могут измерять результаты рекламы.

Изменить выбор можно в любой момент по ссылке «Настройки cookie» внизу страницы.`,
`## التخزين الضروري
تُحفظ قائمة طلبك واختيارك لملفات الارتباط في متصفحك، ولا يعمل الموقع جيدًا بدونها.

## التحليلات
إذا سمحت، يقيس Google Analytics كيفية استخدام الصفحات.

## التسويق
إذا سمحت، قد تُستخدم علامات Google لقياس نتائج الإعلانات.

يمكنك تغيير اختيارك في أي وقت من رابط "تفضيلات ملفات الارتباط" أسفل الصفحة.`) },
  { slug: "kvkk-aydinlatma-metni", kind: "yasal", review: true, title: L("KVKK Aydınlatma Metni", "Data Protection Notice (KVKK)", "Уведомление о защите данных (KVKK)", "إشعار حماية البيانات (KVKK)"), body: L(
`6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca veri sorumlusu {unvan}'dır.

## İşlenen veriler ve amaç
WhatsApp, telefon ya da e-posta ile yazdığınızda paylaştığınız ad, iletişim, işletme ve sipariş bilgileri; talebinizi yanıtlamak, sipariş ve teslimat sürecini yürütmek için işlenir.

## Hukuki sebep
Sözleşmenin kurulması ve ifası, hukuki yükümlülükler ve meşru menfaat. Analitik ve pazarlama çerezleri açık rızanıza dayanır.

## Aktarım
Veriler; kargo, muhasebe ve barındırma hizmeti sağlayıcılarıyla, işin gerektirdiği kadar paylaşılır.

## Haklarınız
Kanunun 11. maddesindeki haklarınız için {eposta} adresine ya da {adres} adresine başvurabilirsiniz.`,
`Under Turkish Law No. 6698 on the Protection of Personal Data, the data controller is {unvan}.

## Data and purpose
When you write to us by WhatsApp, phone or email, the name, contact, business and order details you share are processed to answer your request and to handle the order and delivery.

## Legal basis
Forming and performing a contract, legal obligations and legitimate interest. Analytics and marketing cookies rely on your consent.

## Sharing
Data is shared with delivery, accounting and hosting providers only as far as the work requires.

## Your rights
To use your rights under Article 11 of the law, write to {eposta} or {adres}.`,
`Согласно закону Турции № 6698 о защите персональных данных оператором данных является {unvan}.

## Данные и цель
Имя, контакты, сведения о компании и заказе, которые вы сообщаете в WhatsApp, по телефону или почте, обрабатываются для ответа, оформления и доставки заказа.

## Правовое основание
Заключение и исполнение договора, требования закона, законный интерес. Аналитические и маркетинговые cookie основаны на согласии.

## Передача
Данные передаются службам доставки, бухгалтерии и хостинга только в необходимом объёме.

## Ваши права
Чтобы воспользоваться правами по статье 11 закона, напишите на {eposta} или по адресу {adres}.`,
`وفقًا للقانون التركي رقم 6698 لحماية البيانات الشخصية، المسؤول عن البيانات هو {unvan}.

## البيانات والغرض
تُعالج بيانات الاسم والاتصال والعمل والطلب التي تشاركها عبر واتساب أو الهاتف أو البريد للرد عليك وتنفيذ الطلب والتسليم.

## الأساس القانوني
إبرام العقد وتنفيذه، والالتزامات القانونية، والمصلحة المشروعة. تعتمد ملفات التحليلات والتسويق على موافقتك.

## المشاركة
تُشارك البيانات مع مزودي الشحن والمحاسبة والاستضافة بالقدر اللازم فقط.

## حقوقك
لممارسة حقوقك بموجب المادة 11 راسل {eposta} أو {adres}.`) },
];
