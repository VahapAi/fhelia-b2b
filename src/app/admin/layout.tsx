import type { Metadata } from "next";
import { Notes } from "@/components/admin/ui";
import { fonts } from "../fonts";
import "../globals.css";

export const metadata: Metadata = { title: { default: "Yönetim paneli", template: "%s | Panel" }, robots: { index: false, follow: false }, referrer: "same-origin" };
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <html lang="tr" className={fonts}><body>{children}<Notes /></body></html>;
}
