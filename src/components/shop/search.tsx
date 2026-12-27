"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/icons";
import { fill, pick, type L10n } from "@/lib/i18n/config";
import { track } from "@/lib/track";
import { useShop } from "./context";

type Hit = { id: number; slug: string; code: string; name: L10n; category: L10n; image: string };
type State = { q: string; hits: Hit[]; status: "bos" | "bekliyor" | "tamam" | "hata" };

export function SearchBox({ popular, full, onClose }: { popular: { name: string; href: string }[]; full?: boolean; onClose?: () => void }) {
  const { lang, t, href } = useShop(), router = useRouter(), id = useId(), box = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState(""), [open, setOpen] = useState(!!full), [at, setAt] = useState(-1), [s, setS] = useState<State>({ q: "", hits: [], status: "bos" });
  const term = q.trim();

  // Yazma durunca aranır; geç gelen eski yanıt yenisinin üstüne yazmaz
  useEffect(() => {
    if (!open) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await fetch(`/api/arama?q=${encodeURIComponent(term)}`, { signal: stop.signal });
        if (!r.ok) throw new Error();
        const hits = (await r.json()) as Hit[];
        setS({ q: term, hits, status: "tamam" });
        if (term.length > 2) track("search", { search_term: term, results: hits.length });
      } catch { if (!stop.signal.aborted) setS({ q: term, hits: [], status: "hata" }); }
    }, term ? 260 : 0);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [term, open]);
  useEffect(() => {
    if (full) return;
    const out = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", out); document.addEventListener("focusin", out);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("focusin", out); };
  }, [full]);
  const close = () => { setOpen(!!full); setAt(-1); onClose?.(); };
  const submit = () => { if (at >= 0 && s.hits[at]) router.push(href(`/urun/${s.hits[at].slug}`)); else if (term) router.push(`${href("/arama")}?q=${encodeURIComponent(term)}`); else return; close(); };
  const fresh = s.q === term;

  return (
    <div ref={box} className={full ? "flex h-full flex-col" : "relative"}>
      <form role="search" onSubmit={(e) => { e.preventDefault(); submit(); }} className={`flex items-center ${full ? "h-15 border-b border-line px-2" : "h-11 border border-line bg-white focus-within:border-ink"}`}>
        <button type="submit" aria-label={t.search} className="grid size-11 shrink-0 place-items-center"><Icon name="search" /></button>
        <input type="search" value={q} autoFocus={full} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value.slice(0, 80)); setAt(-1); setOpen(true); }} placeholder={t.searchPh} aria-label={t.searchPh} autoComplete="off" role="combobox" aria-expanded={open} aria-controls={id} aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
          onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setAt((n) => { const len = s.hits.length; return len ? (n + (e.key === "ArrowDown" ? 1 : -1) + (n < 0 && e.key === "ArrowUp" ? 1 : 0) + len) % len : -1; }); } else if (e.key === "Escape" && !full) { setOpen(false); (e.target as HTMLElement).blur(); } }}
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-soft lg:text-sm [&::-webkit-search-cancel-button]:hidden" />
        {q && <button type="button" onClick={() => setQ("")} aria-label={t.clear} className="px-3 text-xs font-semibold underline underline-offset-4">{t.clear}</button>}
        {full && <button type="button" onClick={onClose} aria-label={t.close} className="grid size-11 shrink-0 place-items-center"><Icon name="close" /></button>}
      </form>
      {open && (
        <div id={id} className={full ? "flex-1 overflow-y-auto p-4" : "absolute inset-x-0 top-full z-50 mt-1.5 max-h-[70dvh] overflow-y-auto border border-line bg-white p-4"}>
          {!term && popular.length > 0 && <><p className="mb-2 text-xs text-soft">{t.searchHint}</p><ul className="mb-5 flex flex-wrap gap-2">{popular.map((c) => <li key={c.href}><Link href={href(c.href)} onClick={close} className="block border border-line px-3 py-1.5 text-sm hover:border-ink">{c.name}</Link></li>)}</ul></>}
          {!term && s.hits.length > 0 && fresh && <p className="mb-1 text-xs text-soft">{t.searchNew}</p>}
          <div role="status" className="text-sm text-soft">
            {term && fresh && s.status === "tamam" && !s.hits.length && fill(t.searchNone, { q: term })}{s.status === "hata" && fresh && t.searchFail}
          </div>
          <ul role="listbox" aria-label={t.searchAll} className={fresh ? "" : "opacity-50"}>
            {s.hits.map((h, i) => (
              <li key={h.id} role="option" id={`${id}-${i}`} aria-selected={at === i}>
                <Link href={href(`/urun/${h.slug}`)} onClick={close} className={`flex items-center gap-4 py-2 ${at === i ? "bg-fill" : "hover:bg-fill"}`}>
                  <span className="relative aspect-2/3 w-11 shrink-0 bg-fill">{h.image && <Image src={h.image} alt="" fill sizes="44px" className="object-cover" />}</span>
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{pick(h.name, lang)}</span><span className="text-xs text-soft"><bdi>{h.code}</bdi> · {pick(h.category, lang)}</span></span>
                </Link>
              </li>
            ))}
          </ul>
          {term && s.hits.length > 0 && <button type="button" onClick={submit} className="mt-3 text-sm font-semibold underline underline-offset-4">{t.searchAll}</button>}
        </div>
      )}
    </div>
  );
}
