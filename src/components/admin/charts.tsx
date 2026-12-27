"use client";
import { useState } from "react";
import { Tile, type SignName } from "./icons";

const nf = new Intl.NumberFormat("tr-TR"), day = (d: string, long = false) => new Date(`${d}T12:00:00Z`).toLocaleDateString("tr-TR", long ? { day: "numeric", month: "long", weekday: "long" } : { day: "numeric", month: "short" });
const nice = (n: number) => { if (n <= 4) return 4; const p = 10 ** Math.floor(Math.log10(n)); return [1, 2, 2.5, 4, 5, 10].map((k) => k * p).find((v) => v >= n && Number.isInteger(v / 2)) ?? n; };

/** Tek serili günlük sütun grafiği: üzerine gelince ya da ok tuşlarıyla gün okunur, altında tablo görünümü vardır. */
export function Daily({ title, unit, data, icon }: { title: string; unit: string; data: { day: string; value: number }[]; icon: SignName }) {
  const [at, setAt] = useState<number | null>(null), max = nice(Math.max(...data.map((d) => d.value))), total = data.reduce((n, d) => n + d.value, 0), cur = at === null ? null : data[at], every = Math.ceil(data.length / 6), x = at === null ? 0 : ((at + 0.5) / data.length) * 100;
  return (
    <figure>
      <figcaption className="flex items-center gap-3"><Tile name={icon} className="size-9 rounded-xl bg-accent/10 text-accent" /><span className="flex-1"><span className="block text-[0.9375rem] leading-snug font-semibold">{title}</span><span className="text-xs text-soft">Son {data.length} gün</span></span><span className="text-xl font-bold tracking-tight tabular-nums">{nf.format(total)}</span></figcaption>
      <p aria-live="polite" className="sr-only">{cur && `${day(cur.day, true)}: ${nf.format(cur.value)} ${unit}`}</p>
      <div className="mt-6 grid grid-cols-[auto_1fr] gap-x-2">
        <div className="relative w-8 text-end text-micro text-soft tabular-nums">{[1, 0.5, 0].map((k) => <span key={k} className="absolute end-0 -translate-y-1/2" style={{ top: `${(1 - k) * 100}%` }}>{nf.format(max * k)}</span>)}</div>
        <div className="relative h-44">
          {[0, 50, 100].map((y) => <span key={y} aria-hidden className={`absolute inset-x-0 border-t ${y === 100 ? "border-soft/40" : "border-line"}`} style={{ top: `${y}%` }} />)}
          {total === 0 && <p className="absolute inset-0 grid place-items-center text-[0.8125rem] text-soft"><span className="bg-white px-3 py-1">Bu sürede kayıt yok</span></p>}
          <div role="group" aria-label={`${title}, günlük`} tabIndex={0} className="relative flex h-full" onMouseLeave={() => setAt(null)} onBlur={() => setAt(null)} onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setAt((x) => Math.max(0, Math.min(data.length - 1, (x ?? (d > 0 ? -1 : data.length)) + d))); } }}>
            {data.map((d, i) => <div key={d.day} onMouseEnter={() => setAt(i)} onTouchStart={() => setAt(i)} className="flex h-full min-w-0 flex-1 items-end justify-center px-px"><span className={`w-full max-w-5 rounded-t-[4px] bg-accent transition-opacity ${at === null || at === i ? "" : "opacity-35"}`} style={{ height: d.value ? `max(3px, ${(d.value / max) * 100}%)` : 0 }} /></div>)}
          </div>
          {cur && <p aria-hidden className="pointer-events-none absolute -top-3 z-10 rounded-lg bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg" style={{ left: `${x}%`, transform: `translate(${-x}%, -50%)` }}><span className="text-white/70">{day(cur.day, true)}</span> <strong>{nf.format(cur.value)} {unit}</strong></p>}
        </div>
        <span /><div className="mt-2 flex text-micro text-soft" aria-hidden>{data.map((d, i) => <span key={d.day} className="min-w-0 flex-1 text-center whitespace-nowrap">{i % every === 0 && i < data.length - every / 2 && <span className="-mx-6">{day(d.day)}</span>}</span>)}</div>
      </div>
      <details className="mt-3 text-xs"><summary className="inline-block rounded-md font-semibold text-soft hover:text-ink">Tablo olarak göster</summary><div className="mt-2 max-h-52 overflow-y-auto"><table className="w-full"><thead><tr className="text-start text-soft"><th className="py-1 text-start font-normal">Gün</th><th className="py-1 text-end font-normal">{title}</th></tr></thead><tbody className="tabular-nums">{[...data].reverse().map((d) => <tr key={d.day} className="border-t border-line"><td className="py-1">{day(d.day, true)}</td><td className="py-1 text-end">{nf.format(d.value)}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}
export const Ranked = ({ rows, empty }: { rows: { label: string; n: number; href?: string }[]; empty: string }) => rows.length ? (
  <ul className="space-y-3 text-sm">{rows.map((r, i) => <li key={i}><div className="flex justify-between gap-3"><span className="min-w-0 truncate">{r.href ? <a href={r.href} className="hover:text-accent">{r.label}</a> : r.label}</span><strong className="tabular-nums">{nf.format(r.n)}</strong></div><div className="mt-1.5 h-1.5 rounded-full bg-fill"><div className="h-full rounded-full bg-accent" style={{ width: `${(r.n / rows[0].n) * 100}%` }} /></div></li>)}</ul>
) : <p className="py-6 text-center text-[0.8125rem] text-soft">{empty}</p>;
