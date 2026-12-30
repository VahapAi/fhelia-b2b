"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icons";
import { useShop } from "./context";

export type CategoryTile = { href: string; name: string; group?: string; image: string; current?: boolean };
/** Bundan az kategori kendi kendine kaymaz, aynı kart yan yana görünmesin */
const MIN = 6, SPEED = 42, REST = 2500;

/** Fotoğraflı kategori şeridi: yavaşça kayar, başa dönüşü belli olmaz. Üstüne gelince, dokununca ya da düğmeyle durur. */
export function CategoryStrip({ tiles }: { tiles: CategoryTile[] }) {
  const { t } = useShop(), ref = useRef<HTMLUListElement>(null), hold = useRef(0), over = useRef(false);
  const [copies, setCopies] = useState(1), [stop, setStop] = useState(false), n = tiles.length, loop = copies > 1;

  useEffect(() => {
    const el = ref.current;
    if (!el || n < MIN || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fit = () => setCopies(Math.max(2, Math.ceil(el.clientWidth / (n * (el.firstElementChild as HTMLElement).offsetWidth)) + 1));
    const seen = new ResizeObserver(fit);
    seen.observe(el);
    return () => seen.disconnect();
  }, [n]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !loop || stop) return;
    const sign = document.dir === "rtl" ? -1 : 1;
    let frame = 0, last = 0, at = Math.abs(el.scrollLeft), visible = true;
    const step = (now: number) => {
      const gap = Math.min(now - last, 64), kids = el.children, set = Math.abs((kids[n] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft);
      last = now;
      if (visible && !over.current && now > hold.current) {
        // Elle kaydırıldıysa kaldığı yerden sürer
        if (Math.abs(Math.abs(el.scrollLeft) - at) > 2) at = Math.abs(el.scrollLeft);
        at = (at + (SPEED * gap) / 1000) % set;
        el.scrollLeft = sign * at;
      }
      frame = requestAnimationFrame(step);
    };
    const view = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    view.observe(el);
    frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame); view.disconnect(); };
  }, [loop, stop, n]);

  const rest = () => { hold.current = performance.now() + REST; };
  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const sign = document.dir === "rtl" ? -1 : 1, by = el.clientWidth * 0.6, at = Math.abs(el.scrollLeft);
    if (loop) {
      const set = Math.abs((el.children[n] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft);
      if (dir < 0 && at < by) el.scrollLeft = sign * (at + set);
      if (dir > 0 && at >= set) el.scrollLeft = sign * (at - set);
    }
    rest();
    el.scrollBy({ left: sign * dir * by, behavior: "smooth" });
  };
  const button = "grid size-11 place-items-center border border-line transition-colors hover:border-ink";

  return (
    <nav aria-label={t.categories} className="pb-9 md:pb-11">
      <div className="mb-3 flex min-h-11 items-center justify-between gap-4 px-gutter">
        <p className="text-sm font-semibold" aria-hidden>{t.categories}</p>
        {loop && <div className="flex gap-1">
          <button type="button" onClick={() => setStop(!stop)} aria-label={stop ? t.motionPlay : t.motionPause} className={button}><Icon name={stop ? "play" : "pause"} className="size-4" /></button>
          <button type="button" onClick={() => go(-1)} aria-label={t.prev} className={`${button} max-md:hidden`}><Icon name="left" className="size-4 flip" /></button>
          <button type="button" onClick={() => go(1)} aria-label={t.next} className={`${button} max-md:hidden`}><Icon name="right" className="size-4 flip" /></button>
        </div>}
      </div>
      <ul ref={ref} className="no-bar flex overflow-x-auto ps-(--gutter)"
        onPointerEnter={(e) => { over.current = e.pointerType === "mouse"; }} onPointerLeave={() => { over.current = false; }}
        onTouchStart={() => { hold.current = Infinity; }} onTouchEnd={rest} onTouchCancel={rest}
        onFocus={(e) => { if (e.target.matches(":focus-visible")) hold.current = Infinity; }} onBlur={rest}>
        {Array.from({ length: copies }, (_, c) => tiles.map((x, i) => (
          <li key={`${c}-${x.href}`} aria-hidden={c > 0 || undefined} className={`shrink-0 pe-3 md:pe-4 ${c ? "" : "tile-in"}`} style={c ? undefined : { animationDelay: `${Math.min(i, 10) * 45}ms` }}>
            <Link href={x.href} tabIndex={c ? -1 : undefined} aria-current={x.current ? "page" : undefined} draggable={false} className="group block w-26 md:w-36">
              <span className="relative block aspect-4/5 overflow-hidden bg-fill">
                {x.image && <Image src={x.image} alt="" fill sizes="(min-width: 48rem) 9rem, 6.5rem" draggable={false} className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />}
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-ink transition-transform duration-500 ease-out group-hover:scale-x-100 group-aria-[current]:scale-x-100 rtl:origin-right" />
              </span>
              <span className="mt-2 block text-sm leading-snug group-aria-[current]:font-semibold">{x.group && <span className="block text-micro text-soft">{x.group}</span>}{x.name}</span>
            </Link>
          </li>
        )))}
      </ul>
    </nav>
  );
}
