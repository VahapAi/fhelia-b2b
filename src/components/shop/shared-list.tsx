"use client";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { pick } from "@/lib/i18n/config";
import { groupItems, packLabel, sizeText, totals } from "@/lib/pack";
import type { ListItem } from "@/lib/types";
import { useShop } from "./context";
import { addItems, setListOpen } from "./list-store";

export function SharedList({ items }: { items: ListItem[] }) {
  const { lang, t, href } = useShop(), sum = totals(items);
  return (
    <>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {groupItems(items).map(({ key, first: i, items: lines, pieces }) => (
          <li key={key} className="flex gap-4 py-4">
            <span className="relative aspect-2/3 w-18 shrink-0 bg-fill">{i.image && <Image src={i.image} alt="" fill sizes="72px" className="object-cover" />}</span>
            <div className="min-w-0 flex-1"><Link href={href(`/urun/${i.slug}`)} className="font-semibold underline-offset-4 hover:underline">{pick(i.name, lang)}</Link><p className="mt-0.5 text-sm text-soft"><bdi>{i.code}</bdi> · {pick(i.colorName, lang)} · <bdi>{i.saleUnit === "adet" ? sizeText(lines) : packLabel(i.pack)}</bdi></p>
              <p className="mt-1.5 text-sm tabular-nums">{i.saleUnit === "seri" ? `${i.units} ${t.unit_seri} = ` : ""}<strong>{pieces} {t.unit_adet}</strong></p></div>
          </li>
        ))}
      </ul>
      <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 text-sm text-soft">{[[t.totalModels, sum.models], ...(sum.packs ? [[t.totalPacks, sum.packs]] : []), [t.totalPieces, sum.pieces]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="text-xl font-semibold text-ink tabular-nums">{v}</dd></div>)}</dl>
      <Button size="l" className="mt-8" onClick={() => { addItems(items); setListOpen(true); }}>{t.sharedLoad}</Button>
      <p className="mt-4 text-xs text-soft">{t.listNote}</p>
    </>
  );
}
