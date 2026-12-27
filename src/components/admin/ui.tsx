"use client";
import { unstable_rethrow, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, useTransition, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { LANG_NAMES, LANGS, type L10n, type Lang } from "@/lib/i18n/config";
import type { Result } from "@/lib/admin/result";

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
  const list = useSyncExternalStore(sub, () => notes, () => NONE);
  return <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-80 flex flex-col items-center gap-2">{list.map((n) => <p key={n.id} role={n.bad ? "alert" : "status"} className={`pointer-events-auto max-w-lg px-4 py-3 text-sm font-semibold text-white ${n.bad ? "bg-danger" : "bg-ink"}`}>{n.text}</p>)}</div>;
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
export const input = "min-h-10 w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-ink disabled:bg-fill";
export function Field({ label, help, children, className = "", aside }: { label: string; help?: string; children: ReactNode; className?: string; aside?: ReactNode }) {
  return <label className={`block cursor-default ${className}`}><span className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold">{label}{aside}</span>{children}{help && <span className="mt-1 block text-xs text-soft">{help}</span>}</label>;
}
export const Text = ({ label, help, value, onChange, className, ...p }: { label: string; help?: string; value: string; onChange: (v: string) => void } & Omit<ComponentProps<"input">, "value" | "onChange">) => <Field label={label} help={help} className={className}><input {...p} value={value} onChange={(e) => onChange(e.target.value)} className={input} /></Field>;
export function Num({ label, help, value, onChange, min = 0, className }: { label: string; help?: string; value: number; onChange: (v: number) => void; min?: number; className?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  return <Field label={label} help={help} className={className}><input inputMode="numeric" value={draft ?? value} onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 7); setDraft(v); if (v !== "" && Number(v) >= min) onChange(Number(v)); }} onBlur={() => setDraft(null)} className={input} /></Field>;
}
export const Select = ({ label, help, value, onChange, options, className }: { label: string; help?: string; value: string; onChange: (v: string) => void; options: readonly (readonly [string, string])[]; className?: string }) => <Field label={label} help={help} className={className}><select value={value} onChange={(e) => onChange(e.target.value)} className={input}>{options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></Field>;
export const Switch = ({ label, help, value, onChange, disabled }: { label: string; help?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) => (
  <label className="flex items-start gap-3 py-1 text-sm"><input type="checkbox" role="switch" checked={value} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" /><span aria-hidden className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-good peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink after:absolute after:start-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" /><span><span className="font-semibold">{label}</span>{help && <span className="block text-xs text-soft">{help}</span>}</span></label>
);
export const Panel = ({ title, children, aside, className = "" }: { title?: string; children: ReactNode; aside?: ReactNode; className?: string }) => <section className={`border border-line bg-white p-4 md:p-5 ${className}`}>{title && <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-base">{title}</h2>{aside}</div>}{children}</section>;

/* ── Dört dilli alanlar: sayfadaki dil sekmesi tüm alanları birlikte değiştirir ── */
const LangCtx = createContext<{ lang: Lang; set: (l: Lang) => void }>({ lang: "tr", set: () => {} });
export function LangScope({ children }: { children: ReactNode }) { const [lang, set] = useState<Lang>("tr"); return <LangCtx value={{ lang, set }}>{children}</LangCtx>; }
export const useFormLang = () => useContext(LangCtx);
export function LangTabs({ values = [] }: { values?: L10n[] }) {
  const { lang, set } = useFormLang();
  return <div className="flex" role="group" aria-label="İçerik dili">{LANGS.map((l) => { const missing = values.filter((v) => v.tr?.trim() && !v[l]?.trim()).length; return <button key={l} type="button" aria-pressed={l === lang} onClick={() => set(l)} title={missing ? `${missing} alan ${LANG_NAMES[l]} yazılmamış, sitede Türkçesi görünür` : undefined} className={`min-h-9 border border-e-0 border-line px-3 text-xs font-semibold last:border-e ${l === lang ? "bg-ink text-paper" : "bg-white hover:bg-fill"}`}>{l.toUpperCase()}{missing > 0 && <span className={`ms-1 ${l === lang ? "text-sand" : "text-warn"}`}>•</span>}</button>; })}</div>;
}
export function L10nField({ label, help, value, onChange, rows, className }: { label: string; help?: string; value: L10n; onChange: (v: L10n) => void; rows?: number; className?: string }) {
  const { lang } = useFormLang(), id = useId(), p = { id, value: value[lang] ?? "", dir: lang === "ar" ? "rtl" as const : "ltr" as const, lang, placeholder: lang === "tr" ? undefined : value.tr, className: `${input} placeholder:text-soft/60` };
  return <Field label={label} help={help} className={className} aside={<span className="font-normal text-soft">{lang.toUpperCase()}</span>}>{rows ? <textarea {...p} rows={rows} onChange={(e) => onChange({ ...value, [lang]: e.target.value })} /> : <input {...p} onChange={(e) => onChange({ ...value, [lang]: e.target.value })} />}</Field>;
}

/* ── Onay ── */
export function Confirm({ children, title, text, yes = "Sil", onYes, kind = "danger", size = "s", disabled }: { children: ReactNode; title: string; text?: string; yes?: string; onYes: () => void; kind?: "danger" | "quiet" | "ink"; size?: "s" | "m"; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  return <><Button kind={kind} size={size} disabled={disabled} onClick={() => setOpen(true)}>{children}</Button>
    <Sheet open={open} onClose={() => setOpen(false)} label={title} side="up" className="sm:!max-w-sm"><div className="p-6"><h2 className="text-lg">{title}</h2>{text && <p className="mt-2 text-sm text-soft">{text}</p>}<div className="mt-6 flex justify-end gap-2"><Button kind="quiet" size="s" className="min-h-10" onClick={() => setOpen(false)}>Vazgeç</Button><Button kind={kind === "danger" ? "danger" : "ink"} size="s" className="min-h-10" onClick={() => { setOpen(false); onYes(); }}>{yes}</Button></div></div></Sheet></>;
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
        const handle = <button type="button" aria-label={`Taşı, ${i + 1}. sıra`} title="Sürükleyip taşıyın ya da ok tuşlarını kullanın" className="grid size-9 shrink-0 cursor-grab touch-none place-items-center text-soft hover:text-ink active:cursor-grabbing"
          onKeyDown={(e) => { const d = ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : 0; if (d) { e.preventDefault(); move(i, i + d); } }}
          onPointerDown={(e) => { e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId); setDrag(k); }}
          onPointerMove={(e) => { if (drag !== k) return; const over = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>("[data-sira]")).find((x) => x && x.parentElement === box.current); if (over && over.dataset.sira !== String(k)) move(live.current.findIndex((x) => keyOf(x) === k), live.current.findIndex((x) => String(keyOf(x)) === over.dataset.sira)); }}
          onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}><Icon name="drag" className="size-4" /></button>;
        return <li key={k} data-sira={k} className={`${drag === k ? "opacity-50" : ""} ${as === "grid" ? "min-w-0" : ""}`}>{render(it, handle, i)}</li>;
      })}
    </ul>
  );
}
