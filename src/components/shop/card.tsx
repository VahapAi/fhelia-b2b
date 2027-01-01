"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { look } from "@/components/ui/button";
import { Icon, WaIcon } from "@/components/ui/icons";
import { fill, pick } from "@/lib/i18n/config";
import { packLabel, unitPieces } from "@/lib/pack";
import { track } from "@/lib/track";
import type { Card } from "@/lib/types";
import { productMessage, waUrl } from "@/lib/whatsapp";
import { StockText } from "./bits";
import { useShop } from "./context";
import { addItems, makeItem } from "./list-store";
import { QuickOrder, Swatches } from "./order";

export const GRID = "grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 md:gap-x-5 md:gap-y-12 xl:grid-cols-4";
const SIZES = "(min-width: 80rem) 23vw, (min-width: 48rem) 31vw, 48vw";

/** own: kartın gösterdiği renk. Verilmezse kart ürünün bütün renklerini temsil eder. */
export function ProductCard({ p, own = "", eager, sizes = SIZES }: { p: Card; own?: string; eager?: boolean; sizes?: string }) {
  const { lang, t, wa, href } = useShop();
  const [color, setColor] = useState(own), [open, setOpen] = useState(false), [added, setAdded] = useState(false), [near, setNear] = useState(false);
  const chosen = p.colors.find((c) => c.slug === color), name = pick(p.name, lang), url = `${href(`/urun/${p.slug}`)}${color ? `?renk=${color}` : ""}`;
  // En çok 7 renk sığar; kartın kendi rengi her zaman aralarındadır
  const dots = p.colors.findIndex((c) => c.slug === own) > 6 ? [...p.colors.slice(0, 6), p.colors.find((c) => c.slug === own)!] : p.colors.slice(0, 7), label = own && chosen ? `${name}, ${pick(chosen.name, lang)}` : name;
  const stock = chosen?.stock ?? p.stock, images = chosen?.image ? [chosen.image, ...chosen.more] : p.images.slice(0, 3);
  const single = p.saleUnit === "seri" && (p.colors.length === 1 ? p.colors[0].slug : color);
  const addNow = () => {
    const pickd = p.colors.find((c) => c.slug === single);
    if (!single || pickd?.stock === "tukendi") return setOpen(true);
    addItems([makeItem(p, single, "", p.minOrder)]);
    setAdded(true); setTimeout(() => setAdded(false), 1800);
  };
  return (
    <article className="flex min-w-0 flex-col">
      <div className="group/img relative overflow-hidden bg-fill">
        {/* Renklere yaklaşınca görselleri önden iner, tıklayınca beklemeden değişir */}
        {near && dots.map((c) => c.image && <Image key={c.slug} src={c.image} alt="" fill sizes={sizes} loading="eager" className="object-cover opacity-0" />)}
        <Link href={url} aria-label={label} tabIndex={-1} className="relative block">
          {/* Dokunmatik ekranda yana kaydırılır, fare varsa üzerine gelince ikinci görsel açılır */}
          <div key={images[0]} className="no-bar flex aspect-2/3 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [@media(hover:hover)]:overflow-hidden">
            {images.length ? images.map((src, i) => (
              <div key={src} className={`relative h-full w-full shrink-0 snap-start ${i === 1 ? "[@media(hover:hover)]:absolute [@media(hover:hover)]:inset-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:duration-500 [@media(hover:hover)]:group-hover/img:opacity-100" : ""}`}>
                <Image src={src} alt={i === 0 ? label : ""} fill sizes={sizes} loading={eager && i === 0 ? "eager" : "lazy"} className={`object-cover ${stock === "tukendi" ? "opacity-60" : ""}`} />
              </div>
            )) : <span className="grid w-full place-items-center text-soft"><Icon name="image" className="size-8" /></span>}
          </div>
        </Link>
        {p.isNew && <span className="pointer-events-none absolute start-0 top-0 bg-ink px-2.5 py-1 text-micro font-semibold text-paper">{t.isNew}</span>}
        <button type="button" onClick={addNow} aria-label={`${t.addList}: ${label}`} title={t.addList} className="absolute end-2 top-2 grid size-10 place-items-center bg-white/95 transition-colors hover:bg-ink hover:text-paper"><Icon name={added ? "check" : "listAdd"} /></button>
        <span role="status" className="sr-only">{added ? t.added : ""}</span>
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <h3 className="text-sm leading-snug font-semibold md:text-[0.9375rem]"><Link href={url} className="line-clamp-2 underline-offset-4 hover:underline">{name}</Link></h3>
        {own && chosen && <p aria-live="polite" className="mt-1 text-sm text-ink/80">{pick(chosen.name, lang)}</p>}
        <p className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs text-soft"><bdi className="min-w-0 break-all">{p.code}</bdi>{stock !== "sor" && <StockText stock={stock} t={t} />}</p>
        <p className="mt-1 text-xs text-soft"><bdi>{packLabel(p.pack)}</bdi>{p.saleUnit === "seri" ? ` (${fill(t.packOf, { n: unitPieces("seri", p.pack) })})` : ""}</p>
        <div className="mt-2 mb-3 flex items-center gap-2" onPointerEnter={() => setNear(true)} onFocus={() => setNear(true)}><Swatches size="s" colors={dots} value={color} onChange={(s) => setColor(s === color ? own : s)} />{p.colors.length > 7 && <Link href={url} aria-label={`${t.colors}: +${p.colors.length - 7}`} className="text-xs text-soft"><bdi>+{p.colors.length - 7}</bdi></Link>}</div>
        <div className="mt-auto grid gap-1.5">
          <button type="button" className={look({ kind: "ink", size: "s", className: "min-h-10 w-full" })} onClick={() => setOpen(true)}>{t.order}</button>
          <a href={waUrl(wa.number, productMessage({ lang, t, wa }, "price", p, { color: chosen?.name }))} target="_blank" rel="noopener" aria-label={`${t.askPrice}: ${label}`} className={look({ kind: "wa", size: "s", className: "min-h-10 w-full" })}
            onClick={() => track("whatsapp_price_request", { item_id: p.code, item_name: p.name.tr, placement: "card" }, p.id)}><WaIcon className="size-4" /><span className="xl:hidden">{t.askPriceShort}</span><span className="hidden xl:inline">{t.askPrice}</span></a>
        </div>
      </div>
      <QuickOrder p={p} color={color} open={open} onClose={() => setOpen(false)} />
    </article>
  );
}

export const Grid = ({ items, eager = 0 }: { items: { p: Card; color?: string }[]; eager?: number }) => <ul className={GRID}>{items.map(({ p, color }, i) => <li key={`${p.id}-${color ?? ""}`} className="flex min-w-0 *:w-full"><ProductCard p={p} own={color} eager={i < eager} /></li>)}</ul>;
