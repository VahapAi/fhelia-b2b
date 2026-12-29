-- Firma Üretim sayfasını onayladı: taslak uyarısı kalkar
UPDATE "pages" SET "needs_review" = false, "updated_at" = now() WHERE "slug" = 'uretim';
