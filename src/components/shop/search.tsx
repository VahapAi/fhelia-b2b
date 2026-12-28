"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { Icon } from "@/components/ui/icons";
import { fill, fold } from "@/lib/i18n/config";
import { count, track } from "@/lib/track";
import type { SearchItem, SearchLink, SearchResult, SearchStart } from "@/lib/types";
import { useShop } from "./context";

const WAIT = 280, CLOSE_MS = 240;

/* ── Yanıtlar sayfa açık kaldıkça bellekte durur: silip yeniden yazınca beklenmez ── */
const memory = new Map<string, unknown>();
async function load<T>(lang: string, q: string, signal?: AbortSignal): Promise<T> {
  const key = `${lang}|${q}`;
  if (memory.has(key)) return memory.get(key) as T;
  const r = await fetch(`/api/arama?dil=${lang}${q ? `&q=${encodeURIComponent(q)}` : ""}`, { signal });
  if (!r.ok) throw new Error(String(r.status));
  const data = (await r.json()) as T;
  if (memory.size > 60) memory.clear();
  memory.set(key, data);
  return data;
}
/** Simgeye yaklaşınca açılış içeriği önden iner */
export const warmSearch = (lang: string) => { load(lang, "").catch(() => {}); };

/* ── Son aramalar yalnızca bu tarayıcıda durur ── */
const RECENT = "son-aramalar", NONE: string[] = [];
let recent: string[] | null = null;
const watchers = new Set<() => void>();
const readRecent = () => { if (!recent) { try { const v: unknown = JSON.parse(localStorage.getItem(RECENT) ?? "[]"); recent = Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 6) : NONE; } catch { recent = NONE; } } return recent; };
const writeRecent = (list: string[]) => { recent = list; try { if (list.length) localStorage.setItem(RECENT, JSON.stringify(list)); else localStorage.removeItem(RECENT); } catch { /* gizli pencerede kayıt kapalı olabilir */ } watchers.forEach((f) => f()); };
const useRecent = () => useSyncExternalStore((f) => { watchers.add(f); return () => { watchers.delete(f); }; }, readRecent, () => NONE);

/** Ok yönünde en yakın bağlantı: aynı satır ya da sütundakiler öncelikli */
function nearest(from: Element, key: string, list: HTMLElement[]) {
  const a = from.getBoundingClientRect(), gap = (s1: number, e1: number, s2: number, e2: number) => Math.max(0, s2 - e1, s1 - e2);
  let best: HTMLElement | undefined, low = Infinity;
  for (const el of list) {
    if (el === from) continue;
    const b = el.getBoundingClientRect(), side = key === "ArrowLeft" || key === "ArrowRight";
    const ahead = key === "ArrowDown" ? b.top - a.bottom : key === "ArrowUp" ? a.top - b.bottom : key === "ArrowRight" ? b.left - a.right : a.left - b.right;
    if (ahead < -4) continue;
    const off = side ? gap(a.top, a.bottom, b.top, b.bottom) : gap(a.left, a.right, b.left, b.right), mid = side ? Math.abs(a.top - b.top) : Math.abs(a.left - b.left), cost = Math.max(0, ahead) + off * 3 + mid / 50;
    if (cost < low) { low = cost; best = el; }
  }
  return best;
}

/** Arama paneli: masaüstünde başlığın altında ekran genişliğinde, telefonda tam ekran açılır. anchor: panelin altına yerleşeceği başlık. */
export function SearchPanel({ open, onClose, anchor }: { open: boolean; onClose: () => void; anchor: RefObject<HTMLElement | null> }) {
  const { t } = useShop(), ref = useRef<HTMLDialogElement>(null), [alive, setAlive] = useState(false);
  if (open && !alive) setAlive(true);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!open) {
      if (!d.open) return;
      d.dataset.closing = "";
      const timer = setTimeout(() => d.close(), CLOSE_MS);
      return () => clearTimeout(timer);
    }
    delete d.dataset.closing;
    const place = () => d.style.setProperty("--search-top", `${Math.max(0, Math.round(anchor.current?.getBoundingClientRect().bottom ?? 0))}px`);
    place();
    // Kaydırma çubuğu kaybolunca başlık yana kaymasın
    if (!d.open) { document.documentElement.style.setProperty("--scrollbar", `${innerWidth - document.documentElement.clientWidth}px`); d.showModal(); }
    d.querySelector("input")?.focus();
    const out = (e: PointerEvent) => { if (e.target === d || !d.contains(e.target as Node)) onClose(); };
    document.addEventListener("pointerdown", out); addEventListener("resize", place);
    return () => { document.removeEventListener("pointerdown", out); removeEventListener("resize", place); };
  }, [open, anchor, onClose]);
  return (
    <dialog ref={ref} aria-label={t.search} className="search-panel bg-white p-0 text-ink" onCancel={(e) => { e.preventDefault(); onClose(); }} onClose={() => { setAlive(false); onClose(); }}>
      {alive && <SearchBody onClose={onClose} />}
    </dialog>
  );
}

const Label = ({ children, id }: { children: ReactNode; id?: string }) => <h2 id={id} className="text-xs font-normal text-soft">{children}</h2>;
const PRODUCTS = "grid grid-cols-2 gap-x-3 gap-y-7 lg:grid-cols-4 lg:gap-x-5", SPLIT = "grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]";
const TEXT_LINK = "lg:inline-block text-start underline-offset-4 hover:underline max-lg:flex max-lg:min-h-11 max-lg:w-full max-lg:items-center lg:py-1.5";

function SearchBody({ onClose }: { onClose: () => void }) {
  const { lang, t, href } = useShop(), router = useRouter(), root = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), recents = useRecent();
  const [q, setQ] = useState(() => (/\/arama$/.test(location.pathname) ? new URLSearchParams(location.search).get("q") ?? "" : "").slice(0, 80));
  const [start, setStart] = useState<SearchStart | null>(null), [s, setS] = useState<{ term: string; data: SearchResult | null }>({ term: "", data: null });
  const term = q.trim().replace(/\s+/g, " "), fresh = s.term === term, data = s.data;

  useEffect(() => { let on = true; load<SearchStart>(lang, "").then((d) => { if (on) setStart(d); }).catch(() => { if (on) setStart({ popular: [], categories: [], fresh: [] }); }); return () => { on = false; }; }, [lang]);
  // Yazma durunca aranır; geç gelen eski yanıt yenisinin üstüne yazmaz
  useEffect(() => {
    if (!term) return;
    const stop = new AbortController(), timer = setTimeout(async () => {
      try {
        const d = await load<SearchResult>(lang, term, stop.signal);
        if (stop.signal.aborted) return;
        setS({ term, data: d });
        if (term.length > 2) track("search", { search_term: term, results: d.total });
      } catch { if (!stop.signal.aborted) setS({ term, data: null }); }
    }, memory.has(`${lang}|${term}`) ? 0 : WAIT);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [term, lang]);

  const remember = (word: string) => { if (word.length < 2) return; writeRecent([word, ...readRecent().filter((x) => fold(x) !== fold(word))].slice(0, 6)); count("search_term", undefined, { term: word }); };
  const go = (e: MouseEvent, word = "") => { if (word) remember(word); if (!e.metaKey && !e.ctrlKey && !e.shiftKey) onClose(); };
  const ask = (word: string) => { setQ(word); remember(word); field.current?.focus(); };
  const settled = fresh && data?.total ? data.complete || term : term;
  // Yazılanın devamı soluk görünür, ileri ok tuşu kabul eder
  const ghost = data && term && q === q.trimStart() && q.length < 32 && data.complete.length > q.length && fold(data.complete.slice(0, q.length)) === fold(q) && !q.endsWith(" ") ? data.complete.slice(q.length) : "";

  const onKey = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
    const input = field.current!, at = document.activeElement as HTMLElement, list = [...root.current!.querySelectorAll<HTMLElement>("[data-nav]")].filter((x) => x.getClientRects().length);
    if (at === input) {
      if (e.key === "ArrowDown" && list[0]) { e.preventDefault(); list[0].focus(); }
      if (ghost && (e.key === "End" || e.key === (lang === "ar" ? "ArrowLeft" : "ArrowRight")) && input.selectionStart === q.length) { e.preventDefault(); setQ(data!.complete); }
      return;
    }
    if (e.key.startsWith("Arrow")) { if (!at.closest("[data-body]")) return; e.preventDefault(); const next = nearest(at, e.key, list); if (next) next.focus(); else if (e.key === "ArrowUp") input.focus(); return; }
    if ((e.key.length === 1 && e.key !== " ") || e.key === "Backspace") input.focus();
  };

  const card = (p: SearchItem, i: number) => (
    <li key={p.id} className={i > 3 ? "lg:hidden" : ""}>
      <Link data-nav href={`${href(`/urun/${p.slug}`)}${p.color ? `?renk=${p.color}` : ""}`} onClick={(e) => go(e, term && settled)} className="group block">
        <span className="relative block aspect-2/3 overflow-hidden bg-fill">{p.image && <Image src={p.image} alt="" fill sizes="(min-width: 64rem) 17vw, 46vw" loading={i < 4 ? "eager" : "lazy"} className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />}</span>
        <span className="mt-3 line-clamp-2 text-sm leading-snug font-semibold">{p.name}</span>
        <span className="mt-1 block truncate text-xs text-soft"><bdi>{p.code}</bdi></span>
      </Link>
    </li>
  );
  const links = (title: string, list: SearchLink[]) => list.length > 0 && <section><Label>{title}</Label><ul className="mt-2">{list.map((c) => <li key={c.href}><Link data-nav href={href(c.href)} onClick={(e) => go(e, term && settled)} className={TEXT_LINK}>{c.name}</Link></li>)}</ul></section>;
  const words = (title: string, list: string[], className = "") => list.length > 0 && <section className={className}><Label>{title}</Label><ul className="mt-2">{list.map((w) => <li key={w}><button type="button" data-nav onClick={() => ask(w)} className={TEXT_LINK}>{w}</button></li>)}</ul></section>;
  const tiles = (title: string, list: SearchLink[]) => list.length > 0 && (
    <section><Label>{title}</Label>
      <ul className="no-bar -mx-(--gutter) mt-4 flex gap-3 overflow-x-auto px-gutter py-0.5 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-5 lg:overflow-visible lg:px-0">{list.map((c) => (
        <li key={c.href} className="w-28 shrink-0 lg:w-auto"><Link data-nav href={href(c.href)} onClick={(e) => go(e)} className="group block"><span className="relative block aspect-square overflow-hidden bg-fill">{c.image && <Image src={c.image} alt="" fill sizes="(min-width: 64rem) 12vw, 7rem" className="object-cover object-[50%_18%] transition-transform duration-700 ease-out group-hover:scale-[1.03]" />}</span><span className="mt-2.5 block text-sm font-semibold">{c.name}</span></Link></li>
      ))}</ul>
    </section>
  );
  const skeleton = (n: number) => <ul aria-hidden className={PRODUCTS}>{Array.from({ length: n }, (_, i) => <li key={i} className="animate-pulse" style={{ animationDelay: `${i * 90}ms` }}><span className="block aspect-2/3 bg-fill" /><span className="mt-3 block h-3 w-4/5 bg-fill" /><span className="mt-2 block h-2.5 w-2/5 bg-fill" /></li>)}</ul>;
  const lines = <div aria-hidden className="hidden animate-pulse space-y-4 lg:block">{[60, 45, 70, 50, 38].map((w) => <span key={w} className="block h-3 bg-fill" style={{ width: `${w}%` }} />)}</div>;

  let body: ReactNode;
  if (!term) body = (
    <div className={SPLIT}>
      <div className="grid content-start gap-9 max-lg:gap-7">
        {recents.length > 0 && <section><div className="flex items-baseline justify-between gap-4"><Label>{t.searchRecent}</Label><button type="button" onClick={() => { writeRecent([]); field.current?.focus(); }} className="text-xs underline underline-offset-4 max-lg:min-h-11">{t.searchClear}</button></div>
          <ul className="mt-2">{recents.map((w) => <li key={w} className="flex items-center justify-between gap-2"><button type="button" data-nav onClick={() => ask(w)} className={`${TEXT_LINK} min-w-0 truncate`}>{w}</button><button type="button" aria-label={fill(t.searchRemove, { q: w })} onClick={() => { writeRecent(recents.filter((x) => x !== w)); field.current?.focus(); }} className="-me-3.5 grid size-11 shrink-0 place-items-center text-soft hover:text-ink lg:-me-2.5 lg:size-9"><Icon name="close" className="size-3.5" /></button></li>)}</ul></section>}
        {start ? words(t.searchPopular, start.popular) : lines}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-9">
        {start ? <>{tiles(t.searchTopCats, start.categories)}{start.fresh.length > 0 && <section><Label>{t.searchNew}</Label><ul className={`${PRODUCTS} mt-4`}>{start.fresh.map(card)}</ul></section>}</> : skeleton(4)}
      </div>
    </div>
  );
  else if (fresh && !data) body = <p role="alert" className="py-10">{t.searchFail}</p>;
  else if (fresh && data && !data.total) body = <div className="grid grid-cols-[minmax(0,1fr)] gap-9"><p className="max-w-xl text-lg">{fill(t.searchNone, { q: term })}</p>{start && tiles(t.searchAlt, start.categories)}</div>;
  else if (data?.total) body = (
    <div className={`${SPLIT} transition-opacity duration-200 ${fresh ? "" : "opacity-45"}`} aria-busy={!fresh}>
      {data.words.length > 0 && <ul className="no-bar -mx-(--gutter) flex gap-2 overflow-x-auto px-gutter py-0.5 lg:hidden">{data.words.map((w) => <li key={w} className="shrink-0"><button type="button" data-nav onClick={() => ask(w)} className="min-h-11 border border-line px-3.5 text-sm">{w}</button></li>)}</ul>}
      <div className="grid content-start gap-9 max-lg:order-last max-lg:gap-7">{links(t.searchCats, data.categories)}{words(t.searchWords, data.words, "max-lg:hidden")}{links(t.collections, data.collections)}</div>
      <div>{data.fixed && <p className="mb-5 text-sm">{fill(t.searchFixed, { q: data.fixed })}</p>}<ul className={PRODUCTS}>{data.items.map(card)}</ul></div>
    </div>
  );
  else body = <div className={SPLIT}>{lines}{skeleton(4)}</div>;

  const all = `${href("/arama")}?q=${encodeURIComponent(term)}`;
  return (
    <div ref={root} onKeyDown={onKey} className="flex h-full max-h-[inherit] flex-col">
      <form role="search" className="shrink-0 px-gutter" onSubmit={(e) => { e.preventDefault(); if (!term) return; remember(settled); router.push(all); onClose(); }}>
        <div className="mx-auto flex h-16 max-w-[100rem] items-center gap-3 border-b border-ink lg:h-24 lg:gap-5">
          <Icon name="search" className="size-5 lg:size-6" />
          <span className="relative h-full min-w-0 flex-1 text-xl tracking-[-0.015em] lg:text-[1.75rem]">
            {ghost && <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre"><span className="invisible">{q}</span><span className="text-soft/55">{ghost}</span></span>}
            <input ref={field} type="text" inputMode="search" enterKeyHint="search" name="q" value={q} onChange={(e) => setQ(e.target.value.slice(0, 80))} placeholder={t.searchPh} aria-label={t.searchPh} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} className="relative size-full bg-transparent tracking-[inherit] outline-none placeholder:text-soft/70" />
          </span>
          {q && <button type="button" onClick={() => { setQ(""); field.current?.focus(); }} className="min-h-11 px-2 text-sm underline underline-offset-4">{t.clear}</button>}
          <button type="button" onClick={onClose} aria-label={t.close} className="-me-3 grid size-11 shrink-0 place-items-center"><Icon name="close" className="size-6" /></button>
        </div>
      </form>
      <p role="status" className="sr-only">{term && fresh && data ? (data.total ? fill(t.searchFound, { n: data.total }) : fill(t.searchNone, { q: term })) : ""}</p>
      <div data-body className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter"><div className="search-in mx-auto max-w-[100rem] pt-6 pb-10 lg:pt-9">{body}</div></div>
      {term && data && data.total > 0 && <div className="shrink-0 border-t border-line px-gutter pb-[env(safe-area-inset-bottom)]"><Link data-nav href={all} prefetch={false} onClick={(e) => go(e, settled)} className="mx-auto flex min-h-14 max-w-[100rem] items-center justify-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">{t.searchAll}<Icon name="right" className="flip size-4" /></Link></div>}
    </div>
  );
}
