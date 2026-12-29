-- Ana sayfadaki koleksiyon kutuları görselini koleksiyonun kendisinden alsın. Yalnızca başlangıçtaki hazır görseller boşaltılır; Site Tasarımı'ndan seçilmiş görsele dokunulmaz.
UPDATE "documents" d SET "data" = jsonb_set(d."data", '{sections}', (
  SELECT jsonb_agg(CASE WHEN s.v->>'type' = 'collections' AND jsonb_typeof(s.v#>'{data,tiles}') = 'array' AND jsonb_array_length(s.v#>'{data,tiles}') > 0 THEN jsonb_set(s.v, '{data,tiles}', (
    SELECT jsonb_agg(CASE WHEN t.v->>'href' LIKE '/koleksiyon/%' AND t.v->>'image' IN ('/urun/vyktsrt/bordo-1.webp', '/urun/05/lacivert-5.webp', '/gecici/kampanya/gunluk.webp', '/gecici/kampanya/yeni-sezon.webp') THEN jsonb_set(t.v, '{image}', '""') ELSE t.v END ORDER BY t.n) FROM jsonb_array_elements(s.v#>'{data,tiles}') WITH ORDINALITY t(v, n)
  )) ELSE s.v END ORDER BY s.n) FROM jsonb_array_elements(d."data"->'sections') WITH ORDINALITY s(v, n)
)), "rev" = "rev" + 1, "updated_at" = now() WHERE d."key" IN ('site-taslak', 'site-yayin') AND jsonb_typeof(d."data"->'sections') = 'array' AND jsonb_array_length(d."data"->'sections') > 0;
