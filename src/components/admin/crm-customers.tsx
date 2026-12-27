"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { addNote, deleteCustomer, deleteNote, saveCustomer, setFollow } from "@/lib/admin/actions/crm";
import type { CustomerQ, Due } from "@/lib/admin/crm";
import type { CustomerInput } from "@/lib/admin/schemas";
import { CURRENCIES, CURRENCY_NAMES, day, formatMoney, SOURCE_NAMES, SOURCES, STAGE_NAMES, STAGES, today, type Currency, type CustomerStage } from "@/lib/crm";
import { LANG_NAMES, LANGS } from "@/lib/i18n/config";
import { Button, ButtonA, ButtonLink } from "./button";
import { Sign } from "./icons";
import { KILL, SEG, SEG_ITEM, STAGE_TONE } from "./labels";
import { Avatar, Head } from "./shell";
import { Badge, Confirm, DialogHead, Empty, Field, input, Select, Text, useLeaveGuard, useRun } from "./ui";

const COUNTRIES = ["Türkiye", "Rusya", "Irak", "Azerbaycan", "Kazakistan", "Özbekistan", "Ukrayna", "Almanya", "Fransa", "Hollanda", "Bulgaristan", "Romanya", "Yunanistan", "Libya", "Mısır", "Cezayir", "Fas", "Suudi Arabistan", "Birleşik Arap Emirlikleri", "Ürdün", "Lübnan", "İsrail", "İran", "Gürcistan"];
const NEW_CUSTOMER: CustomerInput = { name: "", contact: "", phone: "", email: "", lang: "tr", country: "", city: "", address: "", taxOffice: "", taxNo: "", stage: "aday", source: "whatsapp", currency: "TRY" };

function CustomerForm({ initial = NEW_CUSTOMER, onClose }: { initial?: CustomerInput; onClose: () => void }) {
  const router = useRouter(), { busy, exec } = useRun(), [c, setC] = useState(initial), set = (v: Partial<CustomerInput>) => setC((x) => ({ ...x, ...v }));
  useLeaveGuard(JSON.stringify(c) !== JSON.stringify(initial) && !busy);
  const save = (e: FormEvent) => { e.preventDefault(); exec(() => saveCustomer(c), c.id ? "Müşteri güncellendi." : "Müşteri eklendi.", (r) => { onClose(); if (!c.id) router.push(`/admin/musteriler/${r.id}`); }); };
  return (
    <form onSubmit={save} className="flex h-full flex-col"><DialogHead title={c.id ? "Müşteriyi düzenle" : "Yeni müşteri"} onClose={onClose} />
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        <Text label="Firma ya da müşteri adı" autoFocus={!c.id} value={c.name} onChange={(name) => set({ name })} />
        <div className="grid grid-cols-2 gap-4"><Text label="Yetkili kişi" value={c.contact} onChange={(contact) => set({ contact })} /><Select label="Durum" value={c.stage} onChange={(v) => set({ stage: v as "aday" })} options={STAGES.map((s) => [s, STAGE_NAMES[s]] as const)} /></div>
        <Text label="Telefon / WhatsApp" type="tel" help="Yurt dışı numaralarda ülke kodunu + ile yazın: +7 900 123 45 67" placeholder="0532 123 45 67" value={c.phone} onChange={(phone) => set({ phone })} />
        <Text label="E-posta" type="email" value={c.email} onChange={(email) => set({ email })} />
        <div className="grid grid-cols-2 gap-4"><Field label="Ülke"><input list="ulkeler" value={c.country} onChange={(e) => set({ country: e.target.value })} className={input} /><datalist id="ulkeler">{COUNTRIES.map((x) => <option key={x} value={x} />)}</datalist></Field><Text label="Şehir" value={c.city} onChange={(city) => set({ city })} /></div>
        <Field label="Teslimat adresi"><textarea rows={3} value={c.address} onChange={(e) => set({ address: e.target.value })} className={input} /></Field>
        <div className="grid grid-cols-2 gap-4"><Select label="Konuştuğu dil" value={c.lang} onChange={(v) => set({ lang: v as "tr" })} options={LANGS.map((l) => [l, LANG_NAMES[l]] as const)} /><Select label="Para birimi" value={c.currency} onChange={(v) => set({ currency: v as Currency })} options={CURRENCIES.map((x) => [x, CURRENCY_NAMES[x]] as const)} /></div>
        <Select label="Nereden geldi" value={c.source} onChange={(v) => set({ source: v as "whatsapp" })} options={SOURCES.map((s) => [s, SOURCE_NAMES[s]] as const)} />
        <div className="grid grid-cols-2 gap-4"><Text label="Vergi dairesi" value={c.taxOffice} onChange={(taxOffice) => set({ taxOffice })} /><Text label="Vergi / TC no" value={c.taxNo} onChange={(taxNo) => set({ taxNo })} /></div>
      </div>
      <div className="flex justify-end gap-2 border-t border-line p-4"><Button kind="quiet" onClick={onClose}>Vazgeç</Button><Button type="submit" disabled={busy}>{busy ? "Kaydediliyor…" : "Kaydet"}</Button></div>
    </form>
  );
}
export const DueText = ({ list, empty = "-" }: { list: { currency: Currency; due: number }[]; empty?: string }) => list.length ? <>{list.map((x) => <span key={x.currency} className={`block whitespace-nowrap tabular-nums ${x.due > 0 ? "font-semibold text-danger" : "text-good"}`}>{formatMoney(Math.abs(x.due), x.currency)}{x.due < 0 && " alacaklı"}</span>)}</> : <span className="text-soft">{empty}</span>;

type Row = { id: number; name: string; contact: string; phone: string; city: string; country: string; stage: CustomerStage; followOn: string | null; orders: number; last: string | null; due: Due[] };
type ListProps = { rows: Row[]; total: number; pages: number; counts: Record<string, number>; follow: number; owing: number; receivable: Partial<Record<Currency, number>>; q: CustomerQ; canExport: boolean; fresh: boolean };
export function CustomerList({ rows, total, pages, counts, follow, owing, receivable, q, canExport, fresh }: ListProps) {
  const router = useRouter(), [term, setTerm] = useState(q.q), [open, setOpen] = useState(fresh), now = today();
  const url = (v: Partial<CustomerQ>) => { const p = new URLSearchParams(); for (const [k, x] of Object.entries({ ...q, sayfa: 1, ...v })) if (x && !(k === "sayfa" && x === 1)) p.set(k, String(x)); return `/admin/musteriler?${p}`; };
  const sum = Object.values(counts).reduce((a, b) => a + b, 0), money = Object.entries(receivable) as [Currency, number][];
  return (
    <>
      <Head title="Müşteriler" text="Müşteri bilgileri, siparişleri ve hesapları. Yalnızca yönetici ve editörler görür.">{canExport && sum > 0 && <ButtonA kind="quiet" href="/admin/musteriler/disa-aktar"><Sign name="sheet" className="size-4" />Excel indir</ButtonA>}<Button onClick={() => setOpen(true)}><Sign name="plus" className="size-4" />Müşteri ekle</Button></Head>
      {(follow > 0 || owing > 0) && <div className="mb-4 grid gap-3 sm:grid-cols-2">
        {follow > 0 && <Link href={url({ liste: q.liste === "takip" ? "" : "takip", durum: "" })} aria-current={q.liste === "takip" ? "true" : undefined} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-xs hover:border-ink/25 aria-[current]:border-accent"><Sign name="bell" className="size-5.5 text-accent" /><span className="min-w-0 text-sm"><span className="block font-semibold">{follow} müşteri aranacak</span><span className="text-xs text-soft">Hatırlatma günü geldi</span></span></Link>}
        {owing > 0 && <Link href={url({ liste: q.liste === "borc" ? "" : "borc", durum: "" })} aria-current={q.liste === "borc" ? "true" : undefined} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-xs hover:border-ink/25 aria-[current]:border-accent"><Sign name="wallet" className="size-5.5 text-accent" /><span className="min-w-0 text-sm"><span className="block font-semibold tabular-nums">{money.map(([c, v]) => formatMoney(v, c)).join(" + ")}</span><span className="text-xs text-soft">{owing} müşteriden alacak</span></span></Link>}
      </div>}
      <nav aria-label="Durum" className={`${SEG} no-bar mb-3 w-fit max-w-full overflow-x-auto !bg-[#e6e8ec]`}>{[["", "Tümü"] as const, ...STAGES.map((s) => [s, STAGE_NAMES[s]] as const)].map(([v, n]) => <Link key={v} href={url({ durum: v, liste: "" })} aria-current={q.durum === v && !q.liste ? "true" : undefined} className={`${SEG_ITEM} !flex items-center gap-1.5 whitespace-nowrap`}>{n}<span className="font-medium text-soft tabular-nums">{v ? counts[v] ?? 0 : sum}</span></Link>)}</nav>
      <div className="rounded-2xl border border-line bg-white shadow-xs">
        <form onSubmit={(e) => { e.preventDefault(); router.push(url({ q: term.trim() })); }} className="border-b border-line p-3"><span className="relative block"><Sign name="search" className="pointer-events-none absolute start-3 top-1/2 size-[1.125rem] -translate-y-1/2 text-soft" /><input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Ad, telefon, şehir ya da vergi no ara" aria-label="Müşteri ara" className={`${input} !ps-10`} /></span></form>
        {rows.length > 0 && <table className="w-full text-sm max-md:table-fixed">
          <thead className="text-xs text-soft"><tr className="border-b border-line text-start"><th className="px-4 py-2.5 text-start font-semibold">Müşteri</th><th className="px-3 py-2.5 text-start font-semibold max-md:hidden">Telefon</th><th className="px-3 py-2.5 text-start font-semibold max-lg:hidden">Son sipariş</th><th className="px-3 py-2.5 text-end font-semibold max-md:w-30">Bakiye</th><th className="px-4 py-2.5 text-end font-semibold max-md:hidden">Durum</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((r) => <tr key={r.id} className="hover:bg-[#fafbfc]"><td className="px-4 py-2.5"><Link href={`/admin/musteriler/${r.id}`} className="group flex items-center gap-3"><Avatar name={r.name} className="size-9 bg-accent/10 text-accent max-sm:hidden" /><span className="min-w-0"><span className="block font-semibold break-words group-hover:text-accent">{r.name}</span><span className="block text-xs text-soft">{[r.contact, r.city, r.country].filter(Boolean).join(", ")}</span>{r.followOn && r.followOn <= now && <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-warn"><Sign name="bell" className="size-3.5" />Aranacak</span>}</span></Link></td>
            <td className="px-3 py-2.5 whitespace-nowrap text-soft max-md:hidden">{r.phone || "-"}</td><td className="px-3 py-2.5 whitespace-nowrap text-soft max-lg:hidden">{r.last ? `${day(r.last)} (${r.orders})` : "-"}</td><td className="px-3 py-2.5 text-end"><DueText list={r.due} /></td><td className="px-4 py-2.5 text-end max-md:hidden"><Badge dot tone={STAGE_TONE[r.stage]}>{STAGE_NAMES[r.stage]}</Badge></td></tr>)}</tbody>
        </table>}
        {!rows.length && (sum ? <Empty icon="search" title="Bu aramaya uyan müşteri yok"><ButtonLink kind="quiet" size="s" href="/admin/musteriler">Tüm müşterileri göster</ButtonLink></Empty> : <Empty icon="contact" title="Henüz müşteri yok" text="Müşteriyi buradan ekleyin. Sipariş girerken de yeni müşteri açabilirsiniz."><Button size="s" onClick={() => setOpen(true)}>Müşteri ekle</Button></Empty>)}
        {rows.length > 0 && <div className="flex min-h-14 items-center justify-between border-t border-line px-4 text-[0.8125rem] text-soft"><span>{total} müşteri</span>{pages > 1 && <span className="flex items-center gap-2">{q.sayfa > 1 && <ButtonLink kind="quiet" size="s" href={url({ sayfa: q.sayfa - 1 })}>Önceki</ButtonLink>}{q.sayfa} / {pages}{q.sayfa < pages && <ButtonLink kind="quiet" size="s" href={url({ sayfa: q.sayfa + 1 })}>Sonraki</ButtonLink>}</span>}</div>}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} label="Yeni müşteri"><CustomerForm onClose={() => setOpen(false)} /></Sheet>
    </>
  );
}

export function EditCustomer({ customer, canDelete }: { customer: CustomerInput; canDelete: boolean }) {
  const router = useRouter(), { busy, exec } = useRun(), [open, setOpen] = useState(false);
  return <><Button kind="quiet" onClick={() => setOpen(true)}><Sign name="edit" className="size-4" />Düzenle</Button>{canDelete && <Confirm size="m" title={`${customer.name} silinsin mi?`} text="Müşterinin bilgileri ve notları kalıcı olarak silinir." disabled={busy} onYes={() => exec(() => deleteCustomer(customer.id!), "Müşteri silindi.", () => router.replace("/admin/musteriler"))}>Sil</Confirm>}<Sheet open={open} onClose={() => setOpen(false)} label="Müşteriyi düzenle"><CustomerForm initial={customer} onClose={() => setOpen(false)} /></Sheet></>;
}
export function Follow({ id, on, note }: { id: number; on: string | null; note: string }) {
  const { busy, exec } = useRun(), [edit, setEdit] = useState(!on), [v, setV] = useState({ on: on ?? "", note }), late = on && on <= today();
  if (on && !edit) return <div><p className={`text-sm font-semibold ${late ? "text-warn" : ""}`}>{day(on)}{late && ", günü geldi"}</p>{note && <p className="mt-0.5 text-sm break-words text-soft">{note}</p>}<div className="mt-3 flex gap-2"><Button size="s" disabled={busy} onClick={() => exec(() => setFollow({ id, followOn: on, followNote: note, done: true }), "Hatırlatma tamamlandı, notlara yazıldı.", () => { setV({ on: "", note: "" }); setEdit(true); })}><Sign name="check" className="size-4" />Tamamlandı</Button><Button kind="quiet" size="s" onClick={() => { setV({ on, note }); setEdit(true); }}>Değiştir</Button></div></div>;
  return <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); exec(() => setFollow({ id, followOn: v.on || null, followNote: v.note }), v.on ? "Hatırlatma kuruldu." : "Hatırlatma kaldırıldı.", () => setEdit(!v.on)); }}><Text label="Ne zaman" type="date" value={v.on} onChange={(x) => setV({ ...v, on: x })} /><Text label="Ne yapılacak" value={v.note} onChange={(x) => setV({ ...v, note: x })} placeholder="Yeni sezonu sor, ödemeyi hatırlat…" /><Button type="submit" size="s" disabled={busy || (!v.on && !on)}>{!v.on && on ? "Hatırlatmayı kaldır" : "Hatırlatma kur"}</Button></form>;
}
export function Notes({ id, rows }: { id: number; rows: { id: number; text: string; author: string; at: string }[] }) {
  const { busy, exec } = useRun(), [text, setText] = useState("");
  return (
    <><form onSubmit={(e) => { e.preventDefault(); exec(() => addNote({ customerId: id, text }), "Not eklendi.", () => setText("")); }}><textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} aria-label="Yeni not" placeholder="Görüşme notu, özel istek, anlaşılan koşul…" className={input} /><Button type="submit" size="s" className="mt-2" disabled={busy || !text.trim()}>Not ekle</Button></form>
      {rows.length > 0 && <ul className="mt-4 divide-y divide-line border-t border-line">{rows.map((n) => <li key={n.id} className="flex items-start gap-2 py-3"><div className="min-w-0 flex-1"><p className="text-sm break-words whitespace-pre-line">{n.text}</p><p className="mt-1 text-xs text-soft">{n.at}{n.author && `, ${n.author}`}</p></div><button type="button" aria-label="Notu sil" disabled={busy} onClick={() => { if (confirm("Not silinsin mi?")) exec(() => deleteNote(n.id), "Not silindi."); }} className={KILL}><Icon name="trash" className="size-4" /></button></li>)}</ul>}</>
  );
}
