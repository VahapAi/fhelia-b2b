"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "./button";
import { Icon } from "@/components/ui/icons";
import { publishSite, restoreDraft, saveDraft } from "@/lib/admin/actions/site";
import { LANG_NAMES, pick, type L10n, type Lang } from "@/lib/i18n/config";
import { ANNOUNCEMENT, FOOTER, NAV, SECTIONS, type Field as Def, type SectionType } from "@/lib/site/defs";
import { blank, type Section, type SiteDoc } from "@/lib/site/doc";
import { ImageField } from "./media";
import { SEG, SEG_ITEM } from "./labels";
import { Confirm, input, L10nField, LangScope, LangTabs, Num, Select, Sortable, Switch, Toggle, useFormLang, useRun } from "./ui";

type Data = Record<string, unknown>;
export type LinkOption = { href: string; label: string };
const uid = () => Math.random().toString(36).slice(2, 9);

/** Alan tanımından form üretir (src/lib/site/defs.ts) */
function Fields({ defs, data, onChange, links }: { defs: Def[]; data: Data; onChange: (d: Data) => void; links: LinkOption[] }) {
  const set = (k: string, v: unknown) => onChange({ ...data, [k]: v });
  return <div className="space-y-4">{defs.map((f) => {
    const v = data[f.key];
    switch (f.type) {
      case "metin": case "uzun": return <L10nField key={f.key} label={f.label} help={f.help} rows={f.type === "uzun" ? 3 : undefined} value={(v as L10n) ?? {}} onChange={(x) => set(f.key, x)} />;
      case "gorsel": return <ImageField key={f.key} label={f.label} help={f.help} value={(v as string) ?? ""} onChange={(x) => set(f.key, x)} />;
      case "baglanti": return <LinkField key={f.key} label={f.label} value={(v as string) ?? ""} onChange={(x) => set(f.key, x)} links={links} />;
      case "secim": return <Select key={f.key} label={f.label} value={(v as string) ?? ""} onChange={(x) => set(f.key, x)} options={f.options} />;
      case "sayi": return <Num key={f.key} label={f.label} min={f.min} help={`${f.min} ile ${f.max} arası`} value={(v as number) ?? f.min} onChange={(x) => set(f.key, Math.min(f.max, x))} />;
      case "liste": return <Items key={f.key} def={f} value={(v as Data[]) ?? []} onChange={(x) => set(f.key, x)} links={links} />;
    }
  })}</div>;
}
function LinkField({ label, value, onChange, links }: { label: string; value: string; onChange: (v: string) => void; links: LinkOption[] }) {
  const known = !value || links.some((l) => l.href === value), [free, setFree] = useState(!known);
  return <div><Select label={label} value={free ? "*" : value} onChange={(v) => { setFree(v === "*"); if (v !== "*") onChange(v); }} options={[["", "Bağlantı yok"], ...links.map((l) => [l.href, l.label] as [string, string]), ["*", "Başka bir adres…"]]} />{free && <input aria-label={`${label} adresi`} value={value} onChange={(e) => onChange(e.target.value)} placeholder="https:// ya da /yol" className={`${input} mt-2`} />}</div>;
}
function Items({ def, value, onChange, links }: { def: Extract<Def, { type: "liste" }>; value: Data[]; onChange: (v: Data[]) => void; links: LinkOption[] }) {
  const { lang } = useFormLang(), ids = useRef(new WeakMap<Data, string>()), [open, setOpen] = useState<string | null>(null);
  // Öğelerin kimliği yalnızca bu formda yaşar; kaydedilen belgeye yazılmaz
  const idOf = (d: Data) => { if (!ids.current.has(d)) ids.current.set(d, uid()); return ids.current.get(d)!; };
  const titleKey = def.fields.find((f) => f.type === "metin")?.key;
  return (
    <div><p className="mb-1.5 text-[0.8125rem] font-semibold">{def.label}</p>{def.help && <p className="mb-2 text-xs text-soft">{def.help}</p>}
      <Sortable className="space-y-1.5" items={value} keyOf={idOf} onChange={onChange} render={(it, handle, i) => { const k = idOf(it), on = open === k; return (
        <div className="rounded-xl border border-line bg-paper"><div className="flex items-center">{handle}<button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : k)} className="flex min-h-10 min-w-0 flex-1 items-center justify-between gap-2 pe-2 text-start text-sm"><span className="truncate">{(titleKey && pick(it[titleKey] as L10n, lang)) || `${def.itemLabel} ${i + 1}`}</span><Icon name="down" className={`size-4 ${on ? "rotate-180" : ""}`} /></button><button type="button" aria-label={`${def.itemLabel} ${i + 1} sil`} onClick={() => onChange(value.filter((x) => x !== it))} className="grid size-9 shrink-0 place-items-center rounded-lg text-soft hover:text-danger"><Icon name="trash" className="size-4" /></button></div>
          {on && <div className="border-t border-line p-3"><Fields defs={def.fields} data={it} links={links} onChange={(d) => { ids.current.set(d, k); onChange(value.map((x) => (x === it ? d : x))); }} /></div>}</div>
      ); }} />
      {value.length < def.max && <Button kind="quiet" size="s" className="mt-2" onClick={() => { const d = blank(def.fields); setOpen(idOf(d)); onChange([...value, d]); }}><Icon name="plus" className="size-4" />{def.itemLabel} ekle</Button>}
    </div>
  );
}

type Props = { initial: SiteDoc; rev: number; changed: boolean; langs: Lang[]; links: LinkOption[]; versions: { id: number; label: string }[]; canEdit: boolean };
export function SiteEditor(p: Props) { return <LangScope><Editor {...p} /></LangScope>; }

function Editor({ initial, rev: firstRev, changed, links, versions, canEdit, langs }: Props) {
  const { lang } = useFormLang(), { busy, exec } = useRun(), frame = useRef<HTMLIFrameElement>(null);
  const [doc, setDoc] = useState(initial), [open, setOpen] = useState<string | null>(null), [view, setView] = useState<"desktop" | "mobile">("desktop"), [tab, setTab] = useState<"duzenle" | "onizle">("duzenle"), [state, setState] = useState<"kayitli" | "yaziliyor" | "hata">("kayitli"), [error, setError] = useState(""), [pending, setPending] = useState(changed);
  const rev = useRef(firstRev), last = useRef(JSON.stringify(initial)), queue = useRef<Promise<unknown>>(Promise.resolve());
  const post = (m: object) => frame.current?.contentWindow?.postMessage(m, location.origin);

  // Yazma durduktan sonra taslak kaydedilir ve önizleme yenilenir. Kayıtlar sıraya girer; biri bitmeden diğeri başlamaz.
  useEffect(() => {
    const text = JSON.stringify(doc);
    if (!canEdit || text === last.current) return;
    const timer = setTimeout(() => {
      setState("yaziliyor");
      queue.current = queue.current.then(async () => {
        const r = await saveDraft({ rev: rev.current, doc }).catch(() => ({ ok: false as const, error: "Bağlantı kurulamadı. Değişiklik yapınca yeniden denenecek." }));
        if (r.ok) { rev.current = r.data; last.current = text; setState("kayitli"); setPending(true); post({ tur: "yenile" }); } else { setState("hata"); setError(r.error); }
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [doc, canEdit]);
  const unsaved = JSON.stringify(doc) !== last.current; // eslint-disable-line react-hooks/refs -- yalnızca durum yazısı
  useEffect(() => { if (!unsaved) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener("beforeunload", f); return () => removeEventListener("beforeunload", f); }, [unsaved]);

  const setSection = (id: string, v: Partial<Section>) => setDoc((d) => ({ ...d, sections: d.sections.map((s) => (s.id === id ? ({ ...s, ...v } as Section) : s)) }));
  const show = (k: string) => { setOpen(open === k ? null : k); if (open !== k) post({ tur: "git", id: k }); };
  const add = (type: SectionType) => { const id = `${type}-${uid()}`; setDoc((d) => ({ ...d, sections: [...d.sections, { id, type, on: true, data: blank(SECTIONS[type].fields) } as unknown as Section] })); setOpen(id); };
  const restore = (v: number) => exec(() => restoreDraft(v), "Taslak geri alındı.", (r) => { rev.current = r.rev; last.current = JSON.stringify(r.doc); setDoc(r.doc); setPending(v !== 0); setOpen(null); post({ tur: "yenile" }); });
  const src = `/admin/onizleme?yol=/${langs.includes(lang) ? lang : "tr"}`;
  const row = ({ k, title, children, handle, extra }: { k: string; title: string; children: React.ReactNode; handle?: React.ReactNode; extra?: React.ReactNode }) => (<div className={`overflow-hidden rounded-xl border bg-white shadow-xs ${open === k ? "border-accent/40" : "border-line"}`}><div className="flex items-center ps-1">{handle}<button type="button" aria-expanded={open === k} onClick={() => show(k)} className={`flex min-h-12 min-w-0 flex-1 items-center justify-between gap-2 pe-3 text-start text-sm font-semibold ${handle ? "" : "ps-3"}`}>{title}<Icon name="down" className={`size-4 transition-transform ${open === k ? "rotate-180" : ""}`} /></button>{extra}</div>{open === k && <div className="border-t border-line p-4">{children}</div>}</div>);

  return (
    <div className="flex h-[calc(100dvh-3.5rem-var(--tab))] flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-white px-3 py-2">
        <LangTabs />
        <div className={`${SEG} max-lg:hidden`} role="group" aria-label="Önizleme boyutu">{(["desktop", "mobile"] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} aria-label={v === "desktop" ? "Bilgisayar" : "Telefon"} onClick={() => setView(v)} className={`${SEG_ITEM} !px-2.5`}><Icon name={v} className="size-4" /></button>)}</div>
        <div className={`${SEG} lg:hidden`} role="group">{(["duzenle", "onizle"] as const).map((v) => <button key={v} type="button" aria-pressed={tab === v} onClick={() => setTab(v)} className={SEG_ITEM}>{v === "duzenle" ? "Düzenle" : "Önizle"}</button>)}</div>
        <p role="status" className={`text-xs ${state === "hata" ? "font-semibold text-danger" : "text-soft"}`}>{state === "hata" ? error : state === "yaziliyor" || unsaved ? "Taslak kaydediliyor…" : pending ? "Taslak kayıtlı, henüz yayında değil" : "Yayındaki hâliyle aynı"}</p>
        {canEdit && <div className="ms-auto flex items-center gap-2">
          <select aria-label="Eski sürüme dön" value="" disabled={busy} onChange={(e) => { const v = Number(e.target.value.slice(1)); if (confirm("Taslağınız seçtiğiniz sürümle değiştirilecek. Yayındaki site, siz yayınlayana kadar değişmez.")) restore(v); }} className="h-10 max-w-36 rounded-lg border border-line bg-white ps-3 text-[0.8125rem] font-semibold shadow-xs"><option value="">Geri dön…</option><option value="v0">Yayındaki hâline</option>{versions.map((v) => <option key={v.id} value={`v${v.id}`}>{v.label}</option>)}</select>
          <Confirm kind="ink" size="m" title="Değişiklikler yayınlansın mı?" text="Ana sayfa, üst menü, duyuru ve alt bilgi tüm dillerde güncellenir." yes="Yayınla" disabled={busy || unsaved || !pending || state !== "kayitli"} onYes={() => exec(() => publishSite(rev.current), "Site güncellendi.", () => setPending(false))}>Yayınla</Confirm>
        </div>}
      </div>
      <div className="flex min-h-0 flex-1">
        <fieldset disabled={!canEdit} className={`w-full min-w-0 shrink-0 space-y-2 overflow-y-auto border-e border-line bg-paper p-3 lg:block lg:w-[25rem] ${tab === "onizle" ? "max-lg:hidden" : ""}`}>
          {row({ k: "duyuru", title: "Duyuru bandı", children: <div className="space-y-4"><Switch label="Göster" value={doc.announcement.on} onChange={(on) => setDoc({ ...doc, announcement: { ...doc.announcement, on } })} /><Fields defs={ANNOUNCEMENT} data={doc.announcement} links={links} onChange={(d) => setDoc({ ...doc, announcement: d as SiteDoc["announcement"] })} /></div> })}
          {row({ k: "menu", title: "Üst menü", children: <Fields defs={NAV} data={doc.nav} links={links} onChange={(d) => setDoc({ ...doc, nav: d as SiteDoc["nav"] })} /> })}
          <div className="px-1 pt-3 pb-1"><p className="text-[0.8125rem] font-semibold">Ana sayfa bölümleri</p><p className="text-xs text-soft">Sırayı değiştirmek için tutamaçtan sürükleyin.</p></div>
          <Sortable className="space-y-2" items={doc.sections} keyOf={(s) => s.id} onChange={(sections) => setDoc({ ...doc, sections })} render={(s, handle) => { const title = pick((s.data as { title?: L10n }).title, "tr"), def = SECTIONS[s.type]; return row({ k: s.id, title: title ? `${def.label}: ${title}` : def.label, handle, extra: <Toggle label={`${def.label} göster`} value={s.on} onChange={(on) => setSection(s.id, { on })} />, children: <><Fields defs={def.fields as Def[]} data={s.data as unknown as Data} links={links} onChange={(d) => setSection(s.id, { data: d } as never)} />{s.type === "telegram" && <p className="mt-3 text-xs text-soft">Bu alan, Ayarlar’a Telegram bağlantısı yazılınca görünür.</p>}<Button kind="danger" size="s" className="mt-5" onClick={() => { if (confirm("Bu bölüm taslaktan kaldırılsın mı?")) setDoc({ ...doc, sections: doc.sections.filter((x) => x.id !== s.id) }); }}>Bölümü kaldır</Button></> }); }} />
          <div className="rounded-xl border-2 border-dashed border-line p-3"><Select label="Bölüm ekle" value="" onChange={(v) => v && add(v as SectionType)} options={[["", "Bölüm türü seçin"], ...(Object.entries(SECTIONS) as [SectionType, { label: string; once?: boolean }][]).filter(([k, d]) => !d.once || !doc.sections.some((s) => s.type === k)).map(([k, d]) => [k, d.label] as [string, string])]} /></div>
          {row({ k: "alt", title: "Alt bilgi", children: <Fields defs={FOOTER} data={doc.footer} links={links} onChange={(d) => setDoc({ ...doc, footer: d as unknown as SiteDoc["footer"] })} /> })}
        </fieldset>
        <div className={`min-w-0 flex-1 justify-center overflow-clip bg-[#e6e8ec] lg:flex lg:p-4 ${tab === "duzenle" ? "max-lg:hidden" : "flex"}`}><Preview frame={frame} src={src} title={`${LANG_NAMES[lang]} önizleme`} mobile={view === "mobile"} /></div>
      </div>
    </div>
  );
}
/** Bilgisayar görünümü gerçek 1280 piksel genişlikte çizilir, ekrana sığacak kadar küçültülür. */
function Preview({ frame, src, title, mobile }: { frame: React.RefObject<HTMLIFrameElement | null>; src: string; title: string; mobile: boolean }) {
  const box = useRef<HTMLDivElement>(null), [w, setW] = useState(0), [h, setH] = useState(0);
  useEffect(() => { const el = box.current; if (!el) return; const o = new ResizeObserver(([e]) => { setW(e.contentRect.width); setH(e.contentRect.height); }); o.observe(el); return () => o.disconnect(); }, []);
  const small = mobile || w < 700, width = small ? Math.min(390, w || 390) : 1280, k = small ? 1 : Math.min(1, w / 1280);
  return <div ref={box} className={`relative h-full w-full overflow-clip lg:rounded-xl ${small ? "" : "bg-white shadow-md"}`}><iframe ref={frame} src={src} title={title} style={{ width, height: h / k, transform: `scale(${k})`, transformOrigin: "0 0", marginInlineStart: small ? Math.max(0, (w - width) / 2) : 0 }} className={`border-0 bg-white ${mobile ? "rounded-2xl shadow-md" : ""}`} /></div>;
}
