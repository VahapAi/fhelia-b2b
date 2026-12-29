-- Firma iade ve toptan satış koşullarını onayladı: taslak uyarısı kalkar
UPDATE "pages" SET "needs_review" = false, "updated_at" = now() WHERE "slug" = 'iade-ve-toptan-satis-kosullari';
