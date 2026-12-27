"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Icon, WaIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { fill, pick } from "@/lib/i18n/config";
import { groupItems, packLabel, totals } from "@/lib/pack";
import { track } from "@/lib/track";
import type { Card, ListItem } from "@/lib/types";
import { isLong, listMessage, waUrl } from "@/lib/whatsapp";
import { useShop } from "./context";
import { clearList, removeItems, setListOpen, setUnits, syncList, useList, useListOpen } from "./list-store";
import { Stepper } from "./stepper";

export function OrderList() {
  const open = useListOpen(), { t } = useShop();
  return <Sheet open={open} onClose={() => setListOpen(false)} label={t.list}><Body /></Sheet>;
}

async function createLink(items: ListItem[], lang: string): Promise<string | null> {
  try {
    const r = await fetch("/api/paylas", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang, items: items.map((i) => ({ productId: i.productId, color: i.color, size: i.size, units: i.units })) }) });
    return r.ok ? ((await r.json()) as { url: string }).url : null;
  } catch { return null; }
}

function Body() {
  const items = useList(), { lang, t, wa, href } = useShop();
  const [gone, setGone] = useState<string[]>([]), [note, setNote] = useState(""), [sure, setSure] = useState(false), [busy, setBusy] = useState(false);
  const live = items.filter((i) => !gone.includes(i.key)), sum = totals(live), ctx = { lang, t, wa };

  useEffect(() => {
    const ids = [...new Set(items.map((i) => i.productId))];
    if (!ids.length) return;
    let off = false;
    fetch(`/api/liste?ids=${ids.join(",")}`).then((r) => (r.ok ? r.json() : null)).then((cards: Card[] | null) => { if (cards && !off) setGone(syncList(cards)); }).catch(() => {});
    return () => { off = true; };
    // Yalnızca liste açılırken eşitlenir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const say = (m: string) => { setNote(m); setTimeout(() => setNote(""), 4000); };
  const copy = async (text: string, ok: string) => { try { await navigator.clipboard.writeText(text); say(ok); } catch { window.prompt(t.copyList, text); } };

  async function send() {
    const text = listMessage(ctx, live);
    track("whatsapp_order_list_submit", { models: sum.models, packs: sum.packs, quantity: sum.pieces });
    if (!isLong(text)) return void window.open(waUrl(wa.number, text), "_blank", "noopener");
    // Pencere dokunuş anında açılır; bağlantı hazır olunca adresi verilir, yoksa tarayıcı engeller
    const w = window.open("about:blank", "_blank");
    setBusy(true);
    const link = await createLink(live, lang);
    setBusy(false);
    const url = waUrl(wa.number, link ? listMessage(ctx, live, link) : text);
    if (w) { w.opener = null; w.location.href = url; } else location.assign(url);
    if (link) say(t.listSentLong);
  }
  async function share() {
    setBusy(true);
    const link = await createLink(live, lang);
    setBusy(false);
    if (link) await copy(link, t.shareReady); else say(t.shareFail);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-5 py-3"><h2 className="text-lg">{t.list}</h2><button type="button" onClick={() => setListOpen(false)} aria-label={t.close} className="-me-2 grid size-11 place-items-center"><Icon name="close" /></button></div>
      {!items.length ? (
        <div className="m-auto max-w-xs px-6 text-center"><Icon name="list" className="mx-auto size-9 text-soft" /><p className="mt-4 text-lg font-semibold">{t.listEmpty}</p><p className="mt-1.5 text-sm text-soft">{t.listEmptyText}</p><ButtonLink href={href("/urunler")} className="mt-6" onClick={() => setListOpen(false)}>{t.listGo}</ButtonLink></div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-5">
            {groupItems(items).map(({ key, first: i, items: lines, pieces }) => {
              const off = lines.every((x) => gone.includes(x.key)), name = pick(i.name, lang), model = totals(live.filter((x) => x.productId === i.productId)).pieces;
              return (
                <li key={key} className="flex gap-4 py-4">
                  <Link href={href(`/urun/${i.slug}`)} onClick={() => setListOpen(false)} tabIndex={-1} aria-hidden className={`relative aspect-2/3 w-20 shrink-0 self-start bg-fill ${off ? "opacity-40" : ""}`}>{i.image && <Image src={i.image} alt="" fill sizes="80px" className="object-cover" />}</Link>
                  <div className="min-w-0 flex-1 text-sm">
                    <div className="flex items-start justify-between gap-2"><Link href={href(`/urun/${i.slug}`)} onClick={() => setListOpen(false)} className="line-clamp-2 leading-snug font-semibold underline-offset-4 hover:underline">{name}</Link><button type="button" onClick={() => removeItems(lines.map((x) => x.key))} aria-label={`${t.remove}: ${name}, ${pick(i.colorName, lang)}`} className="-me-2 -mt-2 grid size-10 shrink-0 place-items-center text-soft hover:text-danger"><Icon name="trash" className="size-4" /></button></div>
                    <p className="mt-0.5 text-xs text-soft"><bdi>{i.code}</bdi> · {pick(i.colorName, lang)}{i.saleUnit === "seri" && <> · <bdi>{packLabel(i.pack)}</bdi></>}</p>
                    {off ? <p className="mt-2 text-xs font-semibold text-danger">{t.gone}</p> : (
                      <>
                        <ul className="mt-2 space-y-1.5">{lines.map((x) => <li key={x.key} className="flex items-center justify-between gap-3">
                          <bdi className="text-xs font-semibold">{x.saleUnit === "adet" ? x.size : t.packs}</bdi>
                          {gone.includes(x.key) ? <span className="text-xs font-semibold text-danger">{t.gone}</span> : <Stepper small value={x.units} min={x.saleUnit === "adet" ? 0 : x.minOrder} onChange={(n) => setUnits(x.key, n)} label={`${x.saleUnit === "adet" ? `${t.pieces} ${x.size}` : t.packs}: ${name}, ${pick(x.colorName, lang)}`} />}
                        </li>)}</ul>
                        <p className="mt-2 text-end text-xs"><strong className="tabular-nums">{pieces} {t.unit_adet}</strong></p>
                        {i.saleUnit === "adet" && model < i.minOrder && <p className="mt-1 text-xs font-semibold text-danger">{t.minOrder}: {i.minOrder} {t.unit_adet}</p>}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-line bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <dl className="grid grid-cols-3 gap-3 text-xs text-soft">{[[t.totalModels, sum.models], ...(sum.packs ? [[t.totalPacks, sum.packs]] : []), [t.totalPieces, sum.pieces]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="text-lg font-semibold text-ink tabular-nums">{v}</dd></div>)}</dl>
            <Button kind="wa" size="l" className="mt-4 w-full" onClick={send} disabled={busy || !live.length}><WaIcon />{t.sendList}</Button>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button kind="quiet" size="s" className="min-h-11" disabled={!live.length} onClick={() => copy(listMessage(ctx, live), t.copied)}><Icon name="copy" className="size-4" />{t.copyList}</Button>
              <Button kind="quiet" size="s" className="min-h-11" disabled={busy || !live.length} onClick={share}><Icon name="link" className="size-4" />{t.shareList}</Button>
            </div>
            <p role="status" className="min-h-5 pt-2 text-xs font-semibold text-good">{note}</p>
            <p className="text-xs leading-relaxed text-soft">{t.listNote}</p>
            {sure ? <div className="mt-3 flex flex-wrap items-center gap-3 text-sm"><span>{t.clearSure}</span><Button kind="danger" size="s" onClick={() => { clearList(); setSure(false); }}>{t.yesClear}</Button><Button kind="quiet" size="s" onClick={() => setSure(false)}>{t.cancel}</Button></div>
              : <button type="button" onClick={() => setSure(true)} className="mt-2 py-1.5 text-xs text-soft underline underline-offset-4 hover:text-danger">{fill(t.clearList, {})}</button>}
          </div>
        </>
      )}
    </div>
  );
}
