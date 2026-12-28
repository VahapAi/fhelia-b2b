"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ButtonA } from "@/components/ui/button";
import { Icon, WaIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { fill, pick } from "@/lib/i18n/config";
import { packLabel, unitPieces } from "@/lib/pack";
import { track } from "@/lib/track";
import type { Product } from "@/lib/types";
import { productMessage, waUrl } from "@/lib/whatsapp";
import { StockText } from "./bits";
import { useShop } from "./context";
import { setListOpen } from "./list-store";
import { ChoiceActions, ChoiceFields, useChoice } from "./order";

export function ProductView({ p, category }: { p: Product; category: string }) {
  const { lang, t, wa } = useShop(), c = useChoice(p), name = pick(p.name, lang), form = useRef<HTMLDivElement>(null);
  useEffect(() => { track("view_item", { item_id: p.code, item_name: p.name.tr }, p.id); }, [p]);
  // Karttan seçilerek gelinen renk. Sayfa herkes için aynı kayıttan açıldığından adres tarayıcıda okunur.
  useEffect(() => { const slug = new URLSearchParams(location.search).get("renk"); if (slug && p.colors.some((x) => x.slug === slug)) c.chooseColor(slug); }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const own = c.color ? p.gallery.filter((g) => g.color === c.color || !g.color) : p.gallery, images = (own.length ? own : p.gallery).map((g) => g.url);
  const text = (v: Product["fabric"]) => pick(v, lang);
  const facts: [string, React.ReactNode][] = [
    [t.code, <bdi key="c">{p.code}</bdi>], [t.category, category], [t.season, t[`season_${p.season}`]], ...(text(p.fabric) ? [[t.fabric, text(p.fabric)] as [string, string]] : []),
    [p.saleUnit === "seri" ? t.pack : t.sizes, <bdi key="s">{packLabel(p.pack)}</bdi>], ...(p.saleUnit === "seri" ? [[t.packTotal, unitPieces("seri", p.pack)] as [string, number]] : []), [t.minOrder, `${p.minOrder} ${t[`unit_${p.saleUnit}`]}`],
  ];
  const soldOut = c.chosen?.soldOutSizes.length ? fill(t.soldOutSizes, { sizes: c.chosen.soldOutSizes.join(", ") }) : "";
  return (
    <article className="lg:grid lg:grid-cols-[minmax(0,calc(56.7svh+5.5rem))_minmax(22rem,42rem)] lg:justify-between lg:gap-14 lg:px-gutter xl:gap-20">
      <Gallery key={c.color} images={images} name={name} fresh={p.isNew} />
      <div className="px-gutter pt-6 lg:px-0 lg:pt-0">
        <div className="lg:sticky lg:top-[calc(var(--header)+1.5rem)]">
          <h1 className="text-title">{name}</h1>
          <p className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-soft"><span>{t.code}: <bdi className="font-semibold text-ink">{p.code}</bdi></span><StockText stock={c.chosen?.stock ?? p.stock} t={t} /></p>
          {text(p.description) && <p className="mt-5 max-w-prose whitespace-pre-line text-ink/80">{text(p.description)}</p>}
          <div ref={form} className="mt-7 scroll-mt-32 border-t border-line pt-6"><ChoiceFields c={c} />{soldOut && <p className="mt-3 text-xs text-soft">{soldOut}</p>}</div>
          <div className="mt-7 max-lg:hidden"><ChoiceActions c={c} onAdded={() => setListOpen(true)} /></div>
          <ButtonA kind="quiet" size="l" className="mt-7 w-full lg:mt-2.5" href={waUrl(wa.number, productMessage({ lang, t, wa }, "price", p, { color: c.chosen?.name }))} target="_blank" rel="noopener" onClick={() => track("whatsapp_price_request", { item_id: p.code, item_name: p.name.tr, placement: "product" }, p.id)}><WaIcon />{t.priceInfo}</ButtonA>
          <p className="mt-3 text-xs text-soft">{t.priceNote} {p.saleUnit === "seri" ? t.soldByPack : t.soldByPiece}</p>
          <dl className="mt-8 divide-y divide-line border-y border-line text-sm">{facts.map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-3 sm:grid-cols-[11rem_1fr]"><dt className="text-soft">{k}</dt><dd>{v}</dd></div>)}</dl>
          {text(p.care) && <details className="group border-b border-line"><summary className="flex min-h-13 items-center justify-between text-sm font-semibold">{t.care}<Icon name="plus" className="size-4 transition-transform group-open:rotate-45" /></summary><p className="pb-5 text-sm whitespace-pre-line text-ink/80">{text(p.care)}</p></details>}
        </div>
      </div>
      {/* Telefonda işlem düğmeleri hep elin altında; renk seçilmediyse seçim alanına götürür */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden" onClickCapture={() => { if (!c.ready) form.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }}><ChoiceActions c={c} compact onAdded={() => setListOpen(true)} /></div>
    </article>
  );
}

function Gallery({ images, name, fresh }: { images: string[]; name: string; fresh: boolean }) {
  const { t } = useShop(), ref = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), [zoom, setZoom] = useState(false);
  const go = (i: number) => { const el = ref.current; if (el) el.scrollTo({ left: i * el.clientWidth * (document.dir === "rtl" ? -1 : 1), behavior: "smooth" }); };
  if (!images.length) return <div className="grid aspect-2/3 place-items-center bg-fill text-soft"><Icon name="image" className="size-10" /></div>;
  return (
    <div className="lg:grid lg:grid-cols-[4.5rem_minmax(0,1fr)] lg:gap-4 lg:self-start">
      <ul className="no-bar hidden max-h-[85svh] flex-col gap-2 overflow-y-auto lg:flex">{images.map((src, i) => <li key={src}><button type="button" onClick={() => go(i)} aria-label={fill(t.image, { n: i + 1 })} aria-current={i === at} className="relative block aspect-2/3 w-full bg-fill opacity-60 outline-offset-[-2px] hover:opacity-100 aria-[current=true]:border-b-2 aria-[current=true]:border-ink aria-[current=true]:opacity-100"><Image src={src} alt="" fill sizes="72px" className="object-cover" /></button></li>)}</ul>
      <div className="relative">
        <div ref={ref} onScroll={(e) => { const el = e.currentTarget; setAt(Math.round(Math.abs(el.scrollLeft) / el.clientWidth)); }} className="no-bar flex snap-x snap-mandatory overflow-x-auto bg-fill">
          {images.map((src, i) => <button key={src} type="button" onClick={() => setZoom(true)} aria-label={`${t.zoom}: ${fill(t.image, { n: i + 1 })}`} className="relative aspect-4/5 w-full shrink-0 cursor-zoom-in snap-start lg:aspect-2/3 lg:max-h-[85svh]"><Image src={src} alt={i === 0 ? name : `${name}, ${fill(t.image, { n: i + 1 })}`} fill preload={i === 0} sizes="(min-width: 64rem) 50vw, 100vw" quality={85} className="object-cover object-top" /></button>)}
        </div>
        {fresh && <span className="pointer-events-none absolute start-0 top-0 bg-ink px-3 py-1.5 text-xs font-semibold text-paper">{t.isNew}</span>}
        <span className="pointer-events-none absolute end-3 bottom-3 flex items-center gap-2 bg-white/95 px-2.5 py-1.5 text-xs font-semibold tabular-nums"><Icon name="zoom" className="size-4" /><bdi>{at + 1} / {images.length}</bdi></span>
      </div>
      <Sheet open={zoom} onClose={() => setZoom(false)} label={name} side="full" className="!bg-white"><Lightbox images={images} name={name} start={at} onClose={() => setZoom(false)} /></Sheet>
    </div>
  );
}
function Lightbox({ images, name, start, onClose }: { images: string[]; name: string; start: number; onClose: () => void }) {
  const { t } = useShop(), [i, setI] = useState(start), [big, setBig] = useState(false), box = useRef<HTMLDivElement>(null);
  const step = (d: number) => { setBig(false); setI((x) => (x + d + images.length) % images.length); };
  useEffect(() => {
    const on = (e: KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { setBig(false); setI((x) => (x + (document.dir === "rtl" ? -d : d) + images.length) % images.length); } };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, [images.length]);
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = box.current, r = e.currentTarget.getBoundingClientRect(), x = e.detail ? (e.clientX - r.left) / r.width : 0.5, y = e.detail ? (e.clientY - r.top) / r.height : 0.5;
    setBig(!big);
    // Dokunulan nokta büyütülünce ortada kalır
    if (!big && el) requestAnimationFrame(() => { const w = el.scrollWidth, h = el.scrollHeight, left = x * w - el.clientWidth / 2; el.scrollTo(document.dir === "rtl" ? left - (w - el.clientWidth) : left, y * h - el.clientHeight / 2); });
  };
  const nav = "absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center bg-white/90 hover:bg-ink hover:text-paper";
  return (
    <div className="relative h-full">
      <div ref={box} className="h-full overflow-auto overscroll-contain">
        <button type="button" onClick={toggle} aria-label={t.zoom} aria-pressed={big} className={`relative mx-auto block ${big ? "h-[220%] w-[220%] cursor-zoom-out" : "h-full w-full cursor-zoom-in"}`}><Image key={images[i]} src={images[i]} alt={`${name}, ${fill(t.image, { n: i + 1 })}`} fill sizes={big ? "220vw" : "100vw"} quality={85} className="object-contain" /></button>
      </div>
      <button type="button" onClick={onClose} aria-label={t.close} className="absolute end-3 top-3 grid size-12 place-items-center bg-white/90 hover:bg-ink hover:text-paper"><Icon name="close" /></button>
      {images.length > 1 && <><button type="button" onClick={() => step(-1)} aria-label={t.prev} className={`${nav} start-3`}><Icon name="left" className="flip" /></button><button type="button" onClick={() => step(1)} aria-label={t.next} className={`${nav} end-3`}><Icon name="right" className="flip" /></button><p className="absolute bottom-4 start-1/2 -translate-x-1/2 bg-white/90 px-3 py-1 text-xs font-semibold tabular-nums rtl:translate-x-1/2"><bdi>{i + 1} / {images.length}</bdi></p></>}
    </div>
  );
}
