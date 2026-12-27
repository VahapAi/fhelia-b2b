"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { bulkProducts, deleteCategory, deleteCollection, deleteColor, saveCategory, saveCollection, saveColor, saveOrder } from "@/lib/admin/actions/catalog";
import type { CategoryInput, CollectionInput, ColorInput } from "@/lib/admin/schemas";
import { fold, type L10n } from "@/lib/i18n/config";
import { ImageField } from "./media";
import { SaveBar } from "./product-form";
import { Confirm, input, L10nField, LangScope, LangTabs, Panel, Select, Sortable, Switch, Text, useLeaveGuard, useRun } from "./ui";

/* ── Ürün seçici ── */
export type Pick = { id: number; code: string; name: string; image: string };
export function ProductPicker({ open, onClose, all, taken, onAdd }: { open: boolean; onClose: () => void; all: Pick[]; taken: number[]; onAdd: (ids: number[]) => void }) {
  return <Sheet open={open} onClose={onClose} label="Ürün seç"><PickBody all={all.filter((p) => !taken.includes(p.id))} onClose={onClose} onAdd={onAdd} /></Sheet>;
}
function PickBody({ all, onClose, onAdd }: { all: Pick[]; onClose: () => void; onAdd: (ids: number[]) => void }) {
  const [q, setQ] = useState(""), [sel, setSel] = useState<number[]>([]), list = all.filter((p) => fold(`${p.name} ${p.code}`).includes(fold(q))).slice(0, 200);
  return (
    <div className="flex h-full flex-col"><div className="flex items-center gap-2 border-b border-line p-3"><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad ya da kod ara" aria-label="Ürün ara" className={input} /><button type="button" onClick={onClose} aria-label="Kapat" className="grid size-10 shrink-0 place-items-center"><Icon name="close" /></button></div>
      <ul className="flex-1 overflow-y-auto p-3">{list.map((p) => <li key={p.id}><label className="flex items-center gap-3 py-1.5 text-sm"><input type="checkbox" checked={sel.includes(p.id)} onChange={() => setSel(sel.includes(p.id) ? sel.filter((x) => x !== p.id) : [...sel, p.id])} className="size-4 accent-ink" /><span className="relative h-12 w-9 shrink-0 bg-fill">{p.image && <Image src={p.image} alt="" fill sizes="36px" className="object-cover" />}</span><span>{p.name}<span className="block text-xs text-soft">{p.code}</span></span></label></li>)}{!list.length && <li className="py-10 text-center text-sm text-soft">Eklenecek ürün yok.</li>}</ul>
      <div className="border-t border-line p-3"><Button className="w-full" disabled={!sel.length} onClick={() => { onAdd(sel); onClose(); }}>{sel.length ? `${sel.length} ürünü ekle` : "Ürün seçin"}</Button></div></div>
  );
}

/* ── Kategoriler ── */
export type Cat = CategoryInput & { id: number; count: number };
export function Categories({ cats, products, canEdit }: { cats: Cat[]; products: (Pick & { categoryId: number })[]; canEdit: boolean }) {
  const { busy, exec } = useRun(), [edit, setEdit] = useState<CategoryInput | null>(null), [add, setAdd] = useState<Cat | null>(null), [order, setOrder] = useState<{ from: Cat[]; map: Record<string, number[]> }>({ from: cats, map: {} });
  const map = order.from === cats ? order.map : {};
  const kids = (parent: number | null) => { const list = cats.filter((c) => c.parentId === parent), o = map[String(parent)]; return o ? [...list].sort((a, b) => o.indexOf(a.id) - o.indexOf(b.id)) : list; };
  const depth = (c: Cat | undefined): number => (c ? 1 + depth(cats.find((x) => x.id === c.parentId)) : 0);
  const blank = (parentId: number | null): CategoryInput => ({ parentId, slug: "", name: {}, intro: {}, image: "", visible: true, seoTitle: {}, seoDescription: {} });
  const move = (parent: number | null, list: Cat[]) => { const next = { ...map, [String(parent)]: list.map((c) => c.id) }; setOrder({ from: cats, map: next }); };
  const changed = Object.keys(map).length > 0;
  const branch = (parent: number | null) => (
    <Sortable className={parent === null ? "space-y-4" : "ms-5 border-s border-line ps-2"} items={kids(parent)} keyOf={(c) => c.id} onChange={(l) => move(parent, l)} render={(c, handle) => (
      <div className={parent === null ? "border border-line bg-white p-2 md:p-3" : ""}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">{canEdit && handle}<span className={parent === null ? "text-base font-semibold" : "text-sm"}>{c.name.tr}</span><Link href={`/admin/urunler?kategori=${c.id}`} className="text-xs text-soft underline-offset-2 hover:underline">{c.count} ürün</Link>{!c.visible && <span className="bg-fill px-2 py-0.5 text-xs text-soft">Gizli</span>}
          {canEdit && <span className="ms-auto flex items-center gap-1"><Button kind="text" className="px-2 py-2 !text-xs" onClick={() => setAdd(c)}>Ürün ekle</Button>{depth(c) < 3 && <Button kind="text" className="px-2 py-2 !text-xs" onClick={() => setEdit(blank(c.id))}>Alt kategori</Button>}<Button kind="quiet" size="s" onClick={() => setEdit(c)}>Düzenle</Button></span>}</div>
        {kids(c.id).length > 0 && branch(c.id)}
      </div>
    )} />
  );
  return (
    <>
      {canEdit && <div className="mb-4 flex flex-wrap gap-2"><Button size="s" className="min-h-10" onClick={() => setEdit(blank(null))}>Ana kategori ekle</Button>{changed && <><Button kind="line" size="s" className="min-h-10" disabled={busy} onClick={() => exec(async () => { let r = await saveOrder({ table: "kategori", ids: [] }); for (const ids of Object.values(map)) if (r.ok) r = await saveOrder({ table: "kategori", ids }); return r; }, "Sıra kaydedildi.")}>Sırayı kaydet</Button><Button kind="text" onClick={() => setOrder({ from: cats, map: {} })}>Vazgeç</Button></>}</div>}
      {branch(null)}
      <Sheet open={!!edit} onClose={() => setEdit(null)} label="Kategori" className="sm:!max-w-xl">{edit && <CategoryForm initial={edit} cats={cats} onClose={() => setEdit(null)} />}</Sheet>
      <ProductPicker open={!!add} onClose={() => setAdd(null)} all={products} taken={products.filter((p) => p.categoryId === add?.id).map((p) => p.id)} onAdd={(ids) => exec(() => bulkProducts({ op: "kategori", ids, value: add!.id }), "Ürünler bu kategoriye taşındı.")} />
    </>
  );
}
function CategoryForm({ initial, cats, onClose }: { initial: CategoryInput; cats: Cat[]; onClose: () => void }) {
  const { busy, exec } = useRun(), [c, setC] = useState<CategoryInput>({ id: initial.id, parentId: initial.parentId, slug: initial.slug, name: initial.name, intro: initial.intro, image: initial.image, visible: initial.visible, seoTitle: initial.seoTitle, seoDescription: initial.seoDescription }), set = (v: Partial<CategoryInput>) => setC({ ...c, ...v });
  const label = (x: Cat): string => { const up = cats.find((y) => y.id === x.parentId); return up ? `${label(up)} / ${x.name.tr}` : x.name.tr ?? ""; };
  return (
    <LangScope><div className="flex h-full flex-col"><div className="flex items-center justify-between border-b border-line px-5 py-3"><h2 className="text-lg">{c.id ? "Kategoriyi düzenle" : "Yeni kategori"}</h2><button type="button" onClick={onClose} aria-label="Kapat" className="-me-2 grid size-11 place-items-center"><Icon name="close" /></button></div>
      <div className="flex-1 space-y-4 overflow-y-auto p-5"><LangTabs values={[c.name, c.intro]} /><L10nField label="Ad" value={c.name} onChange={(name) => set({ name })} /><L10nField label="Kısa açıklama" rows={2} value={c.intro} onChange={(intro) => set({ intro })} /><Select label="Üst kategori" value={String(c.parentId ?? "")} onChange={(v) => set({ parentId: Number(v) || null })} options={[["", "Yok (ana kategori)"], ...cats.filter((x) => x.id !== c.id).map((x) => [String(x.id), label(x)] as [string, string])]} /><ImageField label="Görsel" help="Ana kategoride mega menüde görünür" value={c.image} onChange={(image) => set({ image })} /><Switch label="Sitede göster" value={c.visible} onChange={(visible) => set({ visible })} /><Text label="Adres" help="Boşsa addan oluşturulur. Değiştirirseniz eski bağlantılar çalışmaz." value={c.slug} onChange={(slug) => set({ slug })} /><L10nField label="Arama motoru başlığı" value={c.seoTitle} onChange={(seoTitle) => set({ seoTitle })} /><L10nField label="Arama motoru açıklaması" rows={2} value={c.seoDescription} onChange={(seoDescription) => set({ seoDescription })} /></div>
      <div className="flex justify-between gap-2 border-t border-line p-4">{c.id ? <Confirm title="Kategori silinsin mi?" size="m" disabled={busy} onYes={() => exec(() => deleteCategory(c.id!), "Kategori silindi.", onClose)}>Sil</Confirm> : <span />}<Button disabled={busy} onClick={() => exec(() => saveCategory(c), "Kaydedildi.", onClose)}>Kaydet</Button></div></div></LangScope>
  );
}

/* ── Sıralı liste: koleksiyonlar ve sayfalar ── */
export function OrderedLinks({ rows, table, canEdit }: { rows: { id: number; title: string; sub: string; image?: string; href: string; tag?: string }[]; table: "koleksiyon" | "sayfa"; canEdit: boolean }) {
  const { exec } = useRun(), [s, setS] = useState({ from: rows, list: rows }), list = s.from === rows ? s.list : rows;
  return (
    <>
      <Sortable className="divide-y divide-line border border-line bg-white" items={list} keyOf={(r) => r.id} onChange={(l) => setS({ from: rows, list: l })} render={(r, handle) => <div className="flex items-center gap-3 p-2">{canEdit && handle}{r.image !== undefined && <span className="relative h-12 w-16 shrink-0 bg-fill">{r.image && <Image src={r.image} alt="" fill sizes="64px" className="object-cover" />}</span>}<Link href={r.href} className="min-w-0 flex-1 py-1.5"><span className="text-sm font-semibold underline-offset-4 hover:underline">{r.title}</span><span className="block truncate text-xs text-soft">{r.sub}</span></Link>{r.tag && <span className="bg-sand px-2 py-1 text-xs">{r.tag}</span>}</div>} />
      {list !== rows && list.some((r, i) => r.id !== rows[i].id) && <Button size="s" className="mt-3 min-h-10" onClick={() => exec(() => saveOrder({ table, ids: list.map((r) => r.id) }), "Sıra kaydedildi.")}>Sırayı kaydet</Button>}
    </>
  );
}

export function CollectionForm({ initial, products, canEdit }: { initial: CollectionInput; products: Pick[]; canEdit: boolean }) {
  const router = useRouter(), { busy, exec } = useRun(), [c, setC] = useState(initial), [saved, setSaved] = useState(JSON.stringify(initial)), [pick, setPick] = useState(false), set = (v: Partial<CollectionInput>) => setC((x) => ({ ...x, ...v })), dirty = JSON.stringify(c) !== saved;
  useLeaveGuard(dirty && canEdit);
  return (
    <LangScope><fieldset disabled={!canEdit} className="grid items-start gap-5 pb-24 lg:grid-cols-2">
      <Panel title="Koleksiyon" aside={<LangTabs values={[c.name, c.intro]} />}><div className="space-y-4"><L10nField label="Ad" value={c.name} onChange={(name) => set({ name })} /><L10nField label="Açıklama" rows={3} value={c.intro} onChange={(intro) => set({ intro })} /><ImageField label="Görsel" value={c.image} onChange={(image) => set({ image })} /><Switch label="Sitede göster" value={c.visible} onChange={(visible) => set({ visible })} /><Text label="Adres" help="Boşsa addan oluşturulur." value={c.slug} onChange={(slug) => set({ slug })} /><L10nField label="Arama motoru başlığı" value={c.seoTitle} onChange={(seoTitle) => set({ seoTitle })} /><L10nField label="Arama motoru açıklaması" rows={2} value={c.seoDescription} onChange={(seoDescription) => set({ seoDescription })} />{c.id && canEdit && <Confirm title="Koleksiyon silinsin mi?" text="Ürünler silinmez." disabled={busy} onYes={() => exec(() => deleteCollection(c.id!), "Koleksiyon silindi.", () => { setSaved(JSON.stringify(c)); router.push("/admin/koleksiyonlar"); })}>Koleksiyonu sil</Confirm>}</div></Panel>
      <Panel title={`Ürünler (${c.productIds.length})`} aside={<Button size="s" onClick={() => setPick(true)}>Ürün ekle</Button>}><ul className="divide-y divide-line">{c.productIds.map((id) => { const p = products.find((x) => x.id === id); return p && <li key={id} className="flex items-center gap-3 py-2 text-sm"><span className="relative h-12 w-9 shrink-0 bg-fill">{p.image && <Image src={p.image} alt="" fill sizes="36px" className="object-cover" />}</span><span className="min-w-0 flex-1">{p.name}<span className="block text-xs text-soft">{p.code}</span></span><button type="button" aria-label={`${p.name} ürününü çıkar`} onClick={() => set({ productIds: c.productIds.filter((x) => x !== id) })} className="grid size-9 place-items-center text-soft hover:text-danger"><Icon name="close" className="size-4" /></button></li>; })}</ul>{!c.productIds.length && <p className="py-6 text-center text-sm text-soft">Henüz ürün eklenmedi.</p>}</Panel>
      <ProductPicker open={pick} onClose={() => setPick(false)} all={products} taken={c.productIds} onAdd={(ids) => set({ productIds: [...c.productIds, ...ids] })} />
    </fieldset>{canEdit && <SaveBar dirty={dirty || !c.id} busy={busy} onSave={() => exec(() => saveCollection(c), "Kaydedildi.", ({ id, texts }) => { const n = { ...c, id, ...texts }; setC(n); setSaved(JSON.stringify(n)); if (!c.id) router.replace(`/admin/koleksiyonlar/${id}`); })} />}</LangScope>
  );
}

/* ── Renkler ── */
export function Colors({ rows, canEdit }: { rows: { id: number; name: L10n; hex: string; used: number }[]; canEdit: boolean }) {
  const { busy, exec } = useRun(), [edit, setEdit] = useState<ColorInput | null>(null), [s, setS] = useState({ from: rows, list: rows }), list = s.from === rows ? s.list : rows;
  return (
    <>
      {canEdit && <div className="mb-4 flex gap-2"><Button size="s" className="min-h-10" onClick={() => setEdit({ name: {}, hex: "#808080" })}>Renk ekle</Button>{list.some((r, i) => r.id !== rows[i].id) && <Button kind="line" size="s" className="min-h-10" onClick={() => exec(() => saveOrder({ table: "renk", ids: list.map((r) => r.id) }), "Sıra kaydedildi.")}>Sırayı kaydet</Button>}</div>}
      <Sortable className="max-w-xl divide-y divide-line border border-line bg-white" items={list} keyOf={(r) => r.id} onChange={(l) => setS({ from: rows, list: l })} render={(r, handle) => <div className="flex items-center gap-3 p-2 text-sm">{canEdit && handle}<span className="size-8 rounded-full ring-1 ring-ink/20" style={{ background: r.hex }} /><span className="flex-1 font-semibold">{r.name.tr}<span className="block text-xs font-normal text-soft">{r.used} üründe</span></span>{canEdit && <Button kind="quiet" size="s" onClick={() => setEdit({ id: r.id, name: r.name, hex: r.hex })}>Düzenle</Button>}</div>} />
      <Sheet open={!!edit} onClose={() => setEdit(null)} label="Renk" side="up">{edit && <LangScope><div className="space-y-4 p-6"><div className="flex items-center justify-between"><h2 className="text-lg">{edit.id ? "Rengi düzenle" : "Yeni renk"}</h2><LangTabs values={[edit.name]} /></div><L10nField label="Renk adı" value={edit.name} onChange={(name) => setEdit({ ...edit, name })} /><div className="flex items-end gap-3"><input type="color" aria-label="Renk seç" value={/^#[0-9a-f]{6}$/i.test(edit.hex) ? edit.hex : "#808080"} onChange={(e) => setEdit({ ...edit, hex: e.target.value })} className="h-10 w-16 border border-line bg-white" /><Text label="Renk kodu" value={edit.hex} onChange={(hex) => setEdit({ ...edit, hex })} /></div><div className="flex justify-between pt-2">{edit.id ? <Confirm title="Renk silinsin mi?" size="m" onYes={() => exec(() => deleteColor(edit.id!), "Renk silindi.", () => setEdit(null))}>Sil</Confirm> : <span />}<Button disabled={busy} onClick={() => exec(() => saveColor(edit), "Kaydedildi.", () => setEdit(null))}>Kaydet</Button></div></div></LangScope>}</Sheet>
    </>
  );
}
