"use client";
import { useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import type { Card } from "@/lib/types";
import { ProductCard } from "./card";
import { useShop } from "./context";

/** Yana kaydırılan ürün sırası. Oklar yazı yönüne göre çalışır. */
export function Rail({ cards, head }: { cards: Card[]; head: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null), { t } = useShop();
  const go = (dir: 1 | -1) => { const el = ref.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8 * (document.dir === "rtl" ? -1 : 1), behavior: "smooth" }); };
  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4 px-gutter md:mb-8">{head}
        <div className="hidden gap-1 md:flex">{([-1, 1] as const).map((d) => <button key={d} type="button" onClick={() => go(d)} aria-label={d < 0 ? t.prev : t.next} className="grid size-11 place-items-center border border-line hover:border-ink"><Icon name={d < 0 ? "left" : "right"} className="size-4 flip" /></button>)}</div>
      </div>
      <ul ref={ref} className="no-bar flex snap-x gap-3 overflow-x-auto scroll-px-(--gutter) px-gutter md:gap-5">
        {cards.map((p) => <li key={p.id} className="flex w-[62vw] shrink-0 snap-start *:w-full sm:w-[38vw] lg:w-[21.5vw]"><ProductCard p={p} sizes="(min-width: 64rem) 23vw, (min-width: 40rem) 38vw, 62vw" /></li>)}
      </ul>
    </>
  );
}
