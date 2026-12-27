"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "./button";
import { bulkProducts } from "@/lib/admin/actions/catalog";
import type { BulkInput } from "@/lib/admin/schemas";
import { NEW, SEASON, STATUS, type Options } from "./product-form";
import { Sign } from "./icons";
import { SEG, SEG_ITEM, STATUS_TONE, THUMB } from "./labels";
import { Badge, Confirm, Empty, input, useRun } from "./ui";

export type Row = { id: number; code: string; name: string; category: string; status: string; image: string; stock: string; tone: string; best: boolean; updated: string };
type Q = { q: string; durum: string; kategori: string; stok: string; sayfa: number };
const OPS = [["durum", "Durumu değiştir"], ["stok", "Stoğu yaz (her renk)"], ["kategori", "Kategoriye taşı"], ["koleksiyon", "Koleksiyona ekle"], ["cok-satan", "Çok satan işareti"], ["yeni", "Yeni etiketi"], ["sezon", "Sezonu değiştir"]] as const;

export function ProductList({ rows, total, pages, counts, q, options, canEdit }: { rows: Row[]; total: number; pages: number; counts: Record<string, number>; q: Q; options: Options; canEdit: boolean }) {
  const router = useRouter(), { busy, exec } = useRun(), [sel, setSel] = useState<number[]>([]), [op, setOp] = useState<(typeof OPS)[number][0]>("durum"), [val, setVal] = useState("yayinda"), [term, setTerm] = useState(q.q);
  const url = (v: Partial<Q>) => { const p = new URLSearchParams(); for (const [k, x] of Object.entries({ ...q, sayfa: 1, ...v })) if (x && !(k === "sayfa" && x === 1)) p.set(k, String(x)); return `/admin/urunler?${p}`; };
  const go = (v: Partial<Q>) => { setSel([]); router.push(url(v)); };
  const choices: Record<string, readonly (readonly [string, string])[]> = { durum: STATUS, kategori: options.categories.map((c) => [String(c.id), c.label]), koleksiyon: options.collections.map((c) => [String(c.id), c.name.tr ?? ""]), "cok-satan": [["1", "İşaretle"], ["0", "Kaldır"]], yeni: NEW, sezon: SEASON };
  const apply = () => { const value = op === "stok" || op === "kategori" || op === "koleksiyon" ? Number(val) : op === "cok-satan" ? val === "1" : val; exec(() => bulkProducts({ op, ids: sel, value } as BulkInput), `${sel.length} ürün güncellendi.`, () => setSel([])); };
  const all = rows.length > 0 && rows.every((r) => sel.includes(r.id));
  return (
    <>
      <nav aria-label="Durum" className={`${SEG} no-bar mb-3 w-fit max-w-full overflow-x-auto !bg-[#e6e8ec]`}>{[["", "Tümü"], STATUS[1], STATUS[0], STATUS[2]].map(([v, n]) => <Link key={v} href={url({ durum: v })} aria-current={q.durum === v ? "true" : undefined} className={`${SEG_ITEM} !flex items-center gap-1.5 whitespace-nowrap`}>{n}<span className="font-medium text-soft tabular-nums">{v ? counts[v] ?? 0 : Object.values(counts).reduce((a, b) => a + b, 0)}</span></Link>)}</nav>
      <div className="rounded-2xl border border-line bg-white shadow-xs">
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); go({ q: term.trim() }); }} className="grid grid-cols-2 gap-2 border-b border-line p-3 md:grid-cols-[1fr_auto_auto]">
        <span className="relative max-md:col-span-2"><Sign name="search" className="pointer-events-none absolute start-3 top-1/2 size-[1.125rem] -translate-y-1/2 text-soft" /><input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Ad, kod, renk ya da kategori ara" aria-label="Ürün ara" className={`${input} !ps-10`} /></span>
        <select aria-label="Kategori" value={q.kategori} onChange={(e) => go({ kategori: e.target.value })} className={input}><option value="">Tüm kategoriler</option>{options.categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <select aria-label="Stok" value={q.stok} onChange={(e) => go({ stok: e.target.value })} className={input}><option value="">Tüm stoklar</option><option value="tukendi">Tükenen</option><option value="sinirli">Azalan</option><option value="stokta">Stokta</option></select>
      </form>
      {sel.length > 0 && canEdit && (
        <div className="sticky top-14 z-20 flex flex-wrap items-center gap-2 border-b border-accent/20 bg-[#edf1fe] p-3 text-sm"><strong className="px-1">{sel.length} ürün</strong>
          <select aria-label="Toplu işlem" value={op} onChange={(e) => { const v = e.target.value as typeof op; setOp(v); setVal(v === "stok" ? "0" : choices[v][0]?.[0] ?? ""); }} className={`${input} !w-auto`}>{OPS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
          {op === "stok" ? <input aria-label="Stok" inputMode="numeric" value={val} onChange={(e) => setVal(e.target.value.replace(/\D/g, "").slice(0, 6))} className={`${input} !w-24`} /> : <select aria-label="Değer" value={val} onChange={(e) => setVal(e.target.value)} className={`${input} !w-auto max-w-56`}>{choices[op].map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>}
          <Button disabled={busy || val === ""} onClick={apply}>Uygula</Button><span className="flex-1" /><Confirm size="m" title={`${sel.length} ürün silinsin mi?`} text="Bu işlem geri alınamaz." disabled={busy} onYes={() => exec(() => bulkProducts({ op: "sil", ids: sel }), "Ürünler silindi.", () => setSel([]))}>Sil</Confirm><Button kind="text" onClick={() => setSel([])}>Seçimi bırak</Button></div>
      )}
        <table className="w-full text-sm max-md:table-fixed">
          <thead className="text-xs text-soft"><tr className="border-b border-line">{canEdit && <th className="w-10 py-2.5 ps-4 text-start"><input type="checkbox" aria-label="Tümünü seç" checked={all} onChange={() => setSel(all ? [] : rows.map((r) => r.id))} className="block" /></th>}<th className="px-3 py-2.5 text-start font-semibold">Ürün</th><th className="px-3 py-2.5 text-start font-semibold max-lg:hidden">Kategori</th><th className="px-3 py-2.5 text-start font-semibold max-md:hidden">Stok</th><th className="px-3 py-2.5 text-start font-semibold max-md:w-25 max-md:ps-0 max-md:text-end">Durum</th><th className="px-3 py-2.5 pe-5 text-end font-semibold max-lg:hidden">Güncelleme</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((r) => (
            <tr key={r.id} className={`transition-colors ${sel.includes(r.id) ? "bg-[#f4f6ff]" : "hover:bg-[#fafbfc]"}`}>{canEdit && <td className="py-3 ps-4"><input type="checkbox" aria-label={`${r.name} seç`} checked={sel.includes(r.id)} onChange={() => setSel(sel.includes(r.id) ? sel.filter((x) => x !== r.id) : [...sel, r.id])} className="block" /></td>}
              <td className="px-3 py-2.5 max-md:pe-1"><Link href={`/admin/urunler/${r.id}`} className="group flex items-center gap-3"><span className={`${THUMB} grid h-15 w-12 place-items-center text-soft/60`}>{r.image ? <Image src={r.image} alt="" fill sizes="48px" className="object-cover" /> : <Sign name="image" />}</span><span className="min-w-0"><span className="line-clamp-3 font-semibold md:line-clamp-2 group-hover:text-accent">{r.name}</span><span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-soft"><span className="break-all">{r.code}</span>{r.best && <span className="inline-flex items-center gap-1 text-warn"><Sign name="star" className="size-3.5" />Çok satan</span>}<span className={`md:hidden ${r.tone}`}>{r.stock}</span></span></span></Link></td>
              <td className="px-3 py-3 text-soft max-lg:hidden">{r.category}</td><td className={`px-3 py-3 whitespace-nowrap max-md:hidden ${r.tone}`}>{r.stock}</td><td className="px-3 py-3 max-md:ps-0 max-md:text-end"><Badge dot tone={STATUS_TONE[r.status]}>{STATUS.find((s) => s[0] === r.status)?.[1]}</Badge></td><td className="px-3 py-3 pe-5 text-end text-[0.8125rem] whitespace-nowrap text-soft max-lg:hidden">{r.updated}</td></tr>
          ))}</tbody>
        </table>
        {!rows.length && <Empty icon="search" title="Bu aramaya uyan ürün yok" text="Süzgeçleri temizleyip yeniden deneyin."><ButtonLink kind="quiet" size="s" href="/admin/urunler">Tüm ürünleri göster</ButtonLink></Empty>}
        <div className="flex min-h-14 items-center justify-between border-t border-line px-4 text-[0.8125rem] text-soft"><span>{total} ürün</span>{pages > 1 && <span className="flex items-center gap-2">{q.sayfa > 1 && <ButtonLink kind="quiet" size="s" href={url({ sayfa: q.sayfa - 1 })}>Önceki</ButtonLink>}{q.sayfa} / {pages}{q.sayfa < pages && <ButtonLink kind="quiet" size="s" href={url({ sayfa: q.sayfa + 1 })}>Sonraki</ButtonLink>}</span>}</div>
      </div>
    </>
  );
}
