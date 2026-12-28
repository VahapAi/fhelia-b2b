@AGENTS.md

# Fhelia B2B çalışma kuralları

- Bu proje Fhelia'nın toptan (B2B) sitesidir. Perakende mağaza ayrı bir projedir (`fhelia`): reposuna, Vercel projesine ve veritabanına buradan değişiklik yapılmaz.
- GitHub reposu, Vercel projesi ve Neon projesi aynı adı taşır: `fhelia-b2b`.
- Kullanıcıyla ve arayüzde Türkçe konuşulur. Yollar ve commit mesajları da Türkçedir (`/urunler`, `/iletisim`).
- Gizli değerler (veritabanı adresi, API anahtarı) koda, commit'e ya da sohbete yazılmaz; Vercel ortam değişkenlerinde durur.
- Sitede fiyat gösterilmez, ödeme alınmaz. Fiyat ve onay WhatsApp'tan verilir; WhatsApp'a geçiş satış olarak kaydedilmez.
- Müşteri, sipariş, fiyat ve ödeme kayıtları (`/admin/musteriler`, `/admin/siparisler`) yalnızca panelde görünür; izleyici yetkisi göremez. Tutarlar kuruş olarak tam sayı tutulur, toplam sunucuda hesaplanır, `src/lib/crm.ts` ortak kuraldır.
- Dışarıdan kod ya da veri yükleyen yeni bir servis eklenirse adresi güvenlik kuralına yazılır: site için `next.config.ts`, panel için `src/proxy.ts`. Hatalar `logError` ile yazılır; günlüğe müşteri bilgisi düşmez.
- Stok takibi açıkken onaylanan sipariş stoktan düşer, iptalde geri döner. Siparişin aldığı miktar `orders.stock_use` alanında durur; stoğu sipariş yüzünden değiştiren tek yer `src/lib/admin/stock.ts` dosyasıdır.
- Stok, toplam adet ve yetki her zaman sunucuda hesaplanır; tarayıcıdan gelen değere güvenilmez.
- Tablo değişikliği: `src/lib/db/schema.ts` düzenlenir, `npm run db:degisiklik` çalıştırılır, oluşan dosya da kaydedilir.
- Göndermeden önce: `npm run lint`, `npm run typecheck`, `npm run build`.
- `main` canlı sitedir. Yayından sonra `/api/saglik` denetlenir.
- Müşteriye görünen her metin dört dilde yazılır (`tr`, `en`, `ru`, `ar`); Arapça sağdan soladır.
- Doğrulanmamış şirket bilgisi (kapasite, teslim süresi, ihracat ülkeleri, geçmiş) yayına yazılmaz.
- Panelden yazılan içerikten sonra önbellek `run()` ile yenilenir (`src/lib/admin/run.ts`).
- Drizzle alt sorgularında dış tablonun adı elle yazılır (`"products"."id"`); yoksa sütun alt sorgunun kendi `id` alanına bağlanır.
- Site bilgisayarda ve telefonda ayrı ayrı denenir.
