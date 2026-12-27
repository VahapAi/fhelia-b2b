"use client";
import { useState } from "react";

const nf = new Intl.NumberFormat("tr-TR"), day = (d: string, long = false) => new Date(`${d}T12:00:00Z`).toLocaleDateString("tr-TR", long ? { day: "numeric", month: "long", weekday: "long" } : { day: "numeric", month: "short" });
const nice = (n: number) => { if (n <= 4) return 4; const p = 10 ** Math.floor(Math.log10(n)); return [1, 2, 2.5, 4, 5, 10].map((k) => k * p).find((v) => v >= n && Number.isInteger(v / 2)) ?? n; };

/** Tek serili günlük sütun grafiği: üzerine gelince ya da ok tuşlarıyla gün okunur, altında tablo görünümü vardır. */
export function Daily({ title, unit, data }: { title: string; unit: string; data: { day: string; value: number }[] }) {
  const [at, setAt] = useState<number | null>(null), max = nice(Math.max(...data.map((d) => d.value))), total = data.reduce((n, d) => n + d.value, 0), cur = at === null ? null : data[at], every = Math.ceil(data.length / 5);
  return (
    <figure>
      <figcaption className="flex items-baseline justify-between gap-3"><span className="text-sm font-semibold">{title}</span><span className="text-xs text-soft tabular-nums" aria-live="polite">{cur ? <>{day(cur.day, true)}: <strong className="text-ink">{nf.format(cur.value)} {unit}</strong></> : `Toplam ${nf.format(total)}`}</span></figcaption>
      <div className="mt-4 grid grid-cols-[auto_1fr] gap-x-2">
        <div className="relative w-8 text-end text-micro text-soft tabular-nums">{[1, 0.5, 0].map((k) => <span key={k} className="absolute end-0 -translate-y-1/2" style={{ top: `${(1 - k) * 100}%` }}>{nf.format(max * k)}</span>)}</div>
        <div className="relative h-40">
          {[0, 50, 100].map((y) => <span key={y} aria-hidden className={`absolute inset-x-0 border-t ${y === 100 ? "border-soft/60" : "border-line/70"}`} style={{ top: `${y}%` }} />)}
          <div role="group" aria-label={`${title}, günlük`} tabIndex={0} className="relative flex h-full" onMouseLeave={() => setAt(null)} onBlur={() => setAt(null)} onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setAt((x) => Math.max(0, Math.min(data.length - 1, (x ?? (d > 0 ? -1 : data.length)) + d))); } }}>
            {data.map((d, i) => <div key={d.day} onMouseEnter={() => setAt(i)} onTouchStart={() => setAt(i)} className="flex h-full min-w-0 flex-1 items-end justify-center px-px"><span className={`w-full max-w-6 rounded-t-[4px] ${at === null || at === i ? "bg-ink" : "bg-ink/35"}`} style={{ height: d.value ? `max(2px, ${(d.value / max) * 100}%)` : 0 }} /></div>)}
          </div>
        </div>
        <span /><div className="mt-1.5 flex text-micro text-soft" aria-hidden>{data.map((d, i) => <span key={d.day} className="min-w-0 flex-1 text-center whitespace-nowrap">{i % every === 0 && <span className="-mx-6">{day(d.day)}</span>}</span>)}</div>
      </div>
      <details className="mt-3 text-xs"><summary className="text-soft underline underline-offset-2">Tablo olarak göster</summary><div className="mt-2 max-h-52 overflow-y-auto"><table className="w-full"><thead><tr className="text-start text-soft"><th className="py-1 text-start font-normal">Gün</th><th className="py-1 text-end font-normal">{title}</th></tr></thead><tbody className="tabular-nums">{[...data].reverse().map((d) => <tr key={d.day} className="border-t border-line"><td className="py-1">{day(d.day, true)}</td><td className="py-1 text-end">{nf.format(d.value)}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}
export const Ranked = ({ rows, empty }: { rows: { label: string; n: number; href?: string }[]; empty: string }) => rows.length ? (
  <ul className="space-y-2.5 text-sm">{rows.map((r, i) => <li key={i}><div className="flex justify-between gap-3"><span className="min-w-0 truncate">{r.href ? <a href={r.href} className="underline-offset-4 hover:underline">{r.label}</a> : r.label}</span><strong className="tabular-nums">{nf.format(r.n)}</strong></div><div className="mt-1 h-1 bg-fill"><div className="h-full bg-ink" style={{ width: `${(r.n / rows[0].n) * 100}%` }} /></div></li>)}</ul>
) : <p className="py-6 text-center text-sm text-soft">{empty}</p>;
