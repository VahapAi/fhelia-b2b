-- Ana görselde yalnızca kadın modeli kalır. Panelden değiştirilmiş görsellere dokunulmaz.
UPDATE "documents" SET "data" = replace(replace("data"::text, '/gecici/kampanya/kapak.webp', '/gecici/kampanya/kapak-kadin.webp'), '/gecici/kampanya/kapak-dikey.webp', '/gecici/kampanya/kapak-kadin-dikey.webp')::jsonb, "rev" = "rev" + 1, "updated_at" = now()
WHERE "key" IN ('ayarlar', 'site-taslak', 'site-yayin') AND ("data"::text LIKE '%/gecici/kampanya/kapak.webp%' OR "data"::text LIKE '%/gecici/kampanya/kapak-dikey.webp%');--> statement-breakpoint
-- Ürün açıklamalarındaki anlaşılmaz renk notu sadeleşir
UPDATE "products" SET "description" = replace(replace(replace(replace("description"::text,
  'Renk adı seçeneği belirtir; seçenekteki renkler fotoğraftaki gibidir.', 'Her renk seçeneğinin içeriğini fotoğrafında görebilirsiniz.'),
  'The colour name marks the option; the colours included are as pictured.', 'See the photos of each colour option for what it includes.'),
  'Название цвета обозначает вариант; цвета в нём как на фото.', 'Что входит в каждый вариант цвета, смотрите на его фото.'),
  'اسم اللون يدل على الخيار؛ والألوان المضمّنة كما في الصورة.', 'يمكنك رؤية محتوى كل خيار لون في صوره.')::jsonb
WHERE "description"::text LIKE '%Renk adı seçeneği belirtir; seçenekteki%';
