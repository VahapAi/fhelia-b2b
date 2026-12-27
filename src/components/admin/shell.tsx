"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { logout } from "@/lib/admin/actions/auth";
import type { Role } from "@/lib/types";

const NAV: [string, string, Role?][] = [["/admin", "Özet"], ["/admin/urunler", "Ürünler"], ["/admin/kategoriler", "Kategoriler"], ["/admin/koleksiyonlar", "Koleksiyonlar"], ["/admin/renkler", "Renkler"], ["/admin/talepler", "Sipariş talepleri"], ["/admin/editor", "Site tasarımı"], ["/admin/sayfalar", "Sayfalar"], ["/admin/medya", "Medya"], ["/admin/kullanicilar", "Kullanıcılar", "yonetici"], ["/admin/ayarlar", "Ayarlar", "yonetici"]];
export const ROLE_NAMES: Record<Role, string> = { yonetici: "Yönetici", editor: "Editör", izleyici: "İzleyici" };

export function Shell({ name, user, waiting }: { name: string; user: { name: string; role: Role }; waiting: number }) {
  const path = usePathname(), [open, setOpen] = useState(false), [seen, setSeen] = useState(path);
  if (seen !== path) { setSeen(path); setOpen(false); }
  const nav = (
    <nav aria-label="Panel" className="flex h-full flex-col p-3">
      <ul className="flex-1">{NAV.filter((n) => !n[2] || user.role === n[2]).map(([h, n]) => { const on = h === "/admin" ? path === h : path.startsWith(h); return <li key={h}><Link href={h} aria-current={on ? "page" : undefined} className={`flex min-h-10 items-center justify-between px-3 text-sm ${on ? "bg-ink font-semibold text-paper" : "hover:bg-fill"}`}>{n}{h === "/admin/talepler" && waiting > 0 && <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-micro font-bold ${on ? "bg-paper text-ink" : "bg-ink text-paper"}`}>{waiting}</span>}</Link></li>; })}</ul>
      <div className="mt-6 border-t border-line pt-3 text-sm">
        <a href="/tr" target="_blank" className="flex min-h-10 items-center gap-2 px-3 hover:bg-fill">Siteyi aç<Icon name="external" className="size-4" /></a>
        <Link href="/admin/hesap" className="block px-3 py-2 hover:bg-fill"><span className="block font-semibold">{user.name}</span><span className="text-xs text-soft">{ROLE_NAMES[user.role]}</span></Link>
        <form action={logout}><button className="min-h-10 w-full px-3 text-start hover:bg-fill">Çıkış yap</button></form>
      </div>
    </nav>
  );
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col overflow-y-auto border-e border-line bg-white lg:flex"><p className="px-6 pt-5 pb-1 text-xl font-bold tracking-tight lowercase">{name}</p>{nav}</aside>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-white px-3 lg:hidden"><button type="button" onClick={() => setOpen(true)} aria-label="Menü" className="grid size-11 place-items-center"><Icon name="menu" /></button><p className="text-lg font-bold tracking-tight lowercase">{name}</p></header>
      <Sheet open={open} onClose={() => setOpen(false)} label="Menü" side="start" className="!max-w-64">{nav}</Sheet>
    </>
  );
}
export function Head({ title, text, children, back }: { title: string; text?: string; children?: React.ReactNode; back?: string }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div>{back && <Link href={back} className="mb-1 inline-flex items-center gap-1 text-xs text-soft hover:text-ink"><Icon name="left" className="size-3.5" />Geri</Link>}<h1 className="text-2xl tracking-tight">{title}</h1>{text && <p className="mt-1 max-w-2xl text-sm text-soft">{text}</p>}</div>{children && <div className="flex flex-wrap items-center gap-2">{children}</div>}</div>;
}
