-- Firma KVKK aydınlatma metnini onayladı: taslak uyarısı kalkar
UPDATE "pages" SET "needs_review" = false, "updated_at" = now() WHERE "slug" = 'kvkk-aydinlatma-metni';
