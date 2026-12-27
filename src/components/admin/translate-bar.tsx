"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "./button";
import { translateNext } from "@/lib/admin/actions/catalog";
import type { Cursor } from "@/lib/admin/auto-translate";
import { Tile } from "./icons";

/** Eksik çevirileri bölüm bölüm tamamlar. Sayfa kapanırsa kalanlar kaybolmaz, ürün listesinden sürdürülür. */
export function TranslateBar({ count, start }: { count?: number; start?: boolean }) {
  const router = useRouter(), [run, setRun] = useState<{ busy: boolean; done: number; seen: number; error?: string } | null>(null), live = useRef(false);
  async function go() {
    if (live.current) return;
    live.current = true;
    let next: Cursor | null = { kind: 0, id: 0 }, done = 0, seen = 0, error: string | undefined;
    setRun({ busy: true, done, seen });
    while (next && live.current) {
      try {
        const r: Awaited<ReturnType<typeof translateNext>> = await translateNext(next);
        if (!r.ok) { error = r.error; break; }
        done += r.data.done; seen += r.data.seen; next = r.data.next;
        setRun({ busy: true, done, seen });
      } catch { error = "Bağlantı koptu. Çevrilenler kaydedildi, kalanları yeniden başlatabilirsiniz."; break; }
    }
    if (!live.current) return;
    live.current = false;
    setRun({ busy: false, done, seen, error });
    router.refresh();
  }
  const first = useRef(go);
  useEffect(() => { const t = start ? setTimeout(() => first.current()) : undefined; return () => { clearTimeout(t); live.current = false; }; }, [start]);
  if (!run && !count) return null;
  const left = run ? run.seen - run.done : 0;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line bg-white p-3 text-sm shadow-xs"><Tile name="translate" className="size-9 rounded-xl bg-accent/10 text-accent" />
      <p role="status" className={`min-w-0 flex-1 ${run?.error ? "text-danger" : ""}`}>
        {!run ? <><strong>{count} kaydın</strong> İngilizce, Rusça ya da Arapçası eksik. Sitede o dillerde Türkçesi görünüyor.</>
          : run.busy ? <>Çevriliyor… <strong className="tabular-nums">{run.done}</strong> kayıt tamamlandı.</>
          : run.error ?? (left ? <><strong>{run.done}</strong> kayıt çevrildi, <strong>{left}</strong> kayıtta eksik kaldı.</> : run.done ? <><strong>{run.done}</strong> kayıt üç dile çevrildi.</> : "Çevrilecek kayıt yok.")}
      </p>
      {!run?.busy && (!run || run.error || left > 0) && <Button onClick={go}>{run ? "Yeniden dene" : "Şimdi çevir"}</Button>}
    </div>
  );
}
