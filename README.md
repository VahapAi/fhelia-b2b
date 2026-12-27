# Fhelia B2B

Fhelia'nın toptan katalog ve sipariş talep sitesi. Ödeme alınmaz ve fiyat gösterilmez: her talep WhatsApp'a gider. Dört dil: Türkçe, İngilizce, Rusça, Arapça.

Next.js (App Router), TypeScript, Tailwind CSS, Postgres (Neon) ve Drizzle.

```bash
npm install
npm run dev
```

## Ortam değişkenleri

| Ad | Ne işe yarar |
| --- | --- |
| `DATABASE_URL` | Neon adresi (havuzlu). Site bunu kullanır |
| `DATABASE_URL_UNPOOLED` | Neon adresi (doğrudan). Tablo güncellemeleri bunu kullanır |
| `ADMIN_KURULUM_KODU` | İlk yönetici hesabını açarken sorulan kod. Hesap açılınca silinebilir |
| `BLOB_READ_WRITE_TOKEN` ya da `BLOB_STORE_ID` | Yüklenen görsellerin deposu. Yoksa yerelde `.yuklenen/` kullanılır |
| `CEVIRI_MODELI` | İsteğe bağlı. Otomatik çeviride kullanılan model; yazılmazsa `google/gemini-2.5-flash-lite` |
| `SITE_URL` | İsteğe bağlı. Kendi alan adınız bağlanınca tam adresi yazın |

Değerler Vercel'de durur. Yerelde `.env.local` dosyasına yazılır; bu dosya repoya girmez.

`DATABASE_URL` yoksa site geçici içerikle, bellekte çalışan bir veritabanıyla açılır. Bu durumda panel, liste paylaşımı ve ziyaret ölçümü kapalıdır.

## Yönetim paneli

`/admin` adresindedir. İlk açılışta `/admin/kurulum` kurulum kodunu sorar ve yönetici hesabını açar. Yetkiler: yönetici, editör, izleyici.

## Otomatik çeviri

Ürün, kategori, koleksiyon ve renk yalnızca Türkçe kaydedilebilir. Boş diller kayıttan sonra Vercel AI Gateway ile çevrilir; Vercel'de ayrı anahtar gerekmez, başka yerde `AI_GATEWAY_API_KEY` kullanılır. Makinenin yazdığı metin `auto` sütununda da durur: Türkçesi değişince o çeviri yenilenir, elle yazılan çeviriye dokunulmaz. Yanlış çevrilen terim `src/lib/admin/terms.ts` dosyasına eklenir.

## Klasörler

| Yer | İçerik |
| --- | --- |
| `src/app/[lang]` | Mağaza sayfaları |
| `src/app/admin` | Yönetim paneli |
| `src/lib/site/defs.ts` | Site tasarımı editöründeki bölümler ve alanlar |
| `src/lib/i18n/dict.ts` | Arayüz metinleri (dört dil) |
| `src/lib/seed` | İlk kurulumda yazılan içerik; ürünler `urunler.ts` dosyasında |
| `public/urun` | Ürün fotoğrafları: `<kod>/<renk>-<sıra>.webp` |
| `public/gecici` | Geçici kampanya görselleri |

## Veritabanı

Tablolar `src/lib/db/schema.ts` içindedir. Değiştirdikten sonra `npm run db:degisiklik` çalıştırın ve oluşan dosyayı kaydedin. `npm run build` bekleyen değişiklikleri kendisi uygular.

## Yayın

`main` dalına giden her değişiklik Vercel'de `fhelia-b2b` projesinde yayına çıkar, diğer dallar önizleme alır. Yayından sonra `/api/saglik` sitenin ve veritabanının durumunu gösterir.
