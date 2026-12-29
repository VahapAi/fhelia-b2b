-- Yeni Sezon koleksiyonunun yerini Outlet alır. Yeni Sezon silinmez, yalnızca gizlenir. Boş veritabanında başlangıç içeriği zaten Outlet ile gelir.
INSERT INTO "collections" ("slug", "name", "intro", "image", "position")
SELECT 'outlet', '{"tr": "Outlet", "en": "Outlet", "ru": "Аутлет", "ar": "أوتلت"}'::jsonb, '{"tr": "Outlet için seçtiğimiz modeller.", "en": "Styles selected for our outlet.", "ru": "Модели, отобранные для аутлета.", "ar": "موديلات مختارة للأوتلت."}'::jsonb, '/gecici/kampanya/yeni-sezon.webp', "position" FROM "collections" WHERE "slug" = 'yeni-sezon'
ON CONFLICT ("slug") DO NOTHING;--> statement-breakpoint
UPDATE "collections" SET "visible" = false WHERE "slug" = 'yeni-sezon';--> statement-breakpoint
-- Menüdeki "Yeni Gelenler" Outlet olur
UPDATE "documents" d SET "data" = jsonb_set(d."data", '{nav,items}', (
  SELECT jsonb_agg(CASE WHEN i.v->>'href' = '/yeni-gelenler' THEN i.v || '{"href": "/koleksiyon/outlet", "label": {"tr": "Outlet", "en": "Outlet", "ru": "Аутлет", "ar": "أوتلت"}}'::jsonb ELSE i.v END ORDER BY i.n) FROM jsonb_array_elements(d."data"#>'{nav,items}') WITH ORDINALITY i(v, n)
)), "rev" = "rev" + 1, "updated_at" = now() WHERE d."key" IN ('site-taslak', 'site-yayin') AND d."data"#>'{nav,items}' @> '[{"href": "/yeni-gelenler"}]';--> statement-breakpoint
-- Ana sayfadaki Yeni Sezon kutusu kalkar; tek kalan Günlük Giyim kutusu satırı kaplar
UPDATE "documents" d SET "data" = jsonb_set(d."data", '{sections}', (
  SELECT jsonb_agg(CASE WHEN s.v->>'type' = 'collections' AND s.v#>'{data,tiles}' @> '[{"href": "/koleksiyon/yeni-sezon"}]' THEN jsonb_set(s.v, '{data,tiles}', (
    SELECT coalesce(jsonb_agg(t.v ORDER BY t.n), '[]'::jsonb) FROM jsonb_array_elements(s.v#>'{data,tiles}') WITH ORDINALITY t(v, n) WHERE t.v->>'href' IS DISTINCT FROM '/koleksiyon/yeni-sezon'
  )) ELSE s.v END ORDER BY s.n) FROM jsonb_array_elements(d."data"->'sections') WITH ORDINALITY s(v, n)
)), "rev" = "rev" + 1, "updated_at" = now() WHERE d."key" IN ('site-taslak', 'site-yayin') AND jsonb_array_length(d."data"->'sections') > 0;--> statement-breakpoint
-- Sayfa altındaki Yeni Sezon bağlantısı Outlet olur
UPDATE "documents" d SET "data" = jsonb_set(d."data", '{footer,groups}', (
  SELECT jsonb_agg(CASE WHEN g.v->'links' @> '[{"href": "/koleksiyon/yeni-sezon"}]' THEN jsonb_set(g.v, '{links}', (
    SELECT jsonb_agg(CASE WHEN l.v->>'href' = '/koleksiyon/yeni-sezon' THEN l.v || '{"href": "/koleksiyon/outlet", "label": {"tr": "Outlet", "en": "Outlet", "ru": "Аутлет", "ar": "أوتلت"}}'::jsonb ELSE l.v END ORDER BY l.n) FROM jsonb_array_elements(g.v->'links') WITH ORDINALITY l(v, n)
  )) ELSE g.v END ORDER BY g.n) FROM jsonb_array_elements(d."data"#>'{footer,groups}') WITH ORDINALITY g(v, n)
)), "rev" = "rev" + 1, "updated_at" = now() WHERE d."key" IN ('site-taslak', 'site-yayin') AND jsonb_array_length(d."data"#>'{footer,groups}') > 0;
