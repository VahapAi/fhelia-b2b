-- İlk dosyada 7 görsel sütunu vardı; üç rengin 8. fotoğrafı aynı rengin 7. fotoğrafından sonraya eklenir. Aynı fotoğraf varsa ya da 7. fotoğraf panelden silinmişse dokunulmaz
WITH yeni AS (
  SELECT i."product_id", i."color_id", i."position", v.url FROM (VALUES ('/urun/basklyn/beyaz-7.webp', '/urun/basklyn/beyaz-8.webp'), ('/urun/crptshrt/mavi-7.webp', '/urun/crptshrt/mavi-8.webp'), ('/urun/fhlpntln/siyah-7.webp', '/urun/fhlpntln/siyah-8.webp')) AS v(once, url)
  JOIN "product_images" i ON i."url" = v.once WHERE NOT EXISTS (SELECT 1 FROM "product_images" x WHERE x."url" = v.url)
), kaydir AS (
  UPDATE "product_images" i SET "position" = i."position" + 1 FROM yeni WHERE i."product_id" = yeni."product_id" AND i."position" > yeni."position"
)
INSERT INTO "product_images" ("product_id", "color_id", "url", "position") SELECT "product_id", "color_id", url, "position" + 1 FROM yeni;
