"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { listMedia } from "@/lib/admin/actions/site";
import { fold } from "@/lib/i18n/config";
import { notify } from "./ui";

export type Media = { id: number; url: string; name: string; width: number; height: number; size: number };

/** Telefon fotoğrafı yavaş bağlantıda da yüklensin diye tarayıcıda küçültülür; sunucu yine kendi denetimini yapar. */
async function shrink(file: File): Promise<File> {
  if (file.size < 1.5e6 || !/^image\/(jpeg|png|webp|avif|heic|heif)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }), k = Math.min(1, 2400 / bmp.width, 3000 / bmp.height), c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/webp", 0.9));
    return blob ? new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), { type: blob.type }) : file;
  } catch { return file; }
}
export function useUpload(onDone: (m: Media[]) => void) {
  const [left, setLeft] = useState(0);
  const upload = async (list: FileList | File[]) => {
    const files = [...list].slice(0, 60), done: (Media | null)[] = files.map(() => null);
    setLeft(files.length);
    let next = 0;
    await Promise.all(Array.from({ length: 3 }, async () => {
      while (next < files.length) {
        const i = next++, body = new FormData();
        try {
          body.append("dosya", await shrink(files[i]));
          const r = (await (await fetch("/admin/yukle", { method: "POST", body })).json()) as { ok: true; data: Media } | { ok: false; error: string };
          if (r.ok) done[i] = r.data; else notify(r.error, true);
        } catch { notify(`${files[i].name}: yüklenemedi.`, true); }
        setLeft((n) => n - 1);
      }
    }));
    const ok = done.filter((x) => x !== null);
    if (ok.length) onDone(ok);
  };
  return { left, upload };
}
export function Drop({ onFiles, left, children, className = "" }: { onFiles: (f: FileList) => void; left: number; children?: ReactNode; className?: string }) {
  const [over, setOver] = useState(false), ref = useRef<HTMLInputElement>(null);
  return (
    <div onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files); }} className={`border border-dashed p-5 text-center text-sm ${over ? "border-ink bg-fill" : "border-soft/50"} ${className}`}>
      <input ref={ref} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" aria-label="Görsel yükle" onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ""; }} />
      <p role="status">{left ? `${left} görsel yükleniyor…` : "Görselleri buraya bırakın ya da"}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2"><Button size="s" disabled={left > 0} onClick={() => ref.current?.click()}>Dosya seç</Button>{children}</div>
    </div>
  );
}
export function MediaPicker({ open, onClose, onPick, multiple }: { open: boolean; onClose: () => void; onPick: (m: Media[]) => void; multiple?: boolean }) {
  return <Sheet open={open} onClose={onClose} label="Medya kütüphanesi" className="sm:!max-w-3xl"><PickerBody onClose={onClose} onPick={onPick} multiple={multiple} /></Sheet>;
}
function PickerBody({ onClose, onPick, multiple }: { onClose: () => void; onPick: (m: Media[]) => void; multiple?: boolean }) {
  const [all, setAll] = useState<Media[] | null>(null), [chosen, setChosen] = useState<Media[]>([]), [q, setQ] = useState("");
  const pick = useCallback((m: Media[]) => { onPick(m); onClose(); }, [onPick, onClose]);
  const { left, upload } = useUpload((m) => { setAll((a) => [...m, ...(a ?? [])]); if (multiple) setChosen((c) => [...c, ...m]); else pick([m[0]]); });
  useEffect(() => { let off = false; listMedia().then((r) => { if (off) return; if (r.ok) setAll(r.data); else notify(r.error, true); }).catch(() => notify("Görseller yüklenemedi.", true)); return () => { off = true; }; }, []);
  const shown = all?.filter((m) => fold(m.name).includes(fold(q)));
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-5 py-3"><h2 className="text-lg">Görsel seç</h2><button type="button" onClick={onClose} aria-label="Kapat" className="-me-2 grid size-11 place-items-center"><Icon name="close" /></button></div>
      <div className="flex-1 overflow-y-auto p-5">
        <Drop onFiles={upload} left={left} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Dosya adıyla ara" aria-label="Dosya adıyla ara" className="mt-4 min-h-10 w-full border border-line bg-white px-3 text-sm" />
        {shown && !shown.length && <p className="py-10 text-center text-sm text-soft">{q ? "Bu ada uyan görsel yok." : "Henüz görsel yüklenmedi."}</p>}
        <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">{shown?.map((m) => { const on = chosen.some((c) => c.id === m.id); return <li key={m.id}><button type="button" aria-pressed={on} title={m.name} onClick={() => (multiple ? setChosen(on ? chosen.filter((c) => c.id !== m.id) : [...chosen, m]) : pick([m]))} className={`relative block aspect-3/4 w-full bg-fill outline-2 -outline-offset-2 ${on ? "outline outline-ink" : ""}`}><Image src={m.url} alt={m.name} fill sizes="150px" className="object-contain" />{on && <span className="absolute end-1 top-1 grid size-6 place-items-center bg-ink text-xs font-bold text-paper">{chosen.findIndex((c) => c.id === m.id) + 1}</span>}</button></li>; })}</ul>
      </div>
      {multiple && <div className="border-t border-line p-4"><Button className="w-full" disabled={!chosen.length} onClick={() => pick(chosen)}>{chosen.length ? `${chosen.length} görseli ekle` : "Görsel seçin"}</Button></div>}
    </div>
  );
}
export function ImageField({ label, help, value, onChange }: { label: string; help?: string; value: string; onChange: (url: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div><p className="mb-1.5 text-xs font-semibold">{label}</p>
      <div className="flex items-center gap-3"><button type="button" onClick={() => setOpen(true)} aria-label={`${label} seç`} className="relative grid h-20 w-24 shrink-0 place-items-center overflow-hidden border border-line bg-fill text-soft hover:border-ink">{value ? <Image src={value} alt="" fill sizes="96px" className="object-contain" /> : <Icon name="image" />}</button><div className="flex flex-col items-start gap-1"><Button kind="quiet" size="s" onClick={() => setOpen(true)}>{value ? "Değiştir" : "Görsel seç"}</Button>{value && <button type="button" onClick={() => onChange("")} className="px-1 text-xs text-soft underline underline-offset-2 hover:text-danger">Kaldır</button>}</div></div>
      {help && <p className="mt-1 text-xs text-soft">{help}</p>}
      <MediaPicker open={open} onClose={() => setOpen(false)} onPick={(m) => onChange(m[0].url)} />
    </div>
  );
}
