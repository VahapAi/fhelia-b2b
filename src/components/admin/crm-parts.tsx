"use client";
import Link from "next/link";
import { useState } from "react";
import { addPayment, deletePayment } from "@/lib/admin/actions/crm";
import type { OrderRow } from "@/lib/admin/crm";
import { CURRENCIES, CURRENCY_NAMES, day, FIRM, formatMoney, METHOD_NAMES, METHODS, moneyInput, ORDER_NAMES, orderNo, parseMoney, today, type Currency, type Method } from "@/lib/crm";
import { Button } from "./button";
import { Sign } from "./icons";
import { ORDER_TONE } from "./labels";
import { Badge, Confirm, DialogHead, Field, input, notify, Select, Text, useRun } from "./ui";
import { Sheet } from "@/components/ui/sheet";

/** Tutar kutusu: 1.250,50 ya da 1250.5 yazılabilir. Değer kuruş olarak tutulur. */
export function Money({ value, onChange, label, currency, className = "", ...p }: { value: number | null; onChange: (v: number | null) => void; label: string; currency: Currency; className?: string; disabled?: boolean; autoFocus?: boolean }) {
  const [draft, setDraft] = useState<string | null>(null), bad = draft !== null && draft.trim() !== "" && parseMoney(draft) === null;
  return <span className={`relative block ${className}`}><input {...p} inputMode="decimal" aria-label={label} aria-invalid={bad || undefined} value={draft ?? moneyInput(value)} placeholder="0" onChange={(e) => { const v = e.target.value.slice(0, 18), n = parseMoney(v); setDraft(v); if (!v.trim()) onChange(null); else if (n !== null) onChange(n); }} onBlur={() => { if (bad) notify("Tutarı 1250,50 biçiminde yazın.", true); setDraft(null); }} className={`${input} !pe-8 text-end tabular-nums ${bad ? "!border-danger" : ""}`} /><span aria-hidden className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-sm text-soft">{{ TRY: "₺", USD: "$", EUR: "€" }[currency]}</span></span>;
}
/** Ödeme durumu yalnızca borç sayılan siparişlerde yazılır */
export function PaidBadge({ o }: { o: Pick<OrderRow, "status" | "total" | "paid" | "unpriced"> }) {
  if (!FIRM.includes(o.status)) return null;
  if (o.unpriced) return <Badge tone="warn">Fiyat eksik</Badge>;
  if (!o.total) return null;
  return o.paid >= o.total ? <Badge tone="good">Ödendi</Badge> : <Badge tone={o.paid ? "warn" : "danger"}>{o.paid ? "Kısmi ödeme" : "Ödenmedi"}</Badge>;
}
export const OrderTotal = ({ o }: { o: Pick<OrderRow, "total" | "currency" | "unpriced"> }) => (o.unpriced && !o.total ? <span className="font-normal text-soft">Fiyat yok</span> : <>{formatMoney(o.total, o.currency)}</>);
export const OrderLines = ({ rows, named }: { rows: OrderRow[]; named?: boolean }) => (
  <ul className="-mx-2 space-y-0.5">{rows.map((o) => <li key={o.id}><Link href={`/admin/siparisler/${o.id}`} className="flex items-center gap-3 rounded-xl p-2 text-sm hover:bg-paper"><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{named ? o.customer : orderNo(o.id)}</span><span className="block text-xs text-soft">{named && `${orderNo(o.id)}, `}{day(o.orderedOn)}, {o.pieces} adet</span></span><span className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3"><span className="font-semibold tabular-nums"><OrderTotal o={o} /></span><Badge dot tone={ORDER_TONE[o.status]}>{ORDER_NAMES[o.status]}</Badge></span></Link></li>)}</ul>
);

export type Payment = { id: number; orderId: number | null; amount: number; currency: Currency; method: Method; paidOn: string; note: string; author: string };
export function Payments({ rows, customerId, order, currency, left, disabled }: { rows: Payment[]; customerId: number; order?: { id: number }; currency: Currency; left?: number; disabled?: string }) {
  const { busy, exec } = useRun(), [open, setOpen] = useState(false);
  return (
    <>
      {rows.length ? <ul className="divide-y divide-line text-sm">{rows.map((p) => <li key={p.id} className="flex items-center gap-2 py-2"><span className="min-w-0 flex-1"><span className="block font-semibold tabular-nums">{formatMoney(p.amount, p.currency)}</span><span className="block text-xs text-soft">{day(p.paidOn)}, {METHOD_NAMES[p.method]}{!order && p.orderId && <>, <Link href={`/admin/siparisler/${p.orderId}`} className="font-semibold text-accent hover:underline">{orderNo(p.orderId)}</Link></>}{p.author && `, ${p.author}`}{p.note && <span className="block break-words">{p.note}</span>}</span></span><Confirm title="Ödeme silinsin mi?" text={`${formatMoney(p.amount, p.currency)} tutarındaki ödeme kaydı silinir, bakiye yeniden hesaplanır.`} disabled={busy} onYes={() => exec(() => deletePayment(p.id), "Ödeme silindi.")}>Sil</Confirm></li>)}</ul> : <p className="text-sm text-soft">Henüz ödeme girilmedi.</p>}
      <Button kind="quiet" size="s" className="mt-3" disabled={!!disabled} title={disabled} onClick={() => setOpen(true)}><Sign name="plus" className="size-4" />Ödeme ekle</Button>
      {disabled && <p className="mt-2 text-xs text-soft">{disabled}</p>}
      <Sheet open={open} onClose={() => setOpen(false)} label="Ödeme ekle" side="up"><PaymentForm customerId={customerId} orderId={order?.id ?? null} currency={currency} left={left} onClose={() => setOpen(false)} /></Sheet>
    </>
  );
}
function PaymentForm({ customerId, orderId, currency, left, onClose }: { customerId: number; orderId: number | null; currency: Currency; left?: number; onClose: () => void }) {
  const { busy, exec } = useRun(), [p, setP] = useState({ amount: (left && left > 0 ? left : null) as number | null, currency, method: "havale" as Method, paidOn: today(), note: "" });
  const save = () => exec(() => addPayment({ ...p, amount: p.amount ?? 0, customerId, orderId }), "Ödeme kaydedildi.", onClose);
  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}><DialogHead title="Ödeme ekle" onClose={onClose} />
      <div className="grid grid-cols-2 gap-4 p-5"><Field label="Tutar"><Money autoFocus label="Tutar" currency={p.currency} value={p.amount} onChange={(amount) => setP({ ...p, amount })} /></Field>
        {orderId ? <Text label="Tarih" type="date" max={today()} value={p.paidOn} onChange={(paidOn) => setP({ ...p, paidOn })} /> : <Select label="Para birimi" value={p.currency} onChange={(v) => setP({ ...p, currency: v as Currency })} options={CURRENCIES.map((c) => [c, CURRENCY_NAMES[c]] as const)} />}
        <Select label="Ödeme şekli" className={orderId ? "col-span-2" : ""} value={p.method} onChange={(v) => setP({ ...p, method: v as Method })} options={METHODS.map((m) => [m, METHOD_NAMES[m]] as const)} />
        {!orderId && <Text label="Tarih" type="date" max={today()} value={p.paidOn} onChange={(paidOn) => setP({ ...p, paidOn })} />}
        <Text label="Not" className="col-span-2" value={p.note} onChange={(note) => setP({ ...p, note })} placeholder="Banka, çek vadesi…" /></div>
      <div className="flex justify-end gap-2 border-t border-line p-4"><Button kind="quiet" onClick={onClose}>Vazgeç</Button><Button type="submit" disabled={busy}>Ödemeyi kaydet</Button></div>
    </form>
  );
}
