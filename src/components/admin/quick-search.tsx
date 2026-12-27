"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Sheet } from "@/components/ui/sheet";
import { findProducts } from "@/lib/admin/actions/catalog";
import { findCustomers } from "@/lib/admin/actions/crm";
import { fold } from "@/lib/i18n/config";
import { atLeast, type Role } from "@/lib/types";
import { Sign, Tile, type SignName } from "./icons";
import { THUMB } from "./labels";
import { groupsFor } from "./nav";

type Hit = { id: number; code: string; name: string; image: string };
type Person = { id: number; name: string; phone: string };
/** Her ekrandan açılan arama: müşteriler, ürünler, sık işler ve sayfalar. Kısayolu Ctrl + K (Mac'te Command + K). */
export function QuickSearch({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { const f = (e: globalThis.KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) { e.preventDefault(); setOpen(true); } }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Panelde ara" className="flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-soft hover:text-ink max-lg:ms-auto max-lg:hover:bg-fill lg:w-80 lg:border lg:border-line lg:bg-paper lg:hover:border-ink/25"><Sign name="search" className="size-[1.125rem]" /><span className="text-[0.8125rem] max-lg:hidden">Ürün, müşteri ya da sayfa ara</span><kbd className="ms-auto rounded border border-line bg-white px-1.5 font-sans text-micro max-lg:hidden">Ctrl K</kbd></button>
      <Sheet open={open} onClose={() => setOpen(false)} label="Panelde ara" side="up" className="sm:!mt-[12vh] sm:!max-w-xl"><Body role={role} onClose={() => setOpen(false)} /></Sheet>
    </>
  );
}
function Body({ role, onClose }: { role: Role; onClose: () => void }) {
  const [q, setQ] = useState(""), [found, setFound] = useState<{ q: string; list: Hit[]; people: Person[] }>({ q: "", list: [], people: [] }), editor = atLeast(role, "editor"), [at, setAt] = useState(0), box = useRef<HTMLDivElement>(null), term = q.trim();
  useEffect(() => { if (term.length < 2) return; let off = false; const t = setTimeout(() => Promise.all([findProducts(term), editor ? findCustomers(term) : null]).then(([r, c]) => { if (!off) setFound({ q: term, list: r.ok ? r.data : [], people: c?.ok ? c.data : [] }); }).catch(() => { if (!off) setFound({ q: term, list: [], people: [] }); }), 180); return () => { off = true; clearTimeout(t); }; }, [term, editor]);
  const match = (l: string) => fold(l).includes(fold(term)), pages = groupsFor(role).flatMap((g) => g.items).filter((i) => match(i.label));
  const jobs: { href: string; label: string; icon: SignName }[] = [...(editor ? [{ href: "/admin/siparisler/yeni", label: "Yeni sipariş gir", icon: "bag" as const }, { href: "/admin/musteriler?yeni=1", label: "Yeni müşteri ekle", icon: "contact" as const }, { href: "/admin/urunler/yeni", label: "Yeni ürün ekle", icon: "plus" as const }, { href: "/admin/koleksiyonlar/yeni", label: "Yeni koleksiyon ekle", icon: "plus" as const }] : []), { href: "/admin/urunler/aktar", label: "Excel ile aktar", icon: "sheet" as const }].filter((i) => match(i.label));
  const products = term.length < 2 ? [] : found.list, people = term.length < 2 ? [] : found.people, total = people.length + products.length + jobs.length + pages.length, cur = Math.min(at, Math.max(0, total - 1));
  const key = (e: KeyboardEvent) => {
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0, links = box.current?.querySelectorAll<HTMLAnchorElement>("a[data-sonuc]");
    if (d) { e.preventDefault(); const n = (cur + d + total) % Math.max(1, total); setAt(n); links?.[n]?.scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter") { e.preventDefault(); links?.[cur]?.click(); }
  };
  let i = -1;
  const row = (href: string, lead: ReactNode, label: string, sub?: string) => { const n = ++i; return <li key={href}><Link data-sonuc href={href} onClick={onClose} onMouseMove={() => setAt(n)} className={`flex min-h-11 items-center gap-3 rounded-lg px-2.5 py-1.5 text-sm ${n === cur ? "bg-fill" : ""}`}>{lead}<span className="min-w-0 flex-1 truncate font-medium">{label}</span>{sub && <span className="text-xs text-soft">{sub}</span>}</Link></li>; };
  const group = (title: string, rows: ReactNode[]) => rows.length > 0 && <div className="p-2"><p className="px-2.5 pt-1 pb-1.5 text-xs font-semibold text-soft">{title}</p><ul>{rows}</ul></div>;
  return (
    <div className="flex max-h-[70dvh] flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-4"><Sign name="search" className="size-5 text-soft" /><input autoFocus type="search" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={key} placeholder="Ürün, model kodu, müşteri ya da sayfa" aria-label="Ürün, model kodu, müşteri ya da sayfa" className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none" /><button type="button" onClick={onClose} className="rounded-md border border-line px-2 py-1 text-micro font-semibold text-soft hover:text-ink">Kapat</button></div>
      <div ref={box} className="divide-y divide-line overflow-y-auto">
        {group("Müşteriler", people.map((c) => row(`/admin/musteriler/${c.id}`, <Tile name="contact" className="size-8 rounded-lg bg-accent/10 text-accent" icon="size-4" />, c.name, c.phone)))}
        {group("Ürünler", products.map((p) => row(`/admin/urunler/${p.id}`, <span className={`${THUMB} h-10 w-8 !rounded-md`}>{p.image && <Image src={p.image} alt="" fill sizes="32px" className="object-cover" />}</span>, p.name, p.code)))}
        {group("Sık işler", jobs.map((j) => row(j.href, <Tile name={j.icon} className="size-8 rounded-lg bg-accent/10 text-accent" icon="size-4" />, j.label)))}
        {group("Sayfalar", pages.map((n) => row(n.href, <Tile name={n.icon} className="size-8 rounded-lg bg-fill text-soft" icon="size-4" />, n.label)))}
        {total === 0 && <p role="status" className="px-4 py-10 text-center text-sm text-soft">{term.length > 1 && found.q !== term ? "Aranıyor…" : "Bu aramaya uyan bir şey yok."}</p>}
      </div>
    </div>
  );
}
