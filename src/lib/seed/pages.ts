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
  { slug: "uretim", kind: "kurumsal", review: false, title: L("Üretim", "Production", "Производство", "الإنتاج"), body: L(
`## Üretimden mağazanıza
{marka}, kadın giyim koleksiyonlarını üretir ve mağazalara, butiklere ve online satıcılara doğrudan toptan sunar.

Her modelde üç şeye bakarız: rahat bir kumaş, modern bir kalıp ve kolay kombinlenen bir renk.

## Bir modeli hazırlarken neye önem veriyoruz?
Modellerimiz sezonluk koleksiyonlar hâlinde hazırlanır ve kataloğa eklenir.

### Kumaş
Cildin nefes almasını sağlayan, gün boyu konfor sunan %100 pamuk ve pamuklu kumaşları titizlikle seçiyoruz. Bir modelin kumaş içeriğini satış temsilcimize sorabilirsiniz.

### Kalıp
Oversize crop tişörtlerden vücuda iyi oturan taytlara kadar, rahat ve modern kalıplarla çalışıyoruz. Her modelin bedenleri ürün sayfasında yazar.

### Renk
Ekru, taş rengi ve siyah gibi zamansız renkler birbiriyle kolayca kombinlenir. Modelin renklerini ürün sayfasında tek tek görebilirsiniz.

## Siparişiniz nasıl ilerler?
Adetleri siz belirlersiniz, ayrıntıları birlikte netleştiririz.

### 1. Modelleri seçin
Renk ve bedenlere göre istediğiniz adetleri yazın, sipariş listenize ekleyin.

### 2. WhatsApp’tan gönderin
Satış temsilcimiz fiyat, stok ve teslimat bilgisini size yazılı olarak iletir.

### 3. Onaylayın
Sipariş karşılıklı onayla kesinleşir.

## Teslim süresi ve yüksek adetler
Teslim süresi ve yüksek adetli siparişler için satış temsilcimizle WhatsApp üzerinden görüşün. İlgilendiğiniz modelleri, adetleri ve ürünlere ne zaman ihtiyacınız olduğunu yazın; size uygun bilgiyi iletelim.`,
`## From production to your store
{marka} produces women’s clothing collections and supplies them wholesale, directly to stores, boutiques and online sellers.

We look for three things in every style: a comfortable fabric, a modern cut and a colour that is easy to combine.

## What matters to us when we prepare a style
Our styles are prepared as seasonal collections and added to the catalogue.

### Fabric
We carefully choose 100% cotton and cotton-blend fabrics that let the skin breathe and stay comfortable all day. You can ask our sales representative about the fabric content of a style.

### Cut
From oversized crop T-shirts to well-fitting leggings, we work with comfortable, modern cuts. The sizes of each style are listed on its product page.

### Colour
Timeless colours such as ecru, stone and black combine easily with each other. You can see each colour of a style on its product page.

## How your order moves forward
You decide the quantities, and we settle the details together.

### 1. Choose your styles
Enter the quantities you want by colour and size and add them to your order list.

### 2. Send it on WhatsApp
Our sales representative sends you the price, stock and delivery details in writing.

### 3. Confirm
An order is final once both sides agree.

## Lead times and large quantities
For lead times and large orders, contact our sales representative on WhatsApp. Tell us the styles, the quantities and when you need the goods, and we will send you the relevant details.`,
`## От производства до вашего магазина
{marka} производит коллекции женской одежды и поставляет их оптом напрямую магазинам, бутикам и онлайн-продавцам.

В каждой модели нам важны три вещи: комфортная ткань, современный крой и цвет, который легко сочетать.

## На что мы обращаем внимание при подготовке модели
Наши модели готовятся сезонными коллекциями и добавляются в каталог.

### Ткань
Мы тщательно выбираем ткани из 100% хлопка и с содержанием хлопка: кожа дышит, а комфорт сохраняется весь день. Состав ткани модели можно уточнить у нашего менеджера.

### Крой
От свободных укороченных футболок до хорошо сидящих леггинсов: мы работаем с удобным и современным кроем. Размеры каждой модели указаны на странице товара.

### Цвет
Вневременные цвета, такие как экрю, каменный и чёрный, легко сочетаются друг с другом. Все цвета модели показаны на странице товара.

## Как проходит ваш заказ
Количество выбираете вы, детали уточняем вместе.

### 1. Выберите модели
Укажите нужное количество по цветам и размерам и добавьте в список заказа.

### 2. Отправьте в WhatsApp
Наш менеджер письменно сообщит цену, наличие и условия доставки.

### 3. Подтвердите
Заказ оформляется после взаимного подтверждения.

## Сроки и большие партии
По срокам и большим заказам свяжитесь с нашим менеджером в WhatsApp. Напишите, какие модели, в каком количестве и к какому сроку вам нужны, и мы сообщим подробности.`,
`## من الإنتاج إلى متجرك
تنتج {marka} مجموعات الملابس النسائية وتقدمها بالجملة مباشرة إلى المتاجر والبوتيكات والبائعين عبر الإنترنت.

نبحث في كل موديل عن ثلاثة أشياء: قماش مريح وقصّة عصرية ولون يسهل تنسيقه.

## ما الذي يهمنا عند تجهيز الموديل؟
تُجهَّز موديلاتنا ضمن مجموعات موسمية وتُضاف إلى الكتالوج.

### القماش
نختار بعناية أقمشة القطن 100% والأقمشة القطنية التي تسمح للبشرة بالتنفس وتمنح الراحة طوال اليوم. يمكنك سؤال مندوب مبيعاتنا عن تركيبة قماش أي موديل.

### القصّة
من التيشيرتات القصيرة الواسعة إلى الليغنز المناسب للجسم، نعمل بقصّات مريحة وعصرية. مقاسات كل موديل مكتوبة في صفحة المنتج.

### اللون
الألوان الخالدة مثل البيج الفاتح ولون الحجر والأسود يسهل تنسيقها معًا. يمكنك رؤية ألوان الموديل واحدًا واحدًا في صفحة المنتج.

## كيف يسير طلبك؟
أنت تحدد الكميات، ونوضح التفاصيل معًا.

### 1. اختر الموديلات
اكتب الكميات التي تريدها حسب اللون والمقاس وأضفها إلى قائمة طلبك.

### 2. أرسلها عبر واتساب
يرسل إليك مندوب مبيعاتنا السعر والمخزون ومعلومات التسليم كتابيًا.

### 3. أكّد الطلب
يصبح الطلب نهائيًا بموافقة الطرفين.

## مدة التسليم والكميات الكبيرة
لمعرفة مدة التسليم وللطلبات الكبيرة تواصل مع مندوب مبيعاتنا عبر واتساب. اكتب الموديلات والكميات وموعد حاجتك إليها، وسنرسل إليك التفاصيل المناسبة.`) },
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
  { slug: "iade-ve-toptan-satis-kosullari", kind: "yasal", review: false, title: L("İade ve Toptan Satış Koşulları", "Returns and Wholesale Terms", "Возврат и условия опта", "الإرجاع وشروط البيع بالجملة"), body: L(
`Bu koşullar {unvan} ile toptan alım yapan işletmeler arasındaki satışlara uygulanır.

## İade ve değişim
İade ve değişim için satış temsilcimizle **WhatsApp üzerinden görüşmeniz gerekir**. Ürünleri göndermeden önce bize yazın; koşullar ve sonraki adımlar bu görüşmede size bildirilir.

Mesajınıza şunları ekleyin:

- İşletmenizin adı ve sipariş tarihi
- Ürün kodu, renk, beden ve adet
- İade ya da değişim nedeni
- Ürün kusurlu, eksik ya da yanlışsa fotoğrafı

## Kontrol ve ayıplı ürün
Teslim aldığınız ürünleri kontrol edin. Eksik, yanlış ya da kusurlu ürünleri fotoğrafıyla birlikte WhatsApp üzerinden satış temsilcimize bildirin.

## Sipariş ve fiyat
Sitedeki ürünler teklif niteliğinde değildir. Toptan fiyat, stok, ödeme ve teslimat koşulları için de satış temsilcimizle WhatsApp üzerinden görüşün. Bilgiler size yazılı iletilir; sipariş karşılıklı onayla kesinleşir.

## Satış birimi
Her bedenden istediğiniz adette sipariş verebilirsiniz. En az sipariş miktarı ürün sayfasında yazar.`,
`These terms apply to sales between {unvan} and businesses buying wholesale.

## Returns and exchanges
For returns and exchanges, you **need to contact our sales representative on WhatsApp**. Write to us before sending any goods back; the terms and next steps are given to you in that conversation.

Include in your message:

- Your business name and the order date
- Product code, colour, size and quantity
- The reason for the return or exchange
- Photos if the item is faulty, missing or wrong

## Inspection and faults
Check the goods when you receive them. Report missing, wrong or faulty items with photos to our sales representative on WhatsApp.

## Orders and prices
Products on this site are not a binding offer. For wholesale prices, stock, payment and delivery terms, also contact our sales representative on WhatsApp. The details are sent to you in writing, and an order is final once both sides agree.

## Selling unit
You can order any quantity of each size. The minimum order quantity is shown on the product page.`,
`Эти условия действуют для продаж между {unvan} и оптовыми покупателями.

## Возврат и обмен
По вопросам возврата и обмена **необходимо связаться с нашим менеджером в WhatsApp**. Напишите нам до отправки товара; условия и дальнейшие шаги вам сообщат в переписке.

Укажите в сообщении:

- Название компании и дату заказа
- Код товара, цвет, размер и количество
- Причину возврата или обмена
- Фотографии, если товар с браком, не тот или его не хватает

## Проверка и брак
Проверьте товар при получении. О недостаче, ошибке или браке сообщите нашему менеджеру в WhatsApp с фотографиями.

## Заказ и цена
Товары на сайте не являются офертой. Оптовые цены, наличие, условия оплаты и доставки также уточняйте у нашего менеджера в WhatsApp. Сведения сообщаются письменно; заказ оформляется после взаимного подтверждения.

## Единица продажи
Можно заказать любое количество каждого размера. Минимальный заказ указан на странице товара.`,
`تسري هذه الشروط على المبيعات بين {unvan} والشركات المشترية بالجملة.

## الإرجاع والاستبدال
للإرجاع والاستبدال **يجب التواصل مع مندوب مبيعاتنا عبر واتساب**. راسلنا قبل إرسال البضاعة، وستُبلّغ بالشروط والخطوات التالية في هذه المحادثة.

أضف إلى رسالتك:

- اسم نشاطك التجاري وتاريخ الطلب
- رمز المنتج واللون والمقاس والكمية
- سبب الإرجاع أو الاستبدال
- صورًا إذا كان المنتج معيبًا أو ناقصًا أو خاطئًا

## الفحص والعيوب
افحص البضاعة عند الاستلام، وأبلغ مندوب مبيعاتنا عبر واتساب بأي نقص أو خطأ أو عيب مع الصور.

## الطلب والسعر
المنتجات المعروضة ليست عرضًا ملزمًا. تواصل أيضًا مع مندوب مبيعاتنا عبر واتساب لمعرفة أسعار الجملة والمخزون وشروط الدفع والتسليم. تُرسل إليك المعلومات كتابيًا، ويصبح الطلب نهائيًا بموافقة الطرفين.

## وحدة البيع
يمكنك طلب أي كمية من كل مقاس. الحد الأدنى للطلب مكتوب في صفحة المنتج.`) },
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
  { slug: "kvkk-aydinlatma-metni", kind: "yasal", review: false, title: L("KVKK Aydınlatma Metni", "Data Protection Notice (KVKK)", "Уведомление о защите данных (KVKK)", "إشعار حماية البيانات (KVKK)"), body: L(
`Son Güncelleme: 29 Aralık 2026

Fhelia olarak kişisel verilerinizin güvenliğine en üst düzeyde hassasiyet gösteriyoruz. Toptan sipariş süreciniz boyunca bilgilerinizin nasıl korunduğunu ve işlendiğini bu sayfada şeffaf bir şekilde inceleyebilirsiniz.

## 1. Kişisel Verilerin Toplanması ve İşlenmesi
Bizimle WhatsApp, telefon veya e-posta yoluyla iletişime geçerken ya da sipariş verirken paylaştığınız ad, soyad, e-posta adresi, telefon numarası, teslimat adresi, işletme ve fatura bilgileri gibi bilgiler, yalnızca sizlere daha iyi hizmet sunabilmek, siparişlerinizi sorunsuz ulaştırmak, taleplerinize yanıt vermek ve yasal yükümlülüklerimizi yerine getirmek amacıyla toplanmaktadır. Bilgileriniz **6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK)** standartlarına uygun olarak işlenmekte ve muhafaza edilmektedir.

Bu işlemler, sözleşmenin kurulması ve ifası, hukuki yükümlülüklerimiz ve meşru menfaatimiz hukuki sebeplerine dayanır. Analitik ve pazarlama çerezleri ise yalnızca açık rızanızla kullanılır.

## 2. Ödeme ve Bilgi Güvenliği
Sitemizle kurduğunuz bağlantı SSL şifreleme teknolojisiyle korunmaktadır. Sitemizde ödeme alınmaz; kredi kartı ve banka kartı bilgileriniz istenmez ve hiçbir şekilde sunucularımızda saklanmaz. Kişisel bilgilerinizin yetkisiz erişimlere karşı korunması için güvenlik tedbirleri alınmıştır; müşteri kayıtlarına yalnızca yetkili çalışanlarımız erişebilir.

## 3. Çerez (Cookie) Politikası
İnternet sitemiz, dil tercihinizi hatırlamak ve izin verirseniz site trafiğini analiz etmek ve reklam sonuçlarını ölçmek amacıyla çerezleri (cookies) kullanır. Çerezler, cihazınıza zarar vermeyen küçük metin dosyalarıdır. Sayfanın altındaki “Çerez tercihleri” bağlantısından veya tarayıcı ayarlarınızdan çerez kullanımını dilediğiniz zaman sınırlandırabilirsiniz. Ayrıntılar [Çerez Politikası](/cerez-politikasi) sayfasındadır.

## 4. Üçüncü Taraflarla Bilgi Paylaşımı
Müşterilerimize ait kişisel bilgiler satılmaz. Yasal zorunluluklar ve resmi makamların usulüne uygun talepleri haricinde, yalnızca hizmetin gerektirdiği kadarı şu taraflarla paylaşılır:

- **Kargo ve lojistik firmaları:** Siparişinizin teslimatı aşamasında adres ve iletişim bilgileriniz.
- **Muhasebe hizmeti:** Fatura düzenlenmesi için gereken bilgiler.
- **Barındırma sağlayıcıları (Vercel ve Neon):** Sitenin ve kayıtların saklanması. Sunucuları yurt dışında olabilir.
- **Google:** İletişim sayfasındaki harita ve izin verirseniz site ölçümü.

WhatsApp üzerinden yazdığınızda ilgili uygulamanın kendi gizlilik koşulları da geçerlidir.

## 5. Veri Sorumlusu ve İletişim
Veri sorumlusu {unvan}’dır. KVKK’nın 11. maddesi uyarınca kişisel verilerinizle ilgili bilgi alma, güncelleme veya silme talepleriniz ile kanundaki diğer haklarınız için aşağıdaki iletişim kanallarımızdan bize dilediğiniz zaman ulaşabilirsiniz:

**Adres:** {adres}

**E-posta:** {eposta}`,
`Last updated: 29 December 2026

At Fhelia, we treat the security of your personal data with the utmost care. On this page you can see transparently how your information is protected and processed throughout your wholesale order.

## 1. Collection and Processing of Personal Data
Information you share when you contact us by WhatsApp, phone or email or place an order, such as your name, surname, email address, phone number, delivery address, business and invoice details, is collected only to serve you better, deliver your orders smoothly, respond to your requests and meet our legal obligations. Your information is processed and kept in line with the standards of **Turkish Law No. 6698 on the Protection of Personal Data (KVKK)**.

This processing is based on forming and performing a contract, our legal obligations and our legitimate interest. Analytics and marketing cookies are used only with your explicit consent.

## 2. Payment and Information Security
Your connection to our site is protected with SSL encryption technology. No payment is taken on our site; your credit and debit card details are not requested and are never stored on our servers. Security measures have been taken to protect your personal information against unauthorised access, and only our authorised staff can access customer records.

## 3. Cookie Policy
Our website uses cookies to remember your language choice and, if you allow it, to analyse site traffic and measure advertising results. Cookies are small text files that do not harm your device. You can limit the use of cookies at any time with the “Cookie preferences” link at the bottom of the page or in your browser settings. Details are in the [Cookie Policy](/cerez-politikasi).

## 4. Sharing Information with Third Parties
Our customers’ personal information is not sold. Apart from legal obligations and duly made requests from official authorities, only as much as the service requires is shared with:

- **Courier and logistics companies:** Your address and contact details at the delivery stage of your order.
- **Accounting service:** The information needed to issue invoices.
- **Hosting providers (Vercel and Neon):** Storage of the site and records. Their servers may be outside Türkiye.
- **Google:** The map on the contact page and, if you allow it, site measurement.

When you write to us on WhatsApp, that app’s own privacy terms also apply.

## 5. Data Controller and Contact
The data controller is {unvan}. Under Article 11 of the KVKK, you can reach us at any time through the contact channels below to request information about your personal data, to have it updated or deleted, or to use your other rights under the law:

**Address:** {adres}

**Email:** {eposta}`,
`Последнее обновление: 29 декабря 2026 г.

В Fhelia мы с предельным вниманием относимся к безопасности ваших персональных данных. На этой странице открыто описано, как ваши данные защищаются и обрабатываются при оптовом заказе.

## 1. Сбор и обработка персональных данных
Сведения, которые вы сообщаете при обращении в WhatsApp, по телефону или эл. почте либо при оформлении заказа, например имя, фамилия, адрес эл. почты, номер телефона, адрес доставки, данные компании и данные для счёта, собираются только для того, чтобы лучше обслуживать вас, без затруднений доставлять заказы, отвечать на запросы и выполнять требования закона. Данные обрабатываются и хранятся в соответствии со стандартами **Закона Турции № 6698 о защите персональных данных (KVKK)**.

Основания обработки: заключение и исполнение договора, наши юридические обязательства и законный интерес. Аналитические и маркетинговые cookie используются только с вашего явного согласия.

## 2. Безопасность оплаты и информации
Ваше соединение с сайтом защищено шифрованием SSL. Оплата на сайте не принимается; данные кредитных и дебетовых карт не запрашиваются и никогда не хранятся на наших серверах. Для защиты ваших персональных данных от несанкционированного доступа приняты меры безопасности; доступ к записям о клиентах есть только у уполномоченных сотрудников.

## 3. Политика cookie
Наш сайт использует файлы cookie, чтобы запоминать выбранный язык, а с вашего согласия также анализировать посещаемость и измерять результаты рекламы. Cookie — это небольшие текстовые файлы, которые не вредят вашему устройству. Вы можете в любой момент ограничить их по ссылке «Настройки cookie» внизу страницы или в настройках браузера. Подробнее: [Политика cookie](/cerez-politikasi).

## 4. Передача данных третьим лицам
Персональные данные наших клиентов не продаются. Помимо требований закона и надлежащих запросов официальных органов, данные передаются только в необходимом для работы объёме:

- **Курьерским и логистическим компаниям:** адрес и контактные данные на этапе доставки заказа.
- **Бухгалтерской службе:** сведения, необходимые для оформления счёта.
- **Поставщикам хостинга (Vercel и Neon):** хранение сайта и записей. Их серверы могут находиться за пределами Турции.
- **Google:** карта на странице контактов и, с вашего согласия, измерение посещаемости.

Когда вы пишете нам в WhatsApp, действуют также условия конфиденциальности этого приложения.

## 5. Оператор данных и контакты
Оператор данных: {unvan}. Согласно статье 11 KVKK вы можете в любое время обратиться к нам по следующим контактам, чтобы получить сведения о своих персональных данных, обновить или удалить их либо воспользоваться другими правами по закону:

**Адрес:** {adres}

**Эл. почта:** {eposta}`,
`آخر تحديث: 29 ديسمبر 2026

نولي في Fhelia أمان بياناتك الشخصية أقصى درجات العناية. يمكنك في هذه الصفحة الاطلاع بشفافية على كيفية حماية معلوماتك ومعالجتها طوال عملية طلبك بالجملة.

## 1. جمع البيانات الشخصية ومعالجتها
المعلومات التي تشاركها عند التواصل معنا عبر واتساب أو الهاتف أو البريد الإلكتروني أو عند تقديم طلب، مثل الاسم واللقب والبريد الإلكتروني ورقم الهاتف وعنوان التسليم وبيانات العمل والفاتورة، تُجمع فقط لتقديم خدمة أفضل لك وإيصال طلباتك دون مشكلات والرد على استفساراتك والوفاء بالتزاماتنا القانونية. تُعالج معلوماتك وتُحفظ وفقًا لمعايير **القانون التركي رقم 6698 لحماية البيانات الشخصية (KVKK)**.

تستند هذه المعالجة إلى إبرام العقد وتنفيذه والتزاماتنا القانونية ومصلحتنا المشروعة. أما ملفات التحليلات والتسويق فلا تُستخدم إلا بموافقتك الصريحة.

## 2. أمان الدفع والمعلومات
اتصالك بموقعنا محمي بتقنية تشفير SSL. لا يُستلم أي دفع عبر موقعنا، ولا تُطلب بيانات بطاقاتك الائتمانية أو المصرفية ولا تُخزَّن على خوادمنا بأي شكل. وقد اتُّخذت تدابير أمنية لحماية معلوماتك الشخصية من الوصول غير المصرّح به، ولا يصل إلى سجلات العملاء إلا موظفونا المخوّلون.

## 3. سياسة ملفات الارتباط (Cookies)
يستخدم موقعنا ملفات الارتباط لتذكّر اختيارك للغة، وكذلك لتحليل حركة الموقع وقياس نتائج الإعلانات إذا سمحت بذلك. ملفات الارتباط ملفات نصية صغيرة لا تضر بجهازك. يمكنك تقييد استخدامها في أي وقت من رابط «تفضيلات ملفات الارتباط» أسفل الصفحة أو من إعدادات متصفحك. التفاصيل في [سياسة ملفات الارتباط](/cerez-politikasi).

## 4. مشاركة المعلومات مع أطراف ثالثة
لا تُباع المعلومات الشخصية لعملائنا. وباستثناء الالتزامات القانونية والطلبات الأصولية من الجهات الرسمية، لا يُشارك إلا القدر اللازم للخدمة مع:

- **شركات الشحن والخدمات اللوجستية:** عنوانك وبيانات اتصالك في مرحلة تسليم الطلب.
- **خدمة المحاسبة:** المعلومات اللازمة لإصدار الفاتورة.
- **مزوّدو الاستضافة (Vercel وNeon):** حفظ الموقع والسجلات. قد تكون خوادمهم خارج تركيا.
- **Google:** الخريطة في صفحة الاتصال، وقياس الموقع إذا سمحت بذلك.

عندما تراسلنا عبر واتساب تسري أيضًا شروط الخصوصية الخاصة بالتطبيق.

## 5. المسؤول عن البيانات والتواصل
المسؤول عن البيانات هو {unvan}. وفقًا للمادة 11 من KVKK يمكنك التواصل معنا في أي وقت عبر القنوات أدناه لطلب معلومات عن بياناتك الشخصية أو تحديثها أو حذفها أو لممارسة حقوقك الأخرى في القانون:

**العنوان:** {adres}

**البريد الإلكتروني:** {eposta}`) },
];
