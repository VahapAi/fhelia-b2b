"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { findProducts } from "@/lib/admin/actions/catalog";
import { deleteOrder, findCustomers, orderProduct, readOrderMessage, saveOrder } from "@/lib/admin/actions/crm";
import type { CustomerPick, OrderProduct, OrderQ, OrderRow } from "@/lib/admin/crm";
import type { SaleInput } from "@/lib/admin/schemas";
import { CURRENCIES, CURRENCY_NAMES, day, FIRM, formatMoney, linePieces, lineTotal, ORDER_NAMES, ORDER_STATUSES, orderMessage, orderNo, orderTotals, type Currency, type NameMap, type OrderLine, type OrderStatus, type StockUse } from "@/lib/crm";
import { LANG_NAMES } from "@/lib/i18n/config";
import { packLabel, unitPieces } from "@/lib/pack";
import { waUrl } from "@/lib/whatsapp";
import { Button, ButtonA, ButtonLink } from "./button";
import { Money, OrderTotal, PaidBadge, Payments, type Payment } from "./crm-parts";
import { Sign } from "./icons";
import { KILL, ORDER_TONE, SEG, SEG_ITEM, THUMB } from "./labels";
import { SaveBar } from "./product-form";
import { Avatar } from "./shell";
import { Badge, Confirm, DialogHead, Empty, Field, input, notify, Panel, Select, Text, useLeaveGuard, useRun } from "./ui";

/* ── Liste ── */
const TABS: [string, string][] = [["", "Tümü"], ["acik", "Açık"], ...ORDER_STATUSES.map((s): [string, string] => [s, ORDER_NAMES[s]])];
export function OrderList({ rows, total, pages, counts, q }: { rows: OrderRow[]; total: number; pages: number; counts: Record<string, number>; q: OrderQ }) {
  const router = useRouter(), [term, setTerm] = useState(q.q), all = Object.values(counts).reduce((a, b) => a + b, 0), closed = (counts.teslim ?? 0) + (counts.iptal ?? 0);
  const url = (v: Partial<OrderQ>) => { const p = new URLSearchParams(); for (const [k, x] of Object.entries({ ...q, sayfa: 1, ...v })) if (x && !(k === "sayfa" && x === 1)) p.set(k, String(x)); return `/admin/siparisler?${p}`; };
  return (
    <>
      <nav aria-label="Durum" className={`${SEG} no-bar mb-3 w-fit max-w-full overflow-x-auto !bg-[#e6e8ec]`}>{TABS.map(([v, n]) => <Link key={v} href={url({ durum: v })} aria-current={q.durum === v ? "true" : undefined} className={`${SEG_ITEM} !flex items-center gap-1.5 whitespace-nowrap`}>{n}<span className="font-medium text-soft tabular-nums">{!v ? all : v === "acik" ? all - closed : counts[v] ?? 0}</span></Link>)}</nav>
      <div className="rounded-2xl border border-line bg-white shadow-xs">
        <form onSubmit={(e) => { e.preventDefault(); router.push(url({ q: term.trim() })); }} className="border-b border-line p-3"><span className="relative block"><Sign name="search" className="pointer-events-none absolute start-3 top-1/2 size-[1.125rem] -translate-y-1/2 text-soft" /><input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Müşteri, sipariş no ya da ürün ara" aria-label="Sipariş ara" className={`${input} !ps-10`} /></span></form>
        {rows.length > 0 && <table className="w-full text-sm max-md:table-fixed">
          <thead className="text-xs text-soft"><tr className="border-b border-line"><th className="px-4 py-2.5 text-start font-semibold">Sipariş</th><th className="px-3 py-2.5 text-start font-semibold max-md:hidden">Tarih</th><th className="px-3 py-2.5 text-end font-semibold max-md:hidden">Adet</th><th className="px-3 py-2.5 text-end font-semibold max-md:w-34 max-md:px-4">Tutar</th><th className="px-3 py-2.5 text-start font-semibold max-lg:hidden">Ödeme</th><th className="px-4 py-2.5 text-end font-semibold max-md:hidden">Durum</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((o) => <tr key={o.id} className="hover:bg-[#fafbfc]"><td className="px-4 py-3"><Link href={`/admin/siparisler/${o.id}`} className="group block"><span className="block font-semibold break-words group-hover:text-accent">{o.customer}</span><span className="block text-xs text-soft">{orderNo(o.id)}<span className="md:hidden">, {day(o.orderedOn)}, {o.pieces} adet</span></span></Link></td>
            <td className="px-3 py-3 whitespace-nowrap text-soft max-md:hidden">{day(o.orderedOn)}</td><td className="px-3 py-3 text-end tabular-nums max-md:hidden">{o.pieces}</td><td className="px-3 py-3 text-end font-semibold whitespace-nowrap tabular-nums max-md:px-4"><OrderTotal o={o} /><span className="mt-1 flex justify-end font-normal md:hidden"><Badge dot tone={ORDER_TONE[o.status]}>{ORDER_NAMES[o.status]}</Badge></span></td><td className="px-3 py-3 max-lg:hidden"><PaidBadge o={o} /></td><td className="px-4 py-3 text-end max-md:hidden"><Badge dot tone={ORDER_TONE[o.status]}>{ORDER_NAMES[o.status]}</Badge></td></tr>)}</tbody>
        </table>}
        {!rows.length && (all ? <Empty icon="search" title="Bu aramaya uyan sipariş yok"><ButtonLink kind="quiet" size="s" href="/admin/siparisler">Tüm siparişleri göster</ButtonLink></Empty> : <Empty icon="bag" title="Henüz sipariş yok" text="WhatsApp'tan gelen siparişi girin. Siteden gelen mesajı yapıştırırsanız ürünler kendiliğinden dolar."><ButtonLink size="s" href="/admin/siparisler/yeni">Sipariş gir</ButtonLink></Empty>)}
        {rows.length > 0 && <div className="flex min-h-14 items-center justify-between border-t border-line px-4 text-[0.8125rem] text-soft"><span>{total} sipariş</span>{pages > 1 && <span className="flex items-center gap-2">{q.sayfa > 1 && <ButtonLink kind="quiet" size="s" href={url({ sayfa: q.sayfa - 1 })}>Önceki</ButtonLink>}{q.sayfa} / {pages}{q.sayfa < pages && <ButtonLink kind="quiet" size="s" href={url({ sayfa: q.sayfa + 1 })}>Sonraki</ButtonLink>}</span>}</div>}
      </div>
    </>
  );
}

/* ── Sipariş formu ── */
const Units = ({ label, value, onChange, autoFocus }: { label: string; value: number; onChange: (n: number) => void; autoFocus?: boolean }) => <input autoFocus={autoFocus} inputMode="numeric" aria-label={label} value={value || ""} placeholder="0" onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 5)))} onFocus={(e) => e.target.select()} className={`${input} !w-14 !px-1 text-center tabular-nums ${value ? "!border-accent bg-accent/5 font-semibold" : ""}`} />;
const setUnits = (sizes: OrderLine["sizes"], size: string, units: number, order: string[]) => [...sizes.filter((x) => x.size !== size), ...(units ? [{ size, units }] : [])].sort((a, b) => order.indexOf(a.size) - order.indexOf(b.size));
/** Beden kutuları. Seri satışta ve elle yazılan üründe tek kutu vardır. */
function Sizes({ line, onChange, focus }: { line: Pick<OrderLine, "saleUnit" | "pack" | "sizes" | "name" | "colorName">; onChange: (s: OrderLine["sizes"]) => void; focus?: boolean }) {
  const one = line.saleUnit === "seri" || !line.pack.length, list = one ? [""] : [...new Set([...line.pack.map((x) => x.size), ...line.sizes.map((x) => x.size)])], who = [line.name, line.colorName].filter(Boolean).join(" ");
  return <div className="flex flex-wrap items-end gap-x-2 gap-y-1.5">{list.map((s, i) => <label key={s} className="flex flex-col items-center gap-0.5 text-xs font-semibold text-soft">{s || (line.saleUnit === "seri" ? "Seri" : "Adet")}<Units autoFocus={focus && i === 0} label={`${who} ${s || (line.saleUnit === "seri" ? "seri" : "adet")}`} value={line.sizes.find((x) => x.size === s)?.units ?? 0} onChange={(n) => onChange(setUnits(line.sizes, s, n, list))} /></label>)}{line.saleUnit === "seri" && <span className="pb-2.5 text-xs text-soft">1 seri = {unitPieces("seri", line.pack)} adet ({packLabel(line.pack)})</span>}</div>;
}
/** React listesi için geçici anahtar; sunucuya gitmez */
type Line = OrderLine & { k: number };
let last = 0;
const keyed = (l: OrderLine): Line => ({ ...l, k: ++last });
const bare = ({ productId, code, name, image, color, colorName, saleUnit, pack, sizes, price }: OrderLine): OrderLine => ({ productId, code, name, image, color, colorName, saleUnit, pack, sizes, price });

export type SaleDraft = Omit<SaleInput, "customerId" | "newCustomer">;
type Extra = { status: OrderStatus; stockUse: StockUse[] | null; payments: Payment[]; names: NameMap; author: string; canDelete: boolean };
export function OrderForm({ initial, customer: first, tracking, extra }: { initial: SaleDraft; customer: CustomerPick | null; tracking: boolean; extra?: Extra }) {
  const router = useRouter(), { busy, exec } = useRun();
  const [o, setO] = useState(() => ({ ...initial, items: initial.items.map(keyed) })), [customer, setCustomer] = useState(first), [fresh, setFresh] = useState<{ name: string; contact: string; phone: string } | null>(null), [win, setWin] = useState<"" | "urun" | "mesaj">(""), [short, setShort] = useState<string[]>([]);
  const set = (v: Partial<typeof o>) => setO((x) => ({ ...x, ...v })), line = (k: number, v: Partial<OrderLine>) => setO((x) => ({ ...x, items: x.items.map((l) => (l.k === k ? { ...l, ...v } : l)) }));
  const body = (): SaleInput => ({ ...o, items: o.items.map(bare), customerId: customer?.id ?? null, newCustomer: customer ? null : fresh });
  const print = JSON.stringify(body()), [saved, setSaved] = useState(print), dirty = print !== saved;
  useLeaveGuard(dirty && !busy);
  const t = orderTotals(o), paid = extra?.payments.reduce((n, p) => n + p.amount, 0) ?? 0, cur = o.currency, f = (v: number) => formatMoney(v, cur), firm = FIRM.includes(o.status);
  const save = (force = false) => {
    if (!customer && !fresh) return notify("Önce müşteriyi seçin.", true);
    const empty = o.items.find((l) => !l.sizes.length);
    if (empty) return notify(`“${empty.name || "Elle eklenen ürün"}” için adet yazın ya da satırı silin.`, true);
    exec(() => saveOrder({ ...body(), force }), undefined, (r) => { if (!r.id) return setShort(r.short); setShort([]); setSaved(print); notify(`${o.id ? "Sipariş kaydedildi." : "Sipariş oluşturuldu."}${r.moved < 0 ? " Stoktan düşüldü." : r.moved > 0 ? " Stok geri eklendi." : ""}`); if (!o.id) router.replace(`/admin/siparisler/${r.id}`); });
  };
  /** Aynı ürünün aynı rengi zaten varsa adetler o satıra eklenir. */
  const add = (list: OrderLine[]) => setO((x) => {
    let items = x.items;
    for (const n of list) {
      const old = n.productId ? items.find((l) => l.productId === n.productId && l.color === n.color && l.colorName === n.colorName && l.saleUnit === n.saleUnit) : undefined;
      if (!old) { items = [...items, keyed(n)]; continue; }
      const sizes = n.sizes.reduce((all, s) => setUnits(all, s.size, (all.find((y) => y.size === s.size)?.units ?? 0) + s.units, old.pack.map((p) => p.size)), old.sizes);
      items = items.map((l) => (l === old ? { ...l, sizes, price: n.price ?? l.price } : l));
    }
    return { ...x, items };
  });
  const use = extra?.stockUse, lack = use?.reduce((n, u) => n + u.units - u.taken, 0) ?? 0, wasFirm = !!extra && FIRM.includes(extra.status);
  const stockNote = use ? (firm ? `Ürünler stoktan düşüldü.${lack ? ` ${lack} eksik çıktı.` : ""}` : "Kaydedince ürünler stoğa geri eklenir.") : !tracking ? "Stok takibi kapalı, sipariş stoktan düşmez." : wasFirm ? "Stok takibi açılmadan onaylandı, stoktan düşülmedi." : firm ? "Kaydedince stoktan düşer." : "Onaylanınca stoktan düşer.";
  const text = o.id && !dirty ? orderMessage({ ...o, id: o.id }, customer?.lang ?? "tr", extra?.names) : "";
  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 pb-24 lg:gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4 lg:space-y-5">
          <Panel icon="contact" title="Müşteri">
            {customer ? <div className="flex flex-wrap items-center gap-3"><Avatar name={customer.name} className="size-10 bg-accent/10 text-accent" /><div className="min-w-0 flex-1 text-sm"><Link href={`/admin/musteriler/${customer.id}`} className="font-semibold break-words hover:text-accent">{customer.name}</Link><p className="text-xs text-soft">{[customer.contact, customer.phone, customer.city].filter(Boolean).join(", ")}</p></div><Button kind="quiet" size="s" onClick={() => setCustomer(null)}>Değiştir</Button></div>
              : fresh ? <div><div className="grid gap-4 sm:grid-cols-3"><Text label="Firma ya da müşteri adı" autoFocus value={fresh.name} onChange={(name) => setFresh({ ...fresh, name })} /><Text label="Telefon / WhatsApp" type="tel" value={fresh.phone} onChange={(phone) => setFresh({ ...fresh, phone })} /><Text label="Yetkili kişi" value={fresh.contact} onChange={(contact) => setFresh({ ...fresh, contact })} /></div><div className="mt-3 flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-soft">Müşteri, siparişle birlikte kaydedilir. Diğer bilgileri sonra ekleyebilirsiniz.</p><Button kind="text" onClick={() => setFresh(null)}>Kayıtlı müşteri seç</Button></div></div>
              : <CustomerSearch onPick={(c) => { setCustomer(c); if (!o.id && !o.items.some((l) => l.price !== null)) set({ currency: c.currency }); }} onNew={(name) => setFresh(/^[+\d\s()-]{6,}$/.test(name) ? { name: "", contact: "", phone: name } : { name, contact: "", phone: "" })} />}
          </Panel>
          <Panel icon="bag" title="Ürünler" text={o.items.length ? `${o.items.length} satır, ${t.pieces} adet` : undefined} aside={<Button kind="quiet" size="s" onClick={() => setWin("mesaj")}><Sign name="chat" className="size-4" />WhatsApp mesajından doldur</Button>}>
            {o.items.length > 0 && <ul className="divide-y divide-line border-y border-line">{o.items.map((l) => (
              <li key={l.k} className="flex gap-3 py-4"><span className={`${THUMB} grid h-16 w-12 place-items-center text-soft/60`}>{l.image ? <Image src={l.image} alt="" fill sizes="48px" className="object-cover" /> : <Sign name="image" />}</span>
                <div className="min-w-0 flex-1"><div className="flex items-start gap-2"><div className="min-w-0 flex-1">{l.productId || l.code ? <><p className="text-sm font-semibold break-words">{l.name}</p><p className="text-xs text-soft">{[l.code, l.colorName].filter(Boolean).join(", ")}</p></> : <div className="grid gap-2 sm:grid-cols-2"><input value={l.name} onChange={(e) => line(l.k, { name: e.target.value })} aria-label="Ürün adı" placeholder="Ürün adı" className={input} /><input value={l.colorName} onChange={(e) => line(l.k, { colorName: e.target.value })} aria-label="Renk, beden" placeholder="Renk, beden" className={input} /></div>}</div><button type="button" aria-label={`${l.name || "Ürün"} ${l.colorName} satırını sil`} onClick={() => setO((x) => ({ ...x, items: x.items.filter((y) => y.k !== l.k) }))} className={`-mt-1 ${KILL}`}><Icon name="trash" className="size-4" /></button></div>
                  <div className="mt-2.5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3"><Sizes line={l} onChange={(sizes) => line(l.k, { sizes })} /><div className="ms-auto flex items-end gap-4"><label className="text-xs font-semibold text-soft">Adet fiyatı<Money label={`${l.name} ${l.colorName} adet fiyatı`} currency={cur} value={l.price} onChange={(price) => line(l.k, { price })} className="mt-0.5 w-28 font-normal text-ink" /></label><p className="min-w-20 pb-2 text-end text-sm"><span className="block text-xs text-soft">{linePieces(l)} adet</span><strong className="tabular-nums">{l.price === null ? "-" : f(lineTotal(l))}</strong></p></div></div>
                </div></li>
            ))}</ul>}
            {!o.items.length && <Empty icon="box" title="Siparişe ürün ekleyin" text="Katalogdan seçin ya da siteden gelen WhatsApp mesajını yapıştırın." />}
            <div className="mt-4 flex flex-wrap gap-2"><Button size="s" onClick={() => setWin("urun")}><Sign name="plus" className="size-4" />Katalogdan ekle</Button><Button kind="quiet" size="s" onClick={() => add([{ productId: null, code: "", name: "", image: "", color: "", colorName: "", saleUnit: "adet", pack: [], sizes: [], price: null }])}>Elle ürün yaz</Button></div>
          </Panel>
          <Panel icon="file" title="Sipariş notu"><textarea rows={3} value={o.note} onChange={(e) => set({ note: e.target.value })} aria-label="Sipariş notu" placeholder="Paketleme, etiket, özel istek… Müşteri görmez." className={input} /></Panel>
        </div>
        <div className="space-y-4 lg:space-y-5 xl:sticky xl:top-20">
          <Panel icon="list" title="Durum"><div className="space-y-4"><Select label="Sipariş durumu" help={firm ? undefined : o.status === "yeni" ? "Onaylanana kadar müşterinin borcuna yazılmaz." : "İptal edilen sipariş borca yazılmaz."} value={o.status} onChange={(v) => set({ status: v as OrderStatus })} options={ORDER_STATUSES.map((s) => [s, ORDER_NAMES[s]] as const)} />{o.status !== "iptal" || use ? <p className={`!mt-2 flex items-center gap-1.5 text-xs ${lack ? "text-warn" : "text-soft"}`}><Sign name="box" className="size-3.5" />{stockNote}</p> : null}<Text label="Sipariş tarihi" type="date" value={o.orderedOn} onChange={(orderedOn) => set({ orderedOn })} />
            {(["kargoda", "teslim"].includes(o.status) || o.carrier || o.tracking) && <div className="grid grid-cols-2 gap-3"><Text label="Kargo firması" value={o.carrier} onChange={(carrier) => set({ carrier })} /><Text label="Takip no" value={o.tracking} onChange={(tracking) => set({ tracking })} /></div>}</div></Panel>
          <Panel icon="wallet" title="Tutar">
            <div className="space-y-3 text-sm"><Select label="Para birimi" value={cur} onChange={(v) => { set({ currency: v as Currency }); if (o.items.some((l) => l.price !== null)) notify("Para birimi değişti. Fiyatlar çevrilmedi, kontrol edin."); }} options={CURRENCIES.map((c) => [c, CURRENCY_NAMES[c]] as const)} />
              <p className="flex justify-between"><span>Ara toplam ({t.pieces} adet)</span><span className="tabular-nums">{f(t.sum)}</span></p>
              <div className="flex items-center justify-between gap-3"><span>İndirim</span><Money label="İndirim" currency={cur} value={o.discount || null} onChange={(v) => set({ discount: v ?? 0 })} className="w-32" /></div>
              <div className="flex items-center justify-between gap-3"><span>Kargo ücreti</span><Money label="Kargo ücreti" currency={cur} value={o.shipping || null} onChange={(v) => set({ shipping: v ?? 0 })} className="w-32" /></div>
              <p className="flex items-baseline justify-between border-t border-line pt-3 text-base font-bold"><span>Toplam</span><span className={`tabular-nums ${t.total < 0 ? "text-danger" : ""}`}>{f(t.total)}</span></p>
              {t.unpriced > 0 && o.items.length > 0 && <p className="text-xs text-warn">{t.unpriced} satırda fiyat yok, toplam eksik.</p>}
              {paid > 0 && <><p className="flex justify-between text-good"><span>Ödenen</span><span className="tabular-nums">{f(paid)}</span></p><p className="flex justify-between font-semibold"><span>{t.total - paid < 0 ? "Fazla ödeme" : "Kalan"}</span><span className="tabular-nums">{f(Math.abs(t.total - paid))}</span></p></>}
            </div>
          </Panel>
          {o.id && extra && customer && <Panel icon="wallet" title="Ödemeler"><Payments key={`${t.total - paid}${cur}`} rows={extra.payments} customerId={customer.id} order={{ id: o.id }} currency={cur} left={t.total - paid} disabled={dirty ? "Ödeme eklemek için önce siparişi kaydedin." : undefined} /></Panel>}
          {o.id && extra && <Panel icon="send" title="Müşteriye gönder" text={customer ? `Özet ${LANG_NAMES[customer.lang]} yazılır` : undefined}>
            {dirty ? <p className="text-sm text-soft">Göndermek için önce siparişi kaydedin.</p> : <div className="flex flex-wrap gap-2">{customer?.phoneKey ? <ButtonA size="s" href={waUrl(customer.phoneKey, text)} target="_blank" rel="noreferrer"><Sign name="chat" className="size-4" />WhatsApp&apos;tan gönder</ButtonA> : <p className="w-full text-sm text-soft">Müşterinin telefonu kayıtlı değil.</p>}<Button kind="quiet" size="s" onClick={() => navigator.clipboard.writeText(text).then(() => notify("Özet kopyalandı."), () => notify("Kopyalanamadı.", true))}>Özeti kopyala</Button></div>}
          </Panel>}
          {o.id && extra && <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-soft"><span>{extra.author && `Giren: ${extra.author}`}</span>{extra.canDelete && <Confirm title={`${orderNo(o.id)} silinsin mi?`} text={`Sipariş kalıcı olarak silinir.${use ? (extra.status === "teslim" ? " Teslim edildiği için stok geri eklenmez." : " Ürünler stoğa geri eklenir.") : ""} Kaydı tutmak isterseniz durumunu “İptal” yapın.`} disabled={busy} onYes={() => exec(() => deleteOrder(o.id!), "Sipariş silindi.", () => router.replace("/admin/siparisler"))}>Siparişi sil</Confirm>}</div>}
        </div>
      </div>
      <SaveBar dirty={dirty || !o.id} busy={busy} onSave={() => save()} />
      <Sheet open={short.length > 0} onClose={() => setShort([])} label="Stok yetmiyor" side="up"><DialogHead title="Stok yetmiyor" onClose={() => setShort([])} /><div className="p-5"><ul className="max-h-60 list-disc space-y-1 overflow-y-auto ps-5 text-sm">{short.map((x) => <li key={x}>{x}</li>)}</ul><p className="mt-4 text-sm text-soft">Yine de kaydederseniz eldeki stok düşer, bu renkler sitede “Tükendi” görünür. Sipariş henüz kaydedilmedi.</p></div><div className="flex justify-end gap-2 border-t border-line p-4"><Button kind="quiet" onClick={() => setShort([])}>Vazgeç</Button><Button disabled={busy} onClick={() => save(true)}>Yine de kaydet</Button></div></Sheet>
      <Sheet open={win === "urun"} onClose={() => setWin("")} label="Katalogdan ekle"><AddProduct customerId={customer?.id ?? null} currency={cur} lines={o.items} onAdd={(l) => { add(l); notify(`${l.reduce((n, x) => n + linePieces(x), 0)} adet eklendi.`); }} onClose={() => setWin("")} /></Sheet>
      <Sheet open={win === "mesaj"} onClose={() => setWin("")} label="WhatsApp mesajından doldur" side="up"><FromMessage onClose={() => setWin("")} onDone={(l, request) => { add(l); if (request && !o.id) set({ request }); setWin(""); }} /></Sheet>
    </>
  );
}

/** Yazdıkça arayan kutu; yanıt geciken eski arama yenisinin üstüne yazılmaz. */
function useSearch<T>(find: (q: string) => Promise<{ ok: true; data: T[] } | { ok: false; error: string }>, min: number) {
  const [q, setQ] = useState(""), [got, setGot] = useState<{ q: string; list: T[] }>({ q: "", list: [] }), term = q.trim();
  useEffect(() => { if (term.length < min) return; let off = false; const t = setTimeout(() => find(term).then((r) => { if (!off) setGot({ q: term, list: r.ok ? r.data : [] }); }).catch(() => { if (!off) setGot({ q: term, list: [] }); }), 180); return () => { off = true; clearTimeout(t); }; }, [term, min, find]);
  return { q, setQ, term, list: term.length < min ? [] : got.list, none: term.length >= min && got.q === term && !got.list.length };
}
function CustomerSearch({ onPick, onNew }: { onPick: (c: CustomerPick) => void; onNew: (text: string) => void }) {
  const s = useSearch(findCustomers, 2);
  return (
    <div><div className="flex flex-wrap gap-2"><input type="search" value={s.q} onChange={(e) => s.setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && s.list.length === 1) onPick(s.list[0]); }} aria-label="Müşteri ara" placeholder="Ad ya da telefonla ara" className={`${input} min-w-0 flex-1 basis-52`} /><Button kind="quiet" onClick={() => onNew(s.none ? s.term : "")}><Sign name="plus" className="size-4" />Yeni müşteri</Button></div>
      {s.list.length > 0 && <ul className="mt-2 divide-y divide-line rounded-xl border border-line">{s.list.map((c) => <li key={c.id}><button type="button" onClick={() => onPick(c)} className="flex w-full items-center gap-3 px-3 py-2.5 text-start text-sm hover:bg-paper"><span className="min-w-0 flex-1"><span className="block font-semibold break-words">{c.name}</span><span className="block text-xs text-soft">{[c.contact, c.phone, c.city].filter(Boolean).join(", ")}</span></span><Icon name="right" className="size-4 text-soft" /></button></li>)}</ul>}
      {s.none && <p role="status" className="mt-2 text-sm text-soft">“{s.term}” kayıtlı değil. “Yeni müşteri”ye dokunarak ekleyebilirsiniz.</p>}</div>
  );
}
function AddProduct({ customerId, currency, lines, onAdd, onClose }: { customerId: number | null; currency: Currency; lines: OrderLine[]; onAdd: (l: OrderLine[]) => void; onClose: () => void }) {
  const s = useSearch(findProducts, 1), { busy, exec } = useRun(), [p, setP] = useState<(OrderProduct & { tracking: boolean }) | null>(null), [units, setUnitsOf] = useState<Record<string, OrderLine["sizes"]>>({}), [price, setPrice] = useState<number | null>(null), [old, setOld] = useState("");
  const pick = (id: number) => exec(() => orderProduct({ productId: id, customerId }), undefined, ({ product, tracking, last: l }) => { setP({ ...product, tracking }); setUnitsOf({}); setPrice(lines.find((x) => x.productId === id && x.price !== null)?.price ?? (l?.currency === currency ? l.price : null)); setOld(l ? `Bu müşteriye son fiyat: ${formatMoney(l.price, l.currency)} (${day(l.on)})` : ""); });
  const colors = p ? (p.colors.length ? p.colors : [{ slug: "", name: "", names: {}, hex: "", stock: 0, image: "" }]) : [];
  const made = p ? colors.flatMap((c): OrderLine[] => (units[c.slug]?.length ? [{ productId: p.id, code: p.code, name: p.name, image: c.image, color: c.slug, colorName: c.name, saleUnit: p.saleUnit, pack: p.pack, sizes: units[c.slug], price }] : [])) : [], n = made.reduce((a, l) => a + linePieces(l), 0);
  return (
    <div className="flex h-full flex-col"><DialogHead title={p ? p.name : "Katalogdan ekle"} onClose={onClose} />
      {!p ? <><div className="border-b border-line p-4"><input autoFocus type="search" value={s.q} onChange={(e) => s.setQ(e.target.value)} aria-label="Ürün ara" placeholder="Model kodu ya da ürün adı" className={input} /></div>
        <ul className="flex-1 divide-y divide-line overflow-y-auto">{s.list.map((x) => <li key={x.id}><button type="button" disabled={busy} onClick={() => pick(x.id)} className="flex w-full items-center gap-3 px-4 py-2.5 text-start text-sm hover:bg-paper"><span className={`${THUMB} h-14 w-11`}>{x.image && <Image src={x.image} alt="" fill sizes="44px" className="object-cover" />}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{x.name}</span><span className="block text-xs break-all text-soft">{x.code}</span></span><Icon name="right" className="size-4 text-soft" /></button></li>)}{s.none && <li role="status" className="px-4 py-10 text-center text-sm text-soft">Bu aramaya uyan ürün yok.</li>}{!s.term && <li className="px-4 py-10 text-center text-sm text-soft">Ürünü bulmak için kodunu ya da adını yazın.</li>}</ul></>
        : <><div className="flex-1 overflow-y-auto"><div className="border-b border-line p-4"><Field label="Adet fiyatı" help={old || "Fiyat henüz belli değilse boş bırakın, sonra yazabilirsiniz."}><Money label="Adet fiyatı" currency={currency} value={price} onChange={setPrice} className="w-40" /></Field></div>
          <ul className="divide-y divide-line">{colors.map((c, i) => <li key={c.slug} className="flex gap-3 p-4"><span className={`${THUMB} h-16 w-12`}>{c.image && <Image src={c.image} alt="" fill sizes="48px" className="object-cover" />}</span><div className="min-w-0 flex-1">{c.name && <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold"><span aria-hidden className="size-3.5 rounded-full ring-1 ring-ink/15" style={{ background: c.hex }} />{c.name}{p.tracking && <span className={`ms-auto text-xs font-medium ${c.stock ? "text-soft" : "text-danger"}`}>{c.stock ? `Stok ${c.stock} ${p.saleUnit}` : "Tükendi"}</span>}</p>}<Sizes focus={i === 0} line={{ saleUnit: p.saleUnit, pack: p.pack, sizes: units[c.slug] ?? [], name: p.name, colorName: c.name }} onChange={(v) => setUnitsOf((x) => ({ ...x, [c.slug]: v }))} /></div></li>)}</ul></div>
          <div className="flex items-center gap-2 border-t border-line p-4"><Button kind="quiet" onClick={() => setP(null)}>Başka ürün</Button><Button className="ms-auto" disabled={!n} onClick={() => { onAdd(made); setP(null); s.setQ(""); }}>{n ? `${n} adet ekle` : "Adet yazın"}</Button></div></>}
    </div>
  );
}
function FromMessage({ onDone, onClose }: { onDone: (l: OrderLine[], request: string | null) => void; onClose: () => void }) {
  const { busy, exec } = useRun(), [text, setText] = useState("");
  const read = () => exec(() => readOrderMessage(text), undefined, (r) => { onDone(r.lines, r.request); notify(`${r.lines.length} satır eklendi.`); if (r.missing.length) notify(`Katalogda bulunamayan kodlar eklenmedi: ${r.missing.join(", ")}`, true); });
  return <form onSubmit={(e) => { e.preventDefault(); read(); }}><DialogHead title="WhatsApp mesajından doldur" onClose={onClose} /><div className="p-5"><Field label="Müşterinin mesajı" help="Siteden gönderilen mesajın tamamını yapıştırın. Türkçe, İngilizce, Rusça ve Arapça mesajlar okunur."><textarea autoFocus rows={9} value={text} onChange={(e) => setText(e.target.value)} className={input} dir="auto" /></Field></div><div className="flex justify-end gap-2 border-t border-line p-4"><Button kind="quiet" onClick={onClose}>Vazgeç</Button><Button type="submit" disabled={busy || !text.trim()}>{busy ? "Okunuyor…" : "Ürünleri ekle"}</Button></div></form>;
}
