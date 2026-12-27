import type { Metadata } from "next";
import Link from "next/link";
import { fonts } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "Sayfa bulunamadı", robots: { index: false } };
export default function GlobalNotFound() {
  return <html lang="tr" className={fonts}><body><main className="px-gutter py-40 text-center"><p className="text-sm text-soft">404</p><h1 className="mt-3 text-title">Bu sayfa bulunamadı</h1><p className="mt-8"><Link href="/tr" className="font-semibold underline underline-offset-4">Ana sayfa</Link></p></main></body></html>;
}
