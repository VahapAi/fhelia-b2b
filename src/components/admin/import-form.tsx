"use client";
import { useRef, useState } from "react";
import { Button } from "./button";
import { applyImport, previewImport } from "@/lib/admin/actions/transfer";
import { TranslateBar } from "./translate-bar";
import { Confirm, input, notify, Panel, useRun } from "./ui";

type Preview = { create: number; update: number; errors: { line: number; text: string }[]; errorCount: number };
export function ImportForm() {
  const { busy, exec } = useRun(), ref = useRef<HTMLInputElement>(null), [file, setFile] = useState<File | null>(null), [p, setP] = useState<Preview | null>(null), [run, setRun] = useState(0);
  const form = () => { const f = new FormData(); f.append("dosya", file!); return f; };
  const choose = (f: File | null) => { setP(null); if (f && f.size > 3.8e6) { notify("Dosya 3,8 MB'tan büyük. Ürünleri birkaç dosyaya bölün.", true); return; } setFile(f); if (f) { const d = new FormData(); d.append("dosya", f); exec(() => previewImport(d), undefined, setP); } };
  return (
    <Panel icon="up" title="İçe aktar">
      <p className="mb-4 text-sm text-soft">Excel (.xlsx) ya da CSV. Model kodu eşleşen ürün güncellenir, eşleşmeyen yeni ürün taslak olarak eklenir. Boş bıraktığınız hücreler mevcut bilgiyi değiştirmez. Yalnızca Türkçe yazılan metinler aktarımdan sonra diğer dillere çevrilir; bu sırada sayfayı açık tutun.</p>
      {run > 0 && <TranslateBar key={run} start />}
      <input ref={ref} type="file" accept=".xlsx,.csv" aria-label="Dosya" onChange={(e) => choose(e.target.files?.[0] ?? null)} className={`${input} !h-auto !p-2 file:me-3 file:rounded-md file:border-0 file:bg-ink file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white`} />
      <div role="status" className="mt-4 text-sm">
        {busy && "Dosya inceleniyor…"}
        {p && !busy && <><p><strong>{p.create}</strong> yeni ürün, <strong>{p.update}</strong> güncelleme{p.errorCount > 0 && <>, <strong className="text-danger">{p.errorCount} hata</strong></>}</p>
          {p.errors.length > 0 && <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto rounded-xl border border-line">{p.errors.map((e, i) => <li key={i} className="flex gap-4 px-3 py-2"><span className="w-16 shrink-0 text-soft">{e.line}. satır</span>{e.text}</li>)}</ul>}</>}
      </div>
      {p && p.errorCount === 0 && p.create + p.update > 0 && <div className="mt-4"><Confirm kind="ink" size="m" disabled={busy} title="Ürünler aktarılsın mı?" text={`${p.create} yeni ürün eklenecek, ${p.update} ürün güncellenecek.`} yes="Aktar" onYes={() => exec(() => applyImport(form()), "Aktarım tamamlandı.", () => { setRun(run + 1); setP(null); setFile(null); if (ref.current) ref.current.value = ""; })}>Aktar</Confirm></div>}
      {p && p.errorCount > 0 && <p className="mt-3 text-sm">Dosyada hata varken hiçbir ürün kaydedilmez. <Button kind="text" onClick={() => choose(file)}>Yeniden denetle</Button></p>}
    </Panel>
  );
}
