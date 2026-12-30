-- 4 erkek modeli ve çocuk takımı yayına alınır; panelden durumu değiştirilmiş olana dokunulmaz
UPDATE "products" SET "status" = 'yayinda', "published_at" = coalesce("published_at", now()), "updated_at" = now()
WHERE "status" = 'taslak' AND "code" IN ('ERKEK COMFORT FİT', 'ERKEK OVERSİZE FİT', 'ERKEK OVERSİZE KAPŞONLU', 'ERKEK LASTŞK PAÇA EŞOFMAN ALTI', 'ÇOCUK EŞOFMAN TAKIMI');--> statement-breakpoint
-- Menüde Erkek'in arkasına Çocuk eklenir. Erkek menüde yoksa ya da Çocuk zaten varsa değişmez
UPDATE "documents" d SET "data" = jsonb_set(d."data", '{nav,items}', (
  SELECT jsonb_agg(x.v ORDER BY x.n) FROM (
    SELECT i.v, i.n::numeric FROM jsonb_array_elements(d."data"#>'{nav,items}') WITH ORDINALITY i(v, n)
    UNION ALL
    SELECT '{"href": "/kategori/cocuk", "label": {"tr": "Çocuk", "en": "Kids", "ru": "Детям", "ar": "أطفال"}}'::jsonb, i.n + 0.5 FROM jsonb_array_elements(d."data"#>'{nav,items}') WITH ORDINALITY i(v, n) WHERE i.v->>'href' = '/kategori/erkek'
  ) x(v, n)
)), "rev" = "rev" + 1, "updated_at" = now()
WHERE d."key" IN ('site-taslak', 'site-yayin') AND d."data"#>'{nav,items}' @> '[{"href": "/kategori/erkek"}]' AND NOT d."data"#>'{nav,items}' @> '[{"href": "/kategori/cocuk"}]';
--> statement-breakpoint
-- Çocuk takımı: beden adları her dilde okunacak biçimde, yaş bilgisi açıklamada
UPDATE "products" SET "pack" = '[{"size":"2-3","qty":1},{"size":"4-5","qty":1},{"size":"6-7","qty":1},{"size":"8-9","qty":1}]'::jsonb, "description" = '{"tr":"Kapüşonlu sweatshirt ve lastik paçalı eşofman altından oluşan, kız ve erkek çocuklar için uygun ikili takım. Bedenler yaşa göredir.","en":"Two-piece set for girls and boys: a hooded sweatshirt and cuffed joggers. Sizes are by age in years.","ru":"Комплект для девочек и мальчиков: худи с капюшоном и джоггеры с манжетами. Размеры указаны по возрасту (лет).","ar":"طقم من قطعتين للبنات والأولاد: هودي بقلنسوة وبنطال رياضي بأساور مطاطية. المقاسات حسب العمر بالسنوات."}'::jsonb, "auto" = jsonb_set("auto", '{description}', '{"tr":"Kapüşonlu sweatshirt ve lastik paçalı eşofman altından oluşan, kız ve erkek çocuklar için uygun ikili takım. Bedenler yaşa göredir.","en":"Two-piece set for girls and boys: a hooded sweatshirt and cuffed joggers. Sizes are by age in years.","ru":"Комплект для девочек и мальчиков: худи с капюшоном и джоггеры с манжетами. Размеры указаны по возрасту (лет).","ar":"طقم من قطعتين للبنات والأولاد: هودي بقلنسوة وبنطال رياضي بأساور مطاطية. المقاسات حسب العمر بالسنوات."}'::jsonb) WHERE "code" = 'ÇOCUK EŞOFMAN TAKIMI' AND "pack" @> '[{"size": "2-3 Yaş"}]';--> statement-breakpoint
-- Yazılı afiş her renkte son fotoğraf olur
UPDATE "product_images" i SET "position" = CASE WHEN i."url" LIKE '%-1.webp' THEN i."position" + 4 ELSE i."position" - 1 END FROM "products" p WHERE p."id" = i."product_id" AND p."code" = 'ÇOCUK EŞOFMAN TAKIMI' AND i."url" LIKE '/urun/cocuk-esofman-takimi/%';
