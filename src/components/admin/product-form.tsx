"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ButtonA } from "./button";
import { Icon } from "@/components/ui/icons";
import { bulkProducts, copyProduct, retranslateProduct, saveProduct } from "@/lib/admin/actions/catalog";
import type { ProductInput } from "@/lib/admin/schemas";
import { slugify, type L10n } from "@/lib/i18n/config";
import { packLabel, unitPieces } from "@/lib/pack";
import { KILL } from "./labels";
import { Drop, MediaPicker, useUpload, type Media } from "./media";
import { Confirm, Field, input, notify, L10nField, LangScope, LangTabs, Num, Panel, Select, Sortable, Switch, Text, useLeaveGuard, useRun } from "./ui";

export type Options = { categories: { id: number; label: string }[]; colors: { id: number; name: L10n; hex: string }[]; collections: { id: number; name: L10n }[] };
export const STATUS: [string, string][] = [["taslak", "Taslak"], ["yayinda", "Yayında"], ["arsiv", "Arşiv"]];
export const SEASON: [string, string][] = [["ilkbahar-yaz", "İlkbahar / Yaz"], ["sonbahar-kis", "Sonbahar / Kış"], ["dort-mevsim", "Dört mevsim"]];
export const NEW: [string, string][] = [["oto", "Otomatik (yayın tarihine göre)"], ["evet", "Her zaman göster"], ["hayir", "Gösterme"]];
const PRESETS: [string, string[]][] = [["S-M-L-XL", ["S", "M", "L", "XL"]], ["M-L-XL-XXL", ["M", "L", "XL", "XXL"]], ["36-42", ["36", "38", "40", "42"]], ["Standart", ["Standart"]]];

export function ProductForm({ initial, options: o, canEdit }: { initial: ProductInput; options: Options; canEdit: boolean }) {
  const router = useRouter(), { busy, exec } = useRun();
  const [p, setP] = useState(initial), [saved, setSaved] = useState(JSON.stringify(initial)), [picker, setPicker] = useState(false), [size, setSize] = useState("");
  const dirty = JSON.stringify(p) !== saved, set = (v: Partial<ProductInput>) => setP((x) => ({ ...x, ...v })), unit = p.saleUnit === "seri" ? "seri" : "adet";
  useLeaveGuard(dirty && canEdit);
  const addImages = (m: Media[]) => setP((x) => ({ ...x, images: [...x.images, ...m.filter((n) => !x.images.some((i) => i.url === n.url)).map((n) => ({ url: n.url, colorId: x.colors.length === 1 ? x.colors[0].colorId : null }))] }));
  const { left, upload } = useUpload(addImages), color = (id: number | null) => o.colors.find((c) => c.id === id);
  /** Kayıt sürerken yazılanlar silinmez: yalnızca o sırada değişmemiş alanlar sunucudan gelenle yenilenir. */
  const merge = (v: Partial<ProductInput>) => { setP((x) => ({ ...x, ...Object.fromEntries(Object.entries(v).filter(([k]) => x[k as "slug"] === p[k as "slug"])) })); setSaved(JSON.stringify({ ...p, ...v })); };
  const save = (status = p.status) => exec(() => saveProduct({ ...p, status }), undefined, (r) => {
    merge({ status, id: r.id, slug: r.slug, ...r.texts, colors: p.colors.map((c) => ({ ...c, was: c.stock })) });
    notify(`${status === "yayinda" ? "Kaydedildi ve sitede yayında." : "Kaydedildi."}${r.state === "tamam" ? " Diğer dillere çevrildi." : ""}`);
    if (r.state === "eksik") notify("Çeviri tamamlanamadı. Ürün kayıtlı; eksik dillerde Türkçesi görünür. Ürün listesinden yeniden deneyebilirsiniz.", true);
    if (!p.id) router.replace(`/admin/urunler/${r.id}`);
  });
  const addSize = (list: string[]) => set({ pack: [...p.pack, ...list.filter((s) => s && !p.pack.some((x) => x.size.toLowerCase() === s.toLowerCase())).map((s) => ({ size: s, qty: 1 }))] });
  return (
    <LangScope>
      <fieldset disabled={!canEdit} className="grid grid-cols-1 items-start gap-4 pb-24 lg:gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0 max-xl:contents xl:space-y-5">
          <Panel icon="tag" title="Ürün bilgisi" className="max-xl:order-1" aside={<LangTabs values={[p.name, p.description, p.fabric, p.care]} />}>
            <div className="space-y-4"><L10nField label="Ürün adı" value={p.name} onChange={(name) => set({ name })} /><L10nField label="Açıklama" rows={4} value={p.description} onChange={(description) => set({ description })} /><div className="grid gap-4 md:grid-cols-2"><L10nField label="Kumaş içeriği" rows={2} value={p.fabric} onChange={(fabric) => set({ fabric })} /><L10nField label="Yıkama talimatı" rows={2} value={p.care} onChange={(care) => set({ care })} /></div></div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><p className="min-w-0 flex-1 basis-60 text-xs text-soft">Yalnızca Türkçe yazmanız yeterli. Boş diller kaydederken çevrilir, Türkçeyi değiştirince yenilenir. Elle yazdığınız çeviri değişmez.</p>{p.id && canEdit && <Confirm kind="quiet" title="Çeviriler yenilensin mi?" text="İngilizce, Rusça ve Arapça metinler Türkçeden yeniden yazılır. Elle yazdığınız çeviriler de değişir." yes="Yenile" disabled={busy || dirty} onYes={() => exec(() => retranslateProduct(p.id!), "Çeviriler yenilendi.", merge)}>Yeniden çevir</Confirm>}</div>
          </Panel>
          <Panel icon="image" title="Görseller" text="İlk görsel kapaktır, sürükleyip sıralayın" className="max-xl:order-2">
            {canEdit && <Drop onFiles={upload} left={left}><Button kind="quiet" size="s" onClick={() => setPicker(true)}>Kütüphaneden seç</Button></Drop>}
            <MediaPicker open={picker} onClose={() => setPicker(false)} onPick={addImages} multiple />
            <Sortable as="grid" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4" items={p.images} keyOf={(i) => i.url} onChange={(images) => set({ images })} render={(im, handle, i) => (
              <div className="overflow-hidden rounded-xl border border-line bg-white shadow-xs"><div className="relative aspect-3/4 bg-fill"><Image src={im.url} alt={`${i + 1}. görsel`} fill sizes="200px" className="object-cover" />{i === 0 && <span className="absolute start-2 top-2 rounded-md bg-ink px-2 py-0.5 text-micro font-semibold text-white">Kapak</span>}</div>
                <div className="flex items-center"><>{handle}</><select aria-label={`${i + 1}. görselin rengi`} value={im.colorId ?? ""} onChange={(e) => set({ images: p.images.map((x) => (x === im ? { ...x, colorId: Number(e.target.value) || null } : x)) })} className="h-9 min-w-0 flex-1 !bg-transparent !bg-none !pe-1 text-xs font-medium outline-none focus-visible:underline"><option value="">Tüm renkler</option>{p.colors.map((c) => <option key={c.colorId} value={c.colorId}>{color(c.colorId)?.name.tr}</option>)}</select><button type="button" aria-label={`${i + 1}. görseli kaldır`} onClick={() => set({ images: p.images.filter((x) => x !== im) })} className={KILL}><Icon name="trash" className="size-4" /></button></div></div>
            )} />
          </Panel>
          <Panel icon="ruler" title="Beden ve satış şekli" className="max-xl:order-2">
            <div className="grid gap-4 sm:grid-cols-2"><Select label="Satış şekli" value={p.saleUnit} onChange={(v) => set({ saleUnit: v as "seri" })} options={[["adet", "Müşteri her bedenin adedini seçer"], ["seri", "Seri olarak satılır, bölünmez"]]} /><Num label={`En az sipariş (${unit})`} min={1} value={p.minOrder} onChange={(minOrder) => set({ minOrder })} /></div>
            <p className="mt-5 mb-2 text-[0.8125rem] font-semibold">{p.saleUnit === "seri" ? "Seri içeriği: her bedenden kaç adet" : "Satılan bedenler"}</p>
            <Sortable className={p.saleUnit === "seri" ? "space-y-1.5" : "flex flex-wrap gap-2"} items={p.pack} keyOf={(x) => x.size} onChange={(pack) => set({ pack })} render={(x, handle) => (
              <div className="flex min-h-12 items-center gap-2 rounded-xl border border-line bg-white px-1.5">{handle}<span className="grid h-8 min-w-12 place-items-center rounded-lg bg-fill px-2 text-sm font-bold">{x.size}</span>{p.saleUnit === "seri" && <span className="flex items-center gap-2 text-sm"><input aria-label={`${x.size} adedi`} type="number" min={1} max={999} value={x.qty} onChange={(e) => set({ pack: p.pack.map((y) => (y === x ? { ...y, qty: Math.max(1, Math.min(999, Number(e.target.value) || 1)) } : y)) })} className={`${input} !w-20`} />adet</span>}<button type="button" aria-label={`${x.size} bedenini kaldır`} onClick={() => set({ pack: p.pack.filter((y) => y !== x) })} className={`ms-auto ${KILL}`}><Icon name="trash" className="size-4" /></button></div>
            )} />
            <div className="mt-3 flex flex-wrap items-center gap-2"><input value={size} onChange={(e) => setSize(e.target.value.slice(0, 20))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSize([size.trim()]); setSize(""); } }} placeholder="Beden (S, 38…)" aria-label="Yeni beden" className={`${input} !w-36`} /><Button kind="quiet" size="s" className="!min-h-10" disabled={!size.trim()} onClick={() => { addSize([size.trim()]); setSize(""); }}>Ekle</Button><span className="ms-1 text-xs text-soft">Hazır setler</span>{PRESETS.map(([n, l]) => <button key={n} type="button" onClick={() => addSize(l)} className="min-h-8 rounded-full border border-line bg-white px-3 text-xs font-semibold hover:border-accent hover:text-accent">{n}</button>)}</div>
            {p.pack.length > 0 && <p className="mt-4 rounded-xl bg-paper px-4 py-3 text-[0.8125rem]">{p.saleUnit === "seri" ? <>Müşteri görür: <strong>{packLabel(p.pack)}</strong>, 1 seri = <strong>{unitPieces("seri", p.pack)} adet</strong></> : <>Müşteri her bedenden istediği adedi yazar: <strong>{p.pack.map((x) => x.size).join(", ")}</strong></>}</p>}
          </Panel>
          <Panel icon="drop" title="Renk ve stok" className="max-xl:order-2">
            <Switch label="Siparişe göre üretilir" help="Açıkken stok sayısına bakılmaz, sitede “Siparişe göre üretilir” yazar." value={p.madeToOrder} onChange={(madeToOrder) => set({ madeToOrder })} />
            <Sortable className="mt-4 space-y-2" items={p.colors} keyOf={(c) => c.colorId} onChange={(colors) => set({ colors })} render={(c, handle) => { const k = color(c.colorId), up = (v: Partial<typeof c>) => set({ colors: p.colors.map((x) => (x === c ? { ...x, ...v } : x)) }); return (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-line bg-white p-2">{handle}<span className="size-7 shrink-0 rounded-full ring-1 ring-ink/15" style={{ background: k?.hex }} /><span className="min-w-24 text-sm font-semibold">{k?.name.tr}</span>
                {!p.madeToOrder && <span className="flex items-center gap-2 text-sm"><input aria-label={`${k?.name.tr} stoğu`} inputMode="numeric" value={c.stock} onChange={(e) => up({ stock: Math.min(1e6, Number(e.target.value.replace(/\D/g, "")) || 0) })} className={`${input} !w-24`} />{unit}</span>}
                <span className="flex flex-wrap items-center gap-1 text-xs text-soft">Tükenen beden:{p.pack.map((x) => { const on = c.soldOutSizes.includes(x.size); return <button key={x.size} type="button" aria-pressed={on} onClick={() => up({ soldOutSizes: on ? c.soldOutSizes.filter((s) => s !== x.size) : [...c.soldOutSizes, x.size] })} className={`min-h-8 min-w-8 rounded-md border px-1.5 font-semibold ${on ? "border-danger bg-danger text-white line-through" : "border-line bg-white text-ink hover:border-ink/30"}`}>{x.size}</button>; })}</span>
                <button type="button" aria-label={`${k?.name.tr} rengini kaldır`} onClick={() => set({ colors: p.colors.filter((x) => x !== c), images: p.images.map((i) => (i.colorId === c.colorId ? { ...i, colorId: null } : i)) })} className={`ms-auto ${KILL}`}><Icon name="trash" className="size-4" /></button></div>
            ); }} />
            <p className="mt-5 mb-2 text-[0.8125rem] font-semibold">Renk ekle</p>
            <div className="flex flex-wrap gap-2">{o.colors.filter((c) => !p.colors.some((x) => x.colorId === c.id)).map((c) => <button key={c.id} type="button" onClick={() => set({ colors: [...p.colors, { colorId: c.id, stock: 0, soldOutSizes: [] }] })} className="flex min-h-9 items-center gap-2 rounded-full border border-line bg-white ps-2 pe-3 text-[0.8125rem] font-medium hover:border-accent hover:text-accent"><span className="size-4 rounded-full ring-1 ring-ink/20" style={{ background: c.hex }} />{c.name.tr}</button>)}</div>
          </Panel>
          <Panel icon="globe" title="Arama motorları" className="max-xl:order-4" aside={<LangTabs values={[p.seoTitle, p.seoDescription]} />}><div className="space-y-4"><L10nField label="Başlık" help="Boşsa ürün adı ve kodu kullanılır." value={p.seoTitle} onChange={(seoTitle) => set({ seoTitle })} /><L10nField label="Açıklama" rows={2} help="Boşsa ürün açıklaması kullanılır." value={p.seoDescription} onChange={(seoDescription) => set({ seoDescription })} /><Text label="Adres" help={`/urun/${p.slug || slugify(`${p.name.tr ?? ""} ${p.code}`) || "…"}${p.id ? "  Değiştirirseniz eski bağlantı çalışmaz." : ""}`} value={p.slug} onChange={(slug) => set({ slug })} placeholder="Otomatik oluşturulur" /></div></Panel>
        </div>
        <div className="max-xl:contents xl:sticky xl:top-20 xl:space-y-5">
          <Panel icon="list" title="Yayın ve sınıf" className="max-xl:order-1"><div className="space-y-4"><Select label="Durum" value={p.status} onChange={(v) => set({ status: v as "taslak" })} options={STATUS} /><Text label="Model kodu" value={p.code} onChange={(code) => set({ code })} /><Select label="Kategori" value={String(p.categoryId || "")} onChange={(v) => set({ categoryId: Number(v) })} options={[["", "Seçin"], ...o.categories.map((c) => [String(c.id), c.label] as [string, string])]} /><Select label="Sezon" value={p.season} onChange={(v) => set({ season: v as "dort-mevsim" })} options={SEASON} /></div></Panel>
          <Panel icon="star" title="Vitrin" className="max-xl:order-3"><div className="space-y-4"><Switch label="Çok satanlarda göster" value={p.bestSeller} onChange={(bestSeller) => set({ bestSeller })} /><Select label="Yeni etiketi" value={p.newMode} onChange={(v) => set({ newMode: v as "oto" })} options={NEW} />
            <Field label="Koleksiyonlar"><span className="block space-y-2.5">{o.collections.map((c) => <label key={c.id} className="flex items-center gap-2.5 text-sm"><input type="checkbox" checked={p.collectionIds.includes(c.id)} onChange={(e) => set({ collectionIds: e.target.checked ? [...p.collectionIds, c.id] : p.collectionIds.filter((x) => x !== c.id) })} />{c.name.tr}</label>)}</span></Field>
            <Text label="Anahtar kelimeler" help="Aramada bulunması için ek sözcükler: oversize, kalın, okul" value={p.keywords} onChange={(keywords) => set({ keywords })} /></div></Panel>
          {p.id && canEdit && <Panel className="max-xl:order-4"><div className="flex flex-wrap gap-2">{initial.status === "yayinda" && <ButtonA kind="quiet" size="s" href={`/tr/urun/${initial.slug}`} target="_blank">Sitede gör<Icon name="external" className="size-4" /></ButtonA>}<Button kind="quiet" size="s" disabled={busy || dirty} title={dirty ? "Önce kaydedin" : undefined} onClick={() => exec(() => copyProduct(p.id!), "Kopya taslak olarak oluşturuldu.", (id) => router.push(`/admin/urunler/${id}`))}>Kopyala</Button><Confirm title="Ürün silinsin mi?" text="Bu işlem geri alınamaz. Siteden kaldırmak için arşive almanız yeterlidir." disabled={busy} onYes={() => exec(() => bulkProducts({ op: "sil", ids: [p.id!] }), "Ürün silindi.", () => { setSaved(JSON.stringify(p)); router.push("/admin/urunler"); })}>Sil</Confirm></div></Panel>}
        </div>
      </fieldset>
      {canEdit && <SaveBar dirty={dirty || !p.id} busy={busy} onSave={() => save()}>{p.status === "taslak" && <Button kind="line" disabled={busy} onClick={() => save("yayinda")}>Kaydet ve yayınla</Button>}</SaveBar>}
    </LangScope>
  );
}
/** Yazılanlar kaydedilene kadar altta duran çubuk. Telefonda yalnızca kaydedilecek bir şey varken görünür. */
export function SaveBar({ dirty, busy, onSave, children, note }: { dirty: boolean; busy: boolean; onSave: () => void; children?: React.ReactNode; note?: string }) {
  const open = dirty || busy || !!children;
  return <div data-kaydet={open ? "acik" : "kapali"} className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex items-center justify-end gap-2 rounded-2xl border border-line bg-white/95 p-2.5 shadow-[0_12px_32px_-8px_rgb(16_18_24/0.28)] backdrop-blur-md lg:start-[18rem] lg:end-8 lg:bottom-5 ${open ? "" : "max-lg:hidden"}`}><p role="status" className="me-auto flex min-w-0 items-center gap-2 ps-2 text-[0.8125rem] font-medium text-soft"><span aria-hidden className={`size-2 shrink-0 rounded-full ${busy || dirty ? "bg-[#f5a524]" : "bg-good"}`} />{busy ? "Kaydediliyor…" : dirty ? <span><span className="sm:hidden">Kaydedilmedi</span><span className="max-sm:hidden">Kaydedilmemiş değişiklik var</span></span> : note ?? "Kaydedildi"}</p>{children}<Button disabled={busy || !dirty} onClick={onSave}>Kaydet</Button></div>;
}
