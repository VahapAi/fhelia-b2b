"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { logout } from "@/lib/admin/actions/auth";
import { atLeast, type Role } from "@/lib/types";
import { Sign, type SignName } from "./icons";
import { groupsFor, isOn } from "./nav";
import { QuickSearch } from "./quick-search";

export const ROLE_NAMES: Record<Role, string> = { yonetici: "Yönetici", editor: "Editör", izleyici: "İzleyici" };
export const Mark = ({ className = "size-9 rounded-xl bg-white text-[#121419]" }: { className?: string }) => <span aria-hidden className={`grid shrink-0 place-items-center ${className}`}><svg viewBox="19 9 30 46" fill="currentColor" className="h-1/2"><path d="M27 50V31h-6v-6h6v-3c0-6 3.500-9 9-9 2 0 4 .3 5.500.8v6c-1.200-.4-2.600-.6-4-.6-2.500 0-3.500 1.200-3.500 3.500V25h7v6h-7v19z" /></svg></span>;
export const Avatar = ({ name, className = "size-9 bg-accent text-white" }: { name: string; className?: string }) => <span aria-hidden className={`grid shrink-0 place-items-center rounded-full text-xs font-bold ${className}`}>{name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toLocaleUpperCase("tr")).join("") || "?"}</span>;

type Props = { name: string; user: { name: string; role: Role }; waiting: number; children: ReactNode };
export function Shell({ name, user, waiting, children }: Props) {
  const path = usePathname(), [open, setOpen] = useState(false), [seen, setSeen] = useState(path), groups = groupsFor(user.role);
  if (seen !== path) { setSeen(path); setOpen(false); }
  const count = (href: string, cls: string) => href === "/admin/talepler" && waiting > 0 && <span className={`grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-micro font-bold text-white ${cls}`}>{waiting}</span>;
  const nav = (
    <nav aria-label="Panel" className="koyu flex min-h-full flex-col bg-[#121419] p-3 text-[#c5c9d2]">
      <div className="flex items-center gap-3 px-2 pt-2 pb-5"><Mark /><span className="leading-tight"><span className="block text-lg font-bold tracking-tight text-white lowercase">{name}</span><span className="text-xs text-[#979daa]">Toptan satış paneli</span></span></div>
      <div className="flex-1 space-y-5">{groups.map((g, i) => <div key={i}>{g.title && <p className="px-3 pb-1.5 text-xs font-semibold text-[#8b919e]">{g.title}</p>}<ul className="space-y-0.5">{g.items.map((n) => { const on = isOn(path, n.href); return <li key={n.href}><Link href={n.href} aria-current={on ? "page" : undefined} className={`flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${on ? "bg-white/12 font-semibold text-white" : "font-medium hover:bg-white/6 hover:text-white"}`}><Sign name={n.icon} className={`size-[1.125rem] ${on ? "text-[#8ea8ff]" : "text-[#8b919e]"}`} />{n.label}{count(n.href, "ms-auto")}</Link></li>; })}</ul></div>)}</div>
      <div className="mt-6 flex items-center gap-1 rounded-xl bg-white/6 p-1.5">
        <Link href="/admin/hesap" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 hover:bg-white/6"><Avatar name={user.name} /><span className="min-w-0 leading-tight"><span className="block truncate text-sm font-semibold text-white">{user.name}</span><span className="text-xs text-[#979daa]">{ROLE_NAMES[user.role]}</span></span></Link>
        <form action={logout}><button aria-label="Çıkış yap" title="Çıkış yap" className="grid size-10 place-items-center rounded-lg hover:bg-white/10 hover:text-white"><Sign name="exit" className="size-[1.125rem]" /></button></form>
      </div>
    </nav>
  );
  const tabs: [string, string, SignName][] = [["/admin", "Özet", "home"], ["/admin/urunler", "Ürünler", "box"], ...(atLeast(user.role, "editor") ? [["/admin/siparisler", "Siparişler", "bag"], ["/admin/musteriler", "Müşteriler", "contact"]] as [string, string, SignName][] : [["/admin/talepler", "Talepler", "inbox"], ["/admin/editor", "Tasarım", "layout"]] as [string, string, SignName][])];
  return (
    <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 h-dvh overflow-y-auto bg-[#121419] max-lg:hidden">{nav}</aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-white/90 px-4 backdrop-blur-md lg:px-8">
          <Link href="/admin" aria-label="Panelin ana sayfası" className="flex items-center gap-2.5 lg:hidden"><Mark className="size-8 rounded-lg bg-ink text-white" /><span className="text-lg font-bold tracking-tight lowercase">{name}</span></Link>
          <QuickSearch role={user.role} />
          <a href="/tr" target="_blank" className="ms-auto flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-[0.8125rem] font-semibold text-soft hover:bg-fill hover:text-ink max-lg:ms-0"><Sign name="external" className="size-[1.125rem]" /><span className="max-lg:sr-only">Siteyi aç</span></a>
          <Link href="/admin/hesap" aria-label="Hesabım" className="rounded-full"><Avatar name={user.name} className="size-8 bg-accent text-white" /></Link>
        </header>
        <main className="min-w-0 pb-[var(--tab)]">{children}</main>
      </div>
      <nav data-altmenu aria-label="Alt menü" className="fixed inset-x-0 bottom-0 z-30 grid h-[var(--tab)] grid-cols-5 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        {tabs.map(([h, l, i]) => { const on = isOn(path, h); return <Link key={h} href={h} aria-current={on ? "page" : undefined} className={`relative flex flex-col items-center justify-center gap-1 text-micro font-semibold ${on ? "text-accent" : "text-soft"}`}><Sign name={i} className="size-5.5" />{l}{count(h, "absolute start-1/2 top-1.5 ms-1.5")}</Link>; })}
        <button type="button" onClick={() => setOpen(true)} aria-label="Menü" className="relative flex flex-col items-center justify-center gap-1 text-micro font-semibold text-soft"><Sign name="menu" className="size-5.5" />Menü{!tabs.some(([h]) => h === "/admin/talepler") && count("/admin/talepler", "absolute start-1/2 top-1.5 ms-1.5")}</button>
      </nav>
      <Sheet open={open} onClose={() => setOpen(false)} label="Menü" side="start" className="!max-w-72 !bg-[#121419]">{nav}</Sheet>
    </div>
  );
}
export function Head({ title, text, children, back, badge }: { title: string; text?: ReactNode; children?: ReactNode; back?: string; badge?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 lg:mb-6"><div className="flex min-w-0 items-start gap-3">{back && <Link href={back} aria-label="Geri" title="Geri" className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-white shadow-xs hover:border-ink/25"><Icon name="left" className="size-4" /></Link>}<div className="min-w-0"><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h1 className="py-1.5 text-[1.375rem] leading-7 font-bold tracking-tight lg:text-2xl">{title}</h1>{badge}</div>{text && <p className="max-w-2xl text-sm text-soft">{text}</p>}</div></div>{children && <div className="flex flex-wrap items-center gap-2">{children}</div>}</div>;
}
