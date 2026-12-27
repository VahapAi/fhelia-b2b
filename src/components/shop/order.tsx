"use client";
import { useState } from "react";
import { Button, ButtonA } from "@/components/ui/button";
import { Icon, WaIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { fill, pick } from "@/lib/i18n/config";
import { packLabel, sizeText, unitPieces } from "@/lib/pack";
import { track } from "@/lib/track";
import type { Card, CardColor } from "@/lib/types";
import { productMessage, waUrl } from "@/lib/whatsapp";
import { StockText, swatch } from "./bits";
import { useShop } from "./context";
import { addItems, makeItem, setListOpen } from "./list-store";
import { Stepper } from "./stepper";

type Qty = Record<string, Record<string, number>>;
/** Ürünün renk, beden ve adet seçimi. Kart penceresi ve ürün sayfası aynı kuralları kullanır.
 *  Adet satışta her rengin her bedeni için ayrı adet tutulur; renk değişince önceki rengin adetleri kaybolmaz. */
export function useChoice(p: Card, initial = "") {
  const only = p.colors.length === 1 ? p.colors[0].slug : "", byPiece = p.saleUnit === "adet";
  const [color, setColor] = useState(initial || only), [qty, setQty] = useState<Qty>({}), [units, setUnits] = useState(p.minOrder), [missing, setMissing] = useState(false);
  const chosen = p.colors.find((c) => c.slug === color);
  const picks = byPiece ? p.colors.map((c) => ({ slug: c.slug, color: c.name, list: p.pack.map((x) => ({ size: x.size, units: qty[c.slug]?.[x.size] ?? 0 })).filter((x) => x.units > 0) })).filter((c) => c.list.length) : [];
  const pieces = byPiece ? picks.flatMap((c) => c.list).reduce((n, x) => n + x.units, 0) : units * unitPieces(p.saleUnit, p.pack);
  const ready = byPiece ? pieces >= Math.max(1, p.minOrder) : !!chosen, soldOut = chosen?.stock === "tukendi" && !picks.length;
  const setSize = (size: string, n: number) => { if (!chosen) return setMissing(true); setMissing(false); setQty((q) => ({ ...q, [color]: { ...q[color], [size]: n } })); };
  const items = () => (byPiece ? picks.flatMap((c) => c.list.map((x) => makeItem(p, c.slug, x.size, x.units))) : [makeItem(p, color, "", units)]);
  return { p, color, chosen, qty: qty[color] ?? {}, picks, units, missing, byPiece, ready, soldOut, pieces, items, setSize, setUnits, chooseColor: (slug: string) => { setColor(slug); setMissing(false); }, ask: () => setMissing(true), reset: () => setQty({}) };
}
export type Choice = ReturnType<typeof useChoice>;

export function Swatches({ colors, value, onChange, size = "l" }: { colors: CardColor[]; value: string; onChange: (slug: string) => void; size?: "s" | "l" }) {
  const { lang, t } = useShop();
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={t.colors}>
      {colors.map((c) => {
        const name = pick(c.name, lang), out = c.stock === "tukendi";
        return (
          <button key={c.slug} type="button" aria-pressed={value === c.slug} title={out ? `${name}: ${t.stock_tukendi}` : name} aria-label={out ? `${name}: ${t.stock_tukendi}` : name} onClick={() => onChange(c.slug)}
            className={`relative grid place-items-center rounded-full border ${size === "s" ? "size-6" : "size-10"} ${value === c.slug ? "border-ink" : "border-transparent hover:border-ink/40"}`}>
            <span className={`rounded-full ring-1 ring-ink/15 ${size === "s" ? "size-4" : "size-7"} ${out ? "opacity-40" : ""}`} style={{ background: swatch(c.slug, c.hex) }} />
            {out && <span className="absolute h-px w-3/4 rotate-45 bg-ink/70" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}

export function ChoiceFields({ c }: { c: Choice }) {
  const { lang, t } = useShop(), { p } = c;
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2.5 text-sm"><span className="font-semibold">{t.color}:</span> {c.chosen ? pick(c.chosen.name, lang) : <span className="text-soft">{t.chooseColor}</span>}{c.chosen && c.chosen.stock !== "stokta" && c.chosen.stock !== "sor" && <StockText stock={c.chosen.stock} t={t} className="ms-3 text-xs" />}</p>
        <Swatches colors={p.colors} value={c.color} onChange={c.chooseColor} />
      </div>
      {c.byPiece ? (
        <div>
          <p className="text-sm font-semibold">{t.sizeQty}</p>
          <ul className="mt-1 grid sm:grid-cols-2 sm:gap-x-8" aria-label={t.sizes}>
            {p.pack.map((x) => {
              const off = c.chosen?.stock === "tukendi" || !!c.chosen?.soldOutSizes.includes(x.size);
              return <li key={x.size} className="flex items-center justify-between gap-3 border-b border-line py-2"><bdi className={`text-sm font-semibold ${off ? "text-soft line-through" : ""}`}>{x.size}</bdi><Stepper value={c.qty[x.size] ?? 0} min={0} disabled={off} onChange={(n) => c.setSize(x.size, n)} label={`${t.pieces}: ${x.size}`} /></li>;
            })}
          </ul>
        </div>
      ) : (
        <div>
          <p className="mb-2.5 text-sm"><span className="font-semibold">{t.pack}:</span> <bdi>{packLabel(p.pack)}</bdi> <span className="text-soft">({fill(t.packOf, { n: unitPieces("seri", p.pack) })})</span></p>
          <ul className="flex flex-wrap gap-2">{p.pack.map((x) => <li key={x.size} className="border border-line bg-white px-3 py-1.5 text-center text-sm font-semibold"><bdi>{x.size}</bdi><span className="ms-1.5 font-normal text-soft">×{x.qty}</span></li>)}</ul>
        </div>
      )}
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        {!c.byPiece && <div><p className="mb-2.5 text-sm font-semibold">{t.packs}</p><Stepper value={c.units} min={p.minOrder} onChange={c.setUnits} label={t.packs} /></div>}
        <p className="pb-2.5 text-sm text-soft" aria-live="polite">{t.totalPieces}: <strong className="text-lg text-ink tabular-nums">{c.pieces}</strong></p>
      </div>
      {/* Birden çok renge adet yazıldıysa hepsi burada özetlenir */}
      {c.picks.length > 1 && <ul className="!mt-2 space-y-1 text-sm">{c.picks.map((x) => <li key={x.slug}><span className="font-semibold">{pick(x.color, lang)}</span> <bdi className="text-soft">{sizeText(x.list)}</bdi></li>)}</ul>}
      {p.minOrder > 1 && <p className="!mt-3 text-xs text-soft">{t.minOrder}: {p.minOrder} {t[`unit_${p.saleUnit}`]}</p>}
      <p role="alert" className={`!mt-3 text-sm font-semibold text-danger ${c.missing ? "" : "hidden"}`}>{c.missing && (!c.chosen && !c.picks.length ? t.chooseColor : c.pieces ? `${t.minOrder}: ${p.minOrder} ${t.unit_adet}` : t.enterQty)}</p>
      {c.soldOut && <p className="!mt-3 text-sm text-soft">{t.soldOutNote}</p>}
    </div>
  );
}

export function ChoiceActions({ c, onAdded, compact }: { c: Choice; onAdded?: () => void; compact?: boolean }) {
  const { lang, t, wa } = useShop(), [added, setAdded] = useState(false);
  const message = productMessage({ lang, t, wa }, "order", c.p, { color: c.chosen?.name, units: c.units, sizes: c.picks });
  const add = () => {
    if (!c.ready) return c.ask();
    addItems(c.items());
    c.reset();
    setAdded(true); setTimeout(() => setAdded(false), 1800);
    onAdded?.();
  };
  return (
    <div className={compact ? "grid grid-cols-[1fr_auto] gap-2" : "grid gap-2.5"}>
      {c.soldOut
        ? <Button size="l" disabled className="w-full"><span>{t.stock_tukendi}</span></Button>
        : <ButtonA kind="wa" size={compact ? "m" : "l"} href={waUrl(wa.number, message)} target="_blank" rel="noopener" onClick={(e) => { if (!c.ready) { e.preventDefault(); c.ask(); return; } track("whatsapp_order_click", { item_id: c.p.code, item_variant: c.color, quantity: c.pieces }, c.p.id); }}><WaIcon />{t.orderWa}</ButtonA>}
      <Button kind="ink" size={compact ? "m" : "l"} onClick={add} disabled={c.soldOut} aria-label={compact ? t.addList : undefined} className={compact ? "!px-4" : ""}><Icon name={added ? "check" : "listAdd"} />{!compact && (added ? t.added : t.addList)}</Button>
      <span role="status" className="sr-only">{added ? t.added : ""}</span>
    </div>
  );
}

/** Karttaki "Sipariş Ver" ve liste düğmesinin açtığı seçim penceresi */
export function QuickOrder({ p, color, open, onClose }: { p: Card; color: string; open: boolean; onClose: () => void }) {
  const { t } = useShop();
  return <Sheet open={open} onClose={onClose} label={t.order} side="up"><QuickBody p={p} color={color} onClose={onClose} /></Sheet>;
}
function QuickBody({ p, color, onClose }: { p: Card; color: string; onClose: () => void }) {
  const { lang, t } = useShop(), c = useChoice(p, color);
  return (
    <div className="p-5 sm:p-7">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div><h2 className="text-lg leading-snug">{pick(p.name, lang)}</h2><p className="mt-1 text-sm text-soft">{t.code}: <bdi>{p.code}</bdi></p></div>
        <button type="button" onClick={onClose} aria-label={t.close} className="-me-2 -mt-2 grid size-11 shrink-0 place-items-center"><Icon name="close" /></button>
      </div>
      <ChoiceFields c={c} />
      <div className="mt-6"><ChoiceActions c={c} onAdded={() => { onClose(); setListOpen(true); }} /></div>
      <p className="mt-3 text-xs text-soft">{t.priceNote}</p>
    </div>
  );
}
