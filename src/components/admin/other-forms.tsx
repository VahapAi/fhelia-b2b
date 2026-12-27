"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon, WaIcon } from "@/components/ui/icons";
import { Rich } from "@/components/ui/rich";
import { Sheet } from "@/components/ui/sheet";
import { deleteUser, saveUser } from "@/lib/admin/actions/auth";
import { deleteMedia, deletePage, deleteRequest, markRequest, savePage, saveSettings } from "@/lib/admin/actions/site";
import type { PageInput, UserInput } from "@/lib/admin/schemas";
import { LANG_NAMES, LANGS, pick, type Lang } from "@/lib/i18n/config";
import { groupItems, packLabel, sizeText, totals } from "@/lib/pack";
import type { ListItem, Settings } from "@/lib/types";
import { Drop, ImageField, useUpload, type Media } from "./media";
import { SaveBar } from "./product-form";
import { ROLE_NAMES } from "./shell";
import { Confirm, L10nField, LangScope, LangTabs, Num, Panel, Select, Sortable, Switch, Text, useFormLang, useLeaveGuard, useRun } from "./ui";

/* ── Sayfalar ── */
export function PageForm(p: { initial: PageInput; canEdit: boolean }) { return <LangScope><PageBody {...p} /></LangScope>; }
function PageBody({ initial, canEdit }: { initial: PageInput; canEdit: boolean }) {
  const router = useRouter(), { lang } = useFormLang(), { busy, exec } = useRun(), [p, setP] = useState(initial), [saved, setSaved] = useState(JSON.stringify(initial)), [keys, setKeys] = useState(() => initial.faqs.map((_, i) => i)), set = (v: Partial<PageInput>) => setP((x) => ({ ...x, ...v })), dirty = JSON.stringify(p) !== saved;
  useLeaveGuard(dirty && canEdit);
  const faqs = p.faqs.map((f, i) => ({ f, k: keys[i] }));
  return (
    <><fieldset disabled={!canEdit} className="grid items-start gap-5 pb-24 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5">
        <Panel title="İçerik" aside={<LangTabs values={[p.title, p.body, ...p.faqs.flatMap((f) => [f.q, f.a])]} />}><div className="space-y-4"><L10nField label="Başlık" value={p.title} onChange={(title) => set({ title })} /><L10nField label="Metin" rows={18} help="## alt başlık   - madde   **kalın**   [yazı](/yol). {marka} {unvan} {adres} {eposta} {telefon} yerine Ayarlar'daki bilgi gelir." value={p.body} onChange={(body) => set({ body })} /></div></Panel>
        <Panel title="Sorular ve yanıtlar"><Sortable className="space-y-3" items={faqs} keyOf={(x) => x.k} onChange={(l) => { setKeys(l.map((x) => x.k)); set({ faqs: l.map((x) => x.f) }); }} render={({ f }, handle, i) => <div className="flex gap-2 border border-line p-3">{handle}<div className="min-w-0 flex-1 space-y-3"><L10nField label="Soru" value={f.q} onChange={(q) => set({ faqs: p.faqs.map((x, k) => (k === i ? { ...x, q } : x)) })} /><L10nField label="Yanıt" rows={2} value={f.a} onChange={(a) => set({ faqs: p.faqs.map((x, k) => (k === i ? { ...x, a } : x)) })} /></div><button type="button" aria-label={`${i + 1}. soruyu sil`} onClick={() => { setKeys(keys.filter((_, k) => k !== i)); set({ faqs: p.faqs.filter((_, k) => k !== i) }); }} className="grid size-9 shrink-0 place-items-center text-soft hover:text-danger"><Icon name="trash" className="size-4" /></button></div>} /><Button kind="quiet" size="s" className="mt-3" onClick={() => { setKeys([...keys, Math.max(0, ...keys) + 1]); set({ faqs: [...p.faqs, { q: {}, a: {} }] }); }}>Soru ekle</Button></Panel>
      </div>
      <div className="space-y-5 xl:sticky xl:top-6">
        <Panel><div className="space-y-4"><Switch label="Metin onaylandı" help="Kapalıyken sayfada “taslak metin” uyarısı durur ve sayfa Google'a kapalıdır." value={!p.needsReview} onChange={(v) => set({ needsReview: !v })} /><Switch label="Sitede göster" value={p.visible} onChange={(visible) => set({ visible })} /><Text label="Adres" help={`/${p.slug}${p.id ? "  Değiştirirseniz menüdeki bağlantıları da güncelleyin." : ""}`} value={p.slug} onChange={(slug) => set({ slug })} /><Select label="Tür" value={p.kind} onChange={(v) => set({ kind: v as "yasal" })} options={[["kurumsal", "Kurumsal"], ["yasal", "Yasal"]]} /><L10nField label="Arama motoru başlığı" value={p.seoTitle} onChange={(seoTitle) => set({ seoTitle })} /><L10nField label="Arama motoru açıklaması" rows={3} value={p.seoDescription} onChange={(seoDescription) => set({ seoDescription })} />{p.id && canEdit && <Confirm title="Sayfa silinsin mi?" text="Bu işlem geri alınamaz." onYes={() => exec(() => deletePage(p.id!), "Sayfa silindi.", () => { setSaved(JSON.stringify(p)); router.push("/admin/sayfalar"); })}>Sayfayı sil</Confirm>}</div></Panel>
        <Panel title="Önizleme"><div dir={lang === "ar" ? "rtl" : "ltr"} className="max-h-96 overflow-y-auto text-sm"><Rich text={pick(p.body, lang)} lang={lang} /></div></Panel>
      </div>
    </fieldset>{canEdit && <SaveBar dirty={dirty || !p.id} busy={busy} onSave={() => exec(() => savePage(p), "Kaydedildi.", (id) => { const n = { ...p, id }; setP(n); setSaved(JSON.stringify(n)); if (!p.id) router.replace(`/admin/sayfalar/${id}`); })} />}</>
  );
}

/* ── Ayarlar ── */
export function SettingsForm({ initial }: { initial: Settings }) {
  const { busy, exec } = useRun(), [s, setS] = useState(initial), [saved, setSaved] = useState(JSON.stringify(initial)), set = (v: Partial<Settings>) => setS((x) => ({ ...x, ...v })), dirty = JSON.stringify(s) !== saved;
  useLeaveGuard(dirty);
  const social = (k: keyof Settings["social"], label: string) => <Text label={label} type="url" placeholder="https://" value={s.social[k]} onChange={(v) => set({ social: { ...s.social, [k]: v } })} />, company = (k: keyof Settings["company"], label: string) => <Text label={label} value={s.company[k]} onChange={(v) => set({ company: { ...s.company, [k]: v } })} />;
  return (
    <LangScope><div className="grid items-start gap-5 pb-24 xl:grid-cols-2">
      <Panel title="Yayın durumu"><div className="space-y-4"><Switch label="Site Google'a açık" help="Kapalıyken herkes siteyi görebilir ama arama motorları dizine eklemez." value={s.siteOpen} onChange={(siteOpen) => set({ siteOpen })} /><Switch label="“Site hazırlanıyor” bandını göster" help="Gerçek ürünler ve bilgiler girilince kapatın." value={s.placeholder} onChange={(placeholder) => set({ placeholder })} /></div></Panel>
      <Panel title="Marka"><div className="space-y-4"><Text label="Marka adı" value={s.name} onChange={(name) => set({ name })} /><ImageField label="Logo" help="Boşsa marka adı yazı olarak görünür." value={s.logo} onChange={(logo) => set({ logo })} /><div><p className="mb-1.5 text-xs font-semibold">Diller</p><div className="flex flex-wrap gap-4">{LANGS.map((l) => <label key={l} className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-ink" disabled={l === "tr"} checked={s.langs.includes(l)} onChange={(e) => set({ langs: LANGS.filter((x) => (x === l ? e.target.checked : s.langs.includes(x))) as Lang[] })} />{LANG_NAMES[l]}</label>)}</div></div></div></Panel>
      <Panel title="İletişim" aside={<LangTabs values={[s.address, s.hours]} />}><div className="grid gap-4 sm:grid-cols-2"><Text label="WhatsApp numarası" help="Ülke koduyla: 90 5XX XXX XX XX" inputMode="tel" value={s.whatsapp} onChange={(whatsapp) => set({ whatsapp })} /><Text label="Telefon" inputMode="tel" value={s.phone} onChange={(phone) => set({ phone })} /><Text label="E-posta" type="email" value={s.email} onChange={(email) => set({ email })} /><Text label="Telegram kanalı" placeholder="https://t.me/…" value={s.telegram} onChange={(telegram) => set({ telegram })} /><L10nField className="sm:col-span-2" label="Adres" rows={2} value={s.address} onChange={(address) => set({ address })} /><L10nField label="Çalışma saatleri" rows={2} value={s.hours} onChange={(hours) => set({ hours })} /><Text label="Harita bağlantısı" placeholder="https://" value={s.mapUrl} onChange={(mapUrl) => set({ mapUrl })} /></div></Panel>
      <Panel title="WhatsApp mesajları" aside={<LangTabs values={[s.messages.greeting, s.messages.closing]} />}><div className="space-y-4"><L10nField label="Açılış cümlesi" rows={2} help="Boşsa hazır metin kullanılır: “Merhaba, aşağıdaki ürün hakkında toptan satış bilgisi almak istiyorum.”" value={s.messages.greeting} onChange={(greeting) => set({ messages: { ...s.messages, greeting } })} /><L10nField label="Kapanış cümlesi" rows={2} help="Boşsa: “Fiyat ve stok bilgisi paylaşabilir misiniz?”" value={s.messages.closing} onChange={(closing) => set({ messages: { ...s.messages, closing } })} /></div></Panel>
      <Panel title="Sosyal medya"><div className="grid gap-4 sm:grid-cols-2">{social("instagram", "Instagram")}{social("facebook", "Facebook")}{social("tiktok", "TikTok")}{social("youtube", "YouTube")}{social("linkedin", "LinkedIn")}</div></Panel>
      <Panel title="Şirket bilgileri"><p className="mb-4 text-xs text-soft">Yasal metinlerde ve alt bilgide kullanılır.</p><div className="grid gap-4 sm:grid-cols-2">{company("title", "Ticari unvan")}{company("taxOffice", "Vergi dairesi")}{company("taxNo", "Vergi numarası")}{company("mersis", "MERSİS")}</div></Panel>
      <Panel title="Arama motorları" aside={<LangTabs values={[s.seo.title, s.seo.description]} />}><div className="space-y-4"><L10nField label="Site başlığı" value={s.seo.title} onChange={(title) => set({ seo: { ...s.seo, title } })} /><L10nField label="Site açıklaması" rows={3} value={s.seo.description} onChange={(description) => set({ seo: { ...s.seo, description } })} /><ImageField label="Paylaşım görseli" value={s.seo.image} onChange={(image) => set({ seo: { ...s.seo, image } })} /><Text label="Google Search Console doğrulama kodu" value={s.seo.verification} onChange={(verification) => set({ seo: { ...s.seo, verification } })} /></div></Panel>
      <Panel title="Katalog ve ölçüm"><div className="mb-5"><Switch label="Stok takibi" help="Açıkken stoğu 0 olan renk “Tükendi” görünür ve sipariş edilemez. Kapalıyken ürün sayfasında “Stok için bize sorun” yazar." value={s.stockTracking} onChange={(stockTracking) => set({ stockTracking })} /></div><div className="grid gap-4 sm:grid-cols-2"><Num label="Yeni ürün süresi (gün)" min={1} value={s.newDays} onChange={(newDays) => set({ newDays })} /><Num label="“Son ürünler” sınırı" help="Stok bu sayıya inince yazar" value={s.lowStock} onChange={(lowStock) => set({ lowStock })} /><Text label="Google Analytics 4" placeholder="G-XXXXXXX" value={s.ga4} onChange={(ga4) => set({ ga4 })} /><Text label="Google Tag Manager" placeholder="GTM-XXXXXX" value={s.gtm} onChange={(gtm) => set({ gtm })} /></div><p className="mt-3 text-xs text-soft">Google etiketleri yalnızca çerez izni veren ziyaretçide çalışır. İkisini birden yazarsanız ve GA4 Tag Manager içinde de kuruluysa ziyaretler iki kez sayılır.</p></Panel>
    </div><SaveBar dirty={dirty} busy={busy} onSave={() => exec(() => saveSettings(s), "Ayarlar kaydedildi.", () => setSaved(JSON.stringify(s)))} /></LangScope>
  );
}

/* ── Kullanıcılar ── */
export type UserRow = { id: number; email: string; name: string; role: UserInput["role"]; active: boolean; last: string };
export function Users({ rows, me }: { rows: UserRow[]; me: number }) {
  const { busy, exec } = useRun(), [u, setU] = useState<UserInput | null>(null);
  return (
    <><Button size="s" className="mb-4 min-h-10" onClick={() => setU({ email: "", name: "", role: "editor", active: true, password: "" })}>Kullanıcı ekle</Button>
      <ul className="divide-y divide-line border border-line bg-white">{rows.map((r) => <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3 text-sm"><span className="min-w-0 flex-1"><span className="font-semibold">{r.name}{r.id === me && " (siz)"}</span><span className="block truncate text-xs text-soft">{r.email}</span></span><span>{ROLE_NAMES[r.role]}{!r.active && <span className="text-danger"> · Kapalı</span>}</span><span className="w-40 text-xs text-soft max-md:hidden">{r.last}</span><Button kind="quiet" size="s" onClick={() => setU({ id: r.id, email: r.email, name: r.name, role: r.role, active: r.active, password: "" })}>Düzenle</Button></li>)}</ul>
      <dl className="mt-5 max-w-xl space-y-1 text-xs text-soft"><div><dt className="inline font-semibold text-ink">Yönetici:</dt> <dd className="inline">her şey, ayarlar ve kullanıcılar dahil.</dd></div><div><dt className="inline font-semibold text-ink">Editör:</dt> <dd className="inline">ürünler, kategoriler, sayfalar, site tasarımı ve talepler.</dd></div><div><dt className="inline font-semibold text-ink">İzleyici:</dt> <dd className="inline">yalnızca görüntüler.</dd></div></dl>
      <Sheet open={!!u} onClose={() => setU(null)} label="Kullanıcı" side="up">{u && <form className="space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); exec(() => saveUser(u), "Kaydedildi.", () => setU(null)); }}><h2 className="text-lg">{u.id ? "Kullanıcıyı düzenle" : "Yeni kullanıcı"}</h2><Text label="Ad" required value={u.name} onChange={(name) => setU({ ...u, name })} /><Text label="E-posta" type="email" required value={u.email} onChange={(email) => setU({ ...u, email })} /><Select label="Yetki" value={u.role} onChange={(v) => setU({ ...u, role: v as "editor" })} options={Object.entries(ROLE_NAMES)} /><Text label={u.id ? "Yeni parola" : "Parola"} help={u.id ? "Boş bırakırsanız parola değişmez." : "En az 10 karakter"} type="password" autoComplete="new-password" value={u.password} onChange={(password) => setU({ ...u, password })} /><Switch label="Hesap açık" value={u.active} onChange={(active) => setU({ ...u, active })} /><div className="flex justify-between pt-2">{u.id && u.id !== me ? <Confirm title="Kullanıcı silinsin mi?" size="m" onYes={() => exec(() => deleteUser(u.id!), "Kullanıcı silindi.", () => setU(null))}>Sil</Confirm> : <span />}<Button type="submit" disabled={busy}>Kaydet</Button></div></form>}</Sheet></>
  );
}

/* ── Medya ── */
export function MediaGrid({ rows, canEdit }: { rows: Media[]; canEdit: boolean }) {
  const router = useRouter(), { busy, exec } = useRun(), [sel, setSel] = useState<number[]>([]), { left, upload } = useUpload(() => router.refresh());
  return (
    <>{canEdit && <Drop onFiles={upload} left={left} className="mb-4 bg-white" />}
      {sel.length > 0 && <div className="sticky top-14 z-20 mb-3 flex items-center gap-3 bg-sand p-3 text-sm lg:top-0"><strong>{sel.length} görsel</strong><Confirm title={`${sel.length} görsel silinsin mi?`} text="Sitede kullanılan görseller silinmez." disabled={busy} onYes={() => exec(() => deleteMedia(sel), "Görseller silindi.", () => setSel([]))}>Sil</Confirm><Button kind="text" onClick={() => setSel([])}>Seçimi bırak</Button></div>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-6">{rows.map((m) => <li key={m.id}><label className={`relative block aspect-square bg-white ${sel.includes(m.id) ? "outline-2 outline-ink" : ""}`}><Image src={m.url} alt={m.name} fill sizes="220px" className="object-contain" />{canEdit && <input type="checkbox" aria-label={`${m.name} seç`} checked={sel.includes(m.id)} onChange={() => setSel(sel.includes(m.id) ? sel.filter((x) => x !== m.id) : [...sel, m.id])} className="absolute start-2 top-2 size-4 accent-ink" />}</label><p className="mt-1 truncate text-xs" title={m.name}>{m.name}</p><p className="text-micro text-soft">{m.width}×{m.height}, {Math.round(m.size / 1024)} KB</p></li>)}</ul>
      {!rows.length && <p className="py-14 text-center text-sm text-soft">Henüz görsel yüklenmedi. Sitedeki örnek görseller burada listelenmez.</p>}</>
  );
}

/* ── Sipariş talepleri ── */
export type RequestRow = { token: string; lang: Lang; items: ListItem[]; seen: boolean; date: string };
export function Requests({ rows, canEdit }: { rows: RequestRow[]; canEdit: boolean }) {
  const { busy, exec } = useRun();
  return (
    <ul className="space-y-3">{rows.map((r) => { const s = totals(r.items); return (
      <li key={r.token}><details className="border border-line bg-white" onToggle={(e) => { if (e.currentTarget.open && !r.seen && canEdit) exec(() => markRequest({ token: r.token, seen: true })); }}>
        <summary className="flex flex-wrap items-center gap-x-5 gap-y-1 p-4 text-sm">{!r.seen && <span className="bg-ink px-2 py-0.5 text-xs font-semibold text-paper">Yeni</span>}<span className="font-semibold">{r.date}</span><span>{s.models} model, {s.packs ? `${s.packs} seri, ` : ""}{s.pieces} adet</span><span className="text-soft">{LANG_NAMES[r.lang]}</span><Icon name="down" className="ms-auto size-4" /></summary>
        <div className="border-t border-line p-4"><ul className="divide-y divide-line text-sm">{groupItems(r.items).map(({ key, first: i, items: lines, pieces }) => <li key={key} className="flex items-center gap-3 py-2"><span className="relative h-12 w-9 shrink-0 bg-fill">{i.image && <Image src={i.image} alt="" fill sizes="36px" className="object-cover" />}</span><span className="min-w-0 flex-1">{i.name.tr}<span className="block text-xs text-soft">{i.code} · {i.colorName.tr} · {i.saleUnit === "adet" ? sizeText(lines) : packLabel(i.pack)}</span></span><span className="text-end tabular-nums">{i.saleUnit === "seri" && `${i.units} seri, `}{pieces} adet</span></li>)}</ul>
          <div className="mt-4 flex flex-wrap gap-2"><Link href={`/${r.lang}/liste/${r.token}`} target="_blank" className="inline-flex min-h-9 items-center gap-2 border border-line px-3 text-xs font-semibold hover:border-ink">Müşterinin gördüğü sayfa<Icon name="external" className="size-4" /></Link>{canEdit && <Confirm title="Talep silinsin mi?" text="Müşterideki bağlantı da çalışmaz olur." disabled={busy} onYes={() => exec(() => deleteRequest(r.token), "Talep silindi.")}>Sil</Confirm>}</div></div>
      </details></li>
    ); })}{!rows.length && <li className="border border-line bg-white py-14 text-center text-sm text-soft"><WaIcon className="mx-auto mb-3 size-6" />Henüz bağlantıyla gönderilen liste yok.</li>}</ul>
  );
}
