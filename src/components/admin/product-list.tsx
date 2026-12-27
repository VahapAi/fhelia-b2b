"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { bulkProducts } from "@/lib/admin/actions/catalog";
import type { BulkInput } from "@/lib/admin/schemas";
import { NEW, SEASON, STATUS, type Options } from "./product-form";
import { Confirm, input, useRun } from "./ui";

export type Row = { id: number; code: string; name: string; category: string; status: string; image: string; stock: string; tone: string; best: boolean; updated: string };
type Q = { q: string; durum: string; kategori: string; stok: string; sayfa: number };
const OPS = [["durum", "Durumu değiştir"], ["stok", "Stoğu yaz (her renk)"], ["kategori", "Kategoriye taşı"], ["koleksiyon", "Koleksiyona ekle"], ["cok-satan", "Çok satan işareti"], ["yeni", "Yeni etiketi"], ["sezon", "Sezonu değiştir"]] as const;

export function ProductList({ rows, total, pages, q, options, canEdit }: { rows: Row[]; total: number; pages: number; q: Q; options: Options; canEdit: boolean }) {
  const router = useRouter(), { busy, exec } = useRun(), [sel, setSel] = useState<number[]>([]), [op, setOp] = useState<(typeof OPS)[number][0]>("durum"), [val, setVal] = useState("yayinda"), [term, setTerm] = useState(q.q);
  const url = (v: Partial<Q>) => { const p = new URLSearchParams(); for (const [k, x] of Object.entries({ ...q, sayfa: 1, ...v })) if (x && !(k === "sayfa" && x === 1)) p.set(k, String(x)); return `/admin/urunler?${p}`; };
  const go = (v: Partial<Q>) => { setSel([]); router.push(url(v)); };
  const choices: Record<string, readonly (readonly [string, string])[]> = { durum: STATUS, kategori: options.categories.map((c) => [String(c.id), c.label]), koleksiyon: options.collections.map((c) => [String(c.id), c.name.tr ?? ""]), "cok-satan": [["1", "İşaretle"], ["0", "Kaldır"]], yeni: NEW, sezon: SEASON };
  const apply = () => { const value = op === "stok" || op === "kategori" || op === "koleksiyon" ? Number(val) : op === "cok-satan" ? val === "1" : val; exec(() => bulkProducts({ op, ids: sel, value } as BulkInput), `${sel.length} ürün güncellendi.`, () => setSel([])); };
  const all = rows.length > 0 && rows.every((r) => sel.includes(r.id));
  return (
    <>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); go({ q: term.trim() }); }} className="mb-4 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
        <input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Ad, kod, renk ya da kategori ara" aria-label="Ürün ara" className={input} />
        <select aria-label="Durum" value={q.durum} onChange={(e) => go({ durum: e.target.value })} className={input}><option value="">Tüm durumlar</option>{STATUS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
        <select aria-label="Kategori" value={q.kategori} onChange={(e) => go({ kategori: e.target.value })} className={input}><option value="">Tüm kategoriler</option>{options.categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <select aria-label="Stok" value={q.stok} onChange={(e) => go({ stok: e.target.value })} className={input}><option value="">Tüm stoklar</option><option value="tukendi">Tükenen</option><option value="sinirli">Azalan</option><option value="stokta">Stokta</option></select>
      </form>
      {sel.length > 0 && canEdit && (
        <div className="sticky top-14 z-20 mb-4 flex flex-wrap items-center gap-2 bg-sand p-3 text-sm lg:top-0"><strong>{sel.length} ürün</strong>
          <select aria-label="Toplu işlem" value={op} onChange={(e) => { const v = e.target.value as typeof op; setOp(v); setVal(v === "stok" ? "0" : choices[v][0]?.[0] ?? ""); }} className={`${input} !w-auto`}>{OPS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
          {op === "stok" ? <input aria-label="Stok" inputMode="numeric" value={val} onChange={(e) => setVal(e.target.value.replace(/\D/g, "").slice(0, 6))} className={`${input} !w-24`} /> : <select aria-label="Değer" value={val} onChange={(e) => setVal(e.target.value)} className={`${input} !w-auto max-w-56`}>{choices[op].map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>}
          <Button size="s" className="min-h-10" disabled={busy || val === ""} onClick={apply}>Uygula</Button><span className="flex-1" /><Confirm title={`${sel.length} ürün silinsin mi?`} text="Bu işlem geri alınamaz." disabled={busy} onYes={() => exec(() => bulkProducts({ op: "sil", ids: sel }), "Ürünler silindi.", () => setSel([]))}>Sil</Confirm><Button kind="text" onClick={() => setSel([])}>Seçimi bırak</Button></div>
      )}
      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-start text-xs text-soft"><tr>{canEdit && <th className="w-10 p-3"><input type="checkbox" aria-label="Tümünü seç" checked={all} onChange={() => setSel(all ? [] : rows.map((r) => r.id))} className="size-4 accent-ink" /></th>}<th className="p-3 text-start font-semibold">Ürün</th><th className="p-3 text-start font-semibold max-md:hidden">Kategori</th><th className="p-3 text-start font-semibold">Stok</th><th className="p-3 text-start font-semibold">Durum</th><th className="p-3 text-start font-semibold max-lg:hidden">Güncelleme</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((r) => (
            <tr key={r.id} className={sel.includes(r.id) ? "bg-fill" : "hover:bg-paper"}>{canEdit && <td className="p-3"><input type="checkbox" aria-label={`${r.name} seç`} checked={sel.includes(r.id)} onChange={() => setSel(sel.includes(r.id) ? sel.filter((x) => x !== r.id) : [...sel, r.id])} className="size-4 accent-ink" /></td>}
              <td className="p-2"><Link href={`/admin/urunler/${r.id}`} className="flex min-w-48 items-center gap-3"><span className="relative h-14 w-10 shrink-0 bg-fill">{r.image && <Image src={r.image} alt="" fill sizes="40px" className="object-cover" />}</span><span><span className="font-semibold underline-offset-4 hover:underline">{r.name}</span><span className="block text-xs text-soft">{r.code}{r.best ? " · Çok satan" : ""}</span></span></Link></td>
              <td className="p-3 text-soft max-md:hidden">{r.category}</td><td className={`p-3 whitespace-nowrap ${r.tone}`}>{r.stock}</td><td className="p-3">{STATUS.find((s) => s[0] === r.status)?.[1]}</td><td className="p-3 whitespace-nowrap text-soft max-lg:hidden">{r.updated}</td></tr>
          ))}</tbody>
        </table>
        {!rows.length && <p className="py-14 text-center text-sm text-soft">Bu aramaya uyan ürün yok.</p>}
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-soft"><span>{total} ürün</span>{pages > 1 && <span className="flex items-center gap-2">{q.sayfa > 1 && <ButtonLink kind="quiet" size="s" href={url({ sayfa: q.sayfa - 1 })}>Önceki</ButtonLink>}{q.sayfa} / {pages}{q.sayfa < pages && <ButtonLink kind="quiet" size="s" href={url({ sayfa: q.sayfa + 1 })}>Sonraki</ButtonLink>}</span>}</div>
    </>
  );
}
