-- Site Google'a açılır (panelde Ayarlar > Yayın durumu). Sayfalardaki "noindex" kalkar, site haritası dolar
UPDATE "documents" SET "data" = jsonb_set("data", '{siteOpen}', 'true'::jsonb), "rev" = "rev" + 1, "updated_at" = now() WHERE "key" = 'ayarlar' AND "data"->'siteOpen' = 'false'::jsonb;
