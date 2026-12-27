"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import { fill } from "@/lib/i18n/config";
import { useShop } from "./context";

/** Birden çok slayt varsa kaydırır. İlk slayt sunucuda çizilir, tek slaytta hiçbir düğme görünmez. */
export function Slides({ children }: { children: ReactNode[] }) {
  const { t } = useShop(), ref = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), [play, setPlay] = useState(true), n = children.length;
  const go = (i: number) => { const el = ref.current; if (el) el.scrollTo({ left: ((i + n) % n) * el.clientWidth * (document.dir === "rtl" ? -1 : 1), behavior: "smooth" }); };
  useEffect(() => {
    if (n < 2 || !play || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => go(at + 1), 7000);
    return () => clearTimeout(timer);
  });
  return (
    <div className="relative" onPointerEnter={() => setPlay(false)} onFocus={() => setPlay(false)}>
      <div ref={ref} onScroll={(e) => { const el = e.currentTarget; setAt(Math.round(Math.abs(el.scrollLeft) / el.clientWidth)); }} className={n > 1 ? "no-bar flex snap-x snap-mandatory overflow-x-auto" : ""}>
        {children.map((c, i) => <div key={i} inert={i !== at} className="w-full shrink-0 snap-start">{c}</div>)}
      </div>
      {n > 1 && <div className="flex justify-center gap-1 pt-4 md:absolute md:end-(--gutter) md:bottom-6 md:pt-0">{children.map((_, i) => <button key={i} type="button" aria-label={fill(t.image, { n: i + 1 })} aria-current={i === at} onClick={() => go(i)} className="grid size-8 place-items-center"><span className={`h-0.5 w-6 bg-ink ${i === at ? "" : "opacity-30"}`} /></button>)}<button type="button" onClick={() => go(at + 1)} aria-label={t.next} className="grid size-8 place-items-center"><Icon name="right" className="size-4 flip" /></button></div>}
    </div>
  );
}
