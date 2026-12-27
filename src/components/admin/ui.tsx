"use client";
import { unstable_rethrow, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, useTransition, type ComponentProps, type ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { LANG_NAMES, LANGS, type L10n, type Lang } from "@/lib/i18n/config";
import type { Result } from "@/lib/admin/result";
import { Button } from "./button";
import { Sign, Tile, type SignName } from "./icons";
import { SEG, SEG_ITEM } from "./labels";

/* ── Bildirim ── */
type Note = { id: number; text: string; bad: boolean };
let notes: Note[] = [];
const subs = new Set<() => void>(), NONE: Note[] = [], sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function notify(text: string, bad = false) {
  const id = Date.now() + Math.random();
  notes = [...notes.slice(-2), { id, text, bad }]; subs.forEach((f) => f());
  setTimeout(() => { notes = notes.filter((n) => n.id !== id); subs.forEach((f) => f()); }, bad ? 9000 : 3500);
}
export function Notes() {
  const list = useSyncExternalStore(sub, () => notes, () => NONE), box = useRef<HTMLDivElement>(null);
  // Üst katmanda durur; açık pencerenin arkasında kalmasın diye her yeni bildirimde yeniden öne alınır
  useEffect(() => { const el = box.current; if (!el?.showPopover) return; if (el.matches(":popover-open")) el.hidePopover(); el.showPopover(); }, [list]);
  return <div ref={box} popover="manual" aria-live="polite" className="pointer-events-none fixed inset-x-4 top-auto bottom-24 m-0 flex w-auto flex-col items-center gap-2 overflow-visible border-0 bg-transparent p-0">{list.map((n) => <p key={n.id} role={n.bad ? "alert" : "status"} className={`panel-up pointer-events-auto flex max-w-lg items-start gap-2.5 !rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${n.bad ? "bg-danger" : "bg-ink"}`}><Sign name={n.bad ? "alert" : "check"} className={`mt-px size-4.5 ${n.bad ? "" : "text-[#5ddc93]"}`} />{n.text}</p>)}</div>;
}
/** Sunucu işlemini çalıştırır, sonucu bildirir. Bağlantı koparsa da kullanıcı bilgilendirilir; sunucunun yönlendirmesi hata sayılmaz. */
export function useRun() {
  const [busy, start] = useTransition(), router = useRouter();
  const exec = useCallback(<T,>(fn: () => Promise<Result<T>>, ok?: string, then?: (data: T) => void) => start(async () => {
    let r: Result<T>;
    try { r = await fn(); } catch (e) { unstable_rethrow(e); return notify("Bağlantı kurulamadı. Yazdıklarınız duruyor, yeniden deneyin.", true); }
    if (!r) return; // giriş sayfasına yönlendirildi
    if (!r.ok) return notify(r.error, true);
    if (ok) notify(ok);
    then?.(r.data);
    router.refresh();
  }), [router]);
  return { busy, exec };
}
/** Kaydedilmemiş değişiklik varken sayfadan çıkışı sorar. */
export function useLeaveGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const stop = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => { const a = (e.target as Element).closest?.("a[href]"); if (a && !a.getAttribute("target") && !e.defaultPrevented && !confirm("Kaydetmediğiniz değişiklikler silinecek. Çıkılsın mı?")) { e.preventDefault(); e.stopPropagation(); } };
    addEventListener("beforeunload", stop); document.addEventListener("click", click, true);
    return () => { removeEventListener("beforeunload", stop); document.removeEventListener("click", click, true); };
  }, [dirty]);
}

/* ── Alanlar ── */
export const input = "min-h-10 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm shadow-xs outline-none transition placeholder:text-soft/70 hover:border-ink/25 focus:border-accent focus:ring-3 focus:ring-accent/15 disabled:bg-fill max-md:text-base";
export function Field({ label, help, children, className = "", aside }: { label: string; help?: string; children: ReactNode; className?: string; aside?: ReactNode }) {
  return <label className={`block cursor-default ${className}`}><span className="mb-1.5 flex items-center justify-between gap-2 text-[0.8125rem] font-semibold">{label}{aside}</span>{children}{help && <span className="mt-1.5 block text-xs text-soft">{help}</span>}</label>;
}
export const Text = ({ label, help, value, onChange, className, ...p }: { label: string; help?: string; value: string; onChange: (v: string) => void } & Omit<ComponentProps<"input">, "value" | "onChange">) => <Field label={label} help={help} className={className}><input {...p} value={value} onChange={(e) => onChange(e.target.value)} className={input} /></Field>;
export function Num({ label, help, value, onChange, min = 0, className }: { label: string; help?: string; value: number; onChange: (v: number) => void; min?: number; className?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  return <Field label={label} help={help} className={className}><input inputMode="numeric" value={draft ?? value} onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 7); setDraft(v); if (v !== "" && Number(v) >= min) onChange(Number(v)); }} onBlur={() => setDraft(null)} className={input} /></Field>;
}
export const Select = ({ label, help, value, onChange, options, className }: { label: string; help?: string; value: string; onChange: (v: string) => void; options: readonly (readonly [string, string])[]; className?: string }) => <Field label={label} help={help} className={className}><select value={value} onChange={(e) => onChange(e.target.value)} className={input}>{options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></Field>;
const TRACK = "relative h-6 w-10 shrink-0 rounded-full bg-[#c3c8d1] transition-colors peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-disabled:opacity-50 after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-4";
export const Switch = ({ label, help, value, onChange, disabled }: { label: string; help?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) => (
  <label className="relative flex items-start justify-between gap-4 py-1 text-sm"><span><span className="font-semibold">{label}</span>{help && <span className="mt-0.5 block text-xs text-soft">{help}</span>}</span><input type="checkbox" role="switch" checked={value} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" /><span aria-hidden className={TRACK} /></label>
);
/** Yazısı olmayan açma kapama düğmesi */
export const Toggle = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => <label className="relative grid size-12 shrink-0 place-items-center" title={value ? "Görünüyor" : "Gizli"}><input type="checkbox" role="switch" aria-label={label} checked={value} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" /><span aria-hidden className={`${TRACK} scale-[0.8]`} /></label>;
export const Panel = ({ title, text, icon, children, aside, className = "", id }: { title?: string; text?: string; icon?: SignName; children: ReactNode; aside?: ReactNode; className?: string; id?: string }) => <section id={id} className={`rounded-2xl border border-line bg-white p-4 shadow-xs max-lg:scroll-mt-14 md:p-5 ${className}`}>{title && <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2"><div className="flex min-w-0 items-center gap-3">{icon && <Tile name={icon} />}<div className="min-w-0"><h2 className="text-[0.9375rem] leading-snug">{title}</h2>{text && <p className="text-xs text-soft">{text}</p>}</div></div>{aside}</div>}{children}</section>;
const TONE = { good: "bg-good/10 text-good", warn: "bg-[#f5a524]/15 text-warn", danger: "bg-danger/10 text-danger", accent: "bg-accent/10 text-accent", plain: "bg-fill text-soft" };
export type Tone = keyof typeof TONE;
export const Badge = ({ tone = "plain", dot, children }: { tone?: Tone; dot?: boolean; children: ReactNode }) => <span className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap ${TONE[tone]}`}>{dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}{children}</span>;
export const Empty = ({ icon, title, text, children }: { icon: SignName; title: string; text?: string; children?: ReactNode }) => <div className="flex flex-col items-center px-4 py-10 text-center"><Tile name={icon} className="size-12 rounded-2xl bg-fill text-soft" icon="size-6" /><p className="mt-3 text-sm font-semibold">{title}</p>{text && <p className="mt-1 max-w-sm text-[0.8125rem] text-soft">{text}</p>}{children && <div className="mt-4 flex flex-wrap justify-center gap-2">{children}</div>}</div>;
export const DialogHead = ({ title, onClose, children }: { title: string; onClose: () => void; children?: ReactNode }) => <div className="flex shrink-0 items-center gap-3 border-b border-line px-5 py-3"><h2 className="flex-1 text-base">{title}</h2>{children}<button type="button" onClick={onClose} aria-label="Kapat" className="-me-2 grid size-10 place-items-center rounded-lg text-soft hover:bg-fill hover:text-ink"><Icon name="close" className="size-4.5" /></button></div>;

/* ── Dört dilli alanlar: sayfadaki dil sekmesi tüm alanları birlikte değiştirir ── */
const LangCtx = createContext<{ lang: Lang; set: (l: Lang) => void }>({ lang: "tr", set: () => {} });
export function LangScope({ children }: { children: ReactNode }) { const [lang, set] = useState<Lang>("tr"); return <LangCtx value={{ lang, set }}>{children}</LangCtx>; }
export const useFormLang = () => useContext(LangCtx);
export function LangTabs({ values = [] }: { values?: L10n[] }) {
  const { lang, set } = useFormLang();
  return <div className={SEG} role="group" aria-label="İçerik dili">{LANGS.map((l) => { const missing = values.filter((v) => v.tr?.trim() && !v[l]?.trim()).length; return <button key={l} type="button" aria-pressed={l === lang} onClick={() => set(l)} title={missing ? `${missing} alan ${LANG_NAMES[l]} yazılmamış, sitede Türkçesi görünür` : LANG_NAMES[l]} className={`${SEG_ITEM} relative !px-2.5`}>{l.toUpperCase()}{missing > 0 && <span aria-hidden className="absolute end-1 top-1 size-1.5 rounded-full bg-[#f5a524]" />}</button>; })}</div>;
}
export function L10nField({ label, help, value, onChange, rows, className }: { label: string; help?: string; value: L10n; onChange: (v: L10n) => void; rows?: number; className?: string }) {
  const { lang } = useFormLang(), id = useId(), p = { id, value: value[lang] ?? "", dir: lang === "ar" ? "rtl" as const : "ltr" as const, lang, placeholder: lang === "tr" ? undefined : value.tr, className: `${input} placeholder:text-soft/60` };
  return <Field label={label} help={help} className={className} aside={<span className="rounded bg-fill px-1.5 text-micro font-semibold text-soft">{lang.toUpperCase()}</span>}>{rows ? <textarea {...p} rows={rows} onChange={(e) => onChange({ ...value, [lang]: e.target.value })} /> : <input {...p} onChange={(e) => onChange({ ...value, [lang]: e.target.value })} />}</Field>;
}

/* ── Onay ── */
export function Confirm({ children, title, text, yes = "Sil", onYes, kind = "danger", size = "s", disabled }: { children: ReactNode; title: string; text?: string; yes?: string; onYes: () => void; kind?: "danger" | "quiet" | "ink"; size?: "s" | "m"; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  return <><Button kind={kind} size={size} disabled={disabled} onClick={() => setOpen(true)}>{children}</Button>
    <Sheet open={open} onClose={() => setOpen(false)} label={title} side="up" className="sm:!max-w-sm"><div className="p-6">{kind === "danger" && <Tile name="alert" className="mb-4 size-11 rounded-full bg-danger/10 text-danger" icon="size-5.5" />}<h2 className="text-lg leading-snug">{title}</h2>{text && <p className="mt-1.5 text-sm text-soft">{text}</p>}<div className="mt-6 flex justify-end gap-2"><Button kind="quiet" onClick={() => setOpen(false)}>Vazgeç</Button><Button className={kind === "danger" ? "!bg-danger" : ""} onClick={() => { setOpen(false); onYes(); }}>{yes}</Button></div></div></Sheet></>;
}

/* ── Sıralama: tutamaçtan sürüklenir (fare ve dokunma), klavyede ok tuşlarıyla taşınır ── */
export function Sortable<T>({ items, onChange, keyOf, render, className = "", as = "list" }: { items: T[]; onChange: (v: T[]) => void; keyOf: (v: T) => string | number; render: (v: T, handle: ReactNode, i: number) => ReactNode; className?: string; as?: "list" | "grid" }) {
  const box = useRef<HTMLUListElement>(null), [drag, setDrag] = useState<string | number | null>(null), live = useRef(items);
  useEffect(() => { live.current = items; }, [items]);
  const move = (from: number, to: number) => { if (to < 0 || to >= live.current.length || from === to || from < 0) return; const next = [...live.current]; next.splice(to, 0, ...next.splice(from, 1)); live.current = next; onChange(next); };
  return (
    <ul ref={box} className={className}>
      {items.map((it, i) => {
        const k = keyOf(it);
        const handle = <button type="button" aria-label={`Taşı, ${i + 1}. sıra`} title="Sürükleyip taşıyın ya da ok tuşlarını kullanın" className="grid size-9 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-soft/70 hover:bg-fill hover:text-ink active:cursor-grabbing"
          onKeyDown={(e) => { const d = ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : 0; if (d) { e.preventDefault(); move(i, i + d); } }}
          onPointerDown={(e) => { e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId); setDrag(k); }}
          onPointerMove={(e) => { if (drag !== k) return; const over = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>("[data-sira]")).find((x) => x && x.parentElement === box.current); if (over && over.dataset.sira !== String(k)) move(live.current.findIndex((x) => keyOf(x) === k), live.current.findIndex((x) => String(keyOf(x)) === over.dataset.sira)); }}
          onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}><Icon name="drag" className="size-4" /></button>;
        return <li key={k} data-sira={k} className={`${drag === k ? "relative z-10 rounded-xl bg-white opacity-80 shadow-lg" : ""} ${as === "grid" ? "min-w-0" : ""}`}>{render(it, handle, i)}</li>;
      })}
    </ul>
  );
}
