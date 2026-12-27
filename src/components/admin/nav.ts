import { atLeast, type Role } from "@/lib/types";
import type { SignName } from "./icons";

export type NavItem = { href: string; label: string; icon: SignName; role?: Role };
/** Menü, telefon menüsü ve hızlı arama aynı listeyi kullanır. */
export const GROUPS: { title?: string; items: NavItem[] }[] = [
  { items: [{ href: "/admin", label: "Özet", icon: "home" }, { href: "/admin/talepler", label: "Sipariş talepleri", icon: "inbox" }] },
  { title: "Satış", items: [{ href: "/admin/siparisler", label: "Siparişler", icon: "bag", role: "editor" }, { href: "/admin/musteriler", label: "Müşteriler", icon: "contact", role: "editor" }] },
  { title: "Katalog", items: [{ href: "/admin/urunler", label: "Ürünler", icon: "box" }, { href: "/admin/kategoriler", label: "Kategoriler", icon: "tree" }, { href: "/admin/koleksiyonlar", label: "Koleksiyonlar", icon: "layers" }, { href: "/admin/renkler", label: "Renkler", icon: "drop" }] },
  { title: "Site", items: [{ href: "/admin/editor", label: "Site tasarımı", icon: "layout" }, { href: "/admin/sayfalar", label: "Sayfalar", icon: "file" }, { href: "/admin/medya", label: "Medya", icon: "image" }] },
  { title: "Yönetim", items: [{ href: "/admin/kullanicilar", label: "Kullanıcılar", icon: "users", role: "yonetici" }, { href: "/admin/ayarlar", label: "Ayarlar", icon: "gear", role: "yonetici" }] },
];
export const groupsFor = (role: Role) => GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => !i.role || atLeast(role, i.role)) })).filter((g) => g.items.length);
export const isOn = (path: string, href: string) => (href === "/admin" ? path === href : path.startsWith(href));
