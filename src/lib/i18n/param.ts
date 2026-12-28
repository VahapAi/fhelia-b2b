import { notFound } from "next/navigation";
import { isLang, type Lang } from "./config";

/** Adresteki dil bölümü. Tanımlı dil değilse (örneğin /wp-login.php) veritabanına gidilmeden 404 döner. */
export const langParam = (v: string): Lang => (isLang(v) ? v : notFound());
