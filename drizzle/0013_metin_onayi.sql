-- Firma gizlilik ve çerez metinlerini onayladı: taslak uyarısı kalkar
UPDATE "pages" SET "needs_review" = false, "updated_at" = now() WHERE "slug" IN ('gizlilik-politikasi', 'cerez-politikasi');
