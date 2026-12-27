"use client";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { useShop } from "./context";

/** Taslak görünümünde alttaki uyarı. Panelin önizleme çerçevesinde görünmez; orada panelin "yenile" iletisini dinler. */
export function DraftBar() {
  const { t } = useShop(), router = useRouter(), framed = useSyncExternalStore(() => () => {}, () => window.parent !== window, () => true);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== window.parent) return;
      if (e.data?.tur === "yenile") router.refresh();
      if (e.data?.tur === "git") document.getElementById(String(e.data.id))?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    addEventListener("message", on);
    return () => removeEventListener("message", on);
  }, [router]);
  if (framed) return null;
  // eslint-disable-next-line @next/next/no-html-link-for-pages -- sunucu adresi, sayfa değil
  return <div role="status" className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-center gap-4 bg-warn px-4 py-2.5 text-sm font-semibold text-white">{t.previewOn}<a href="/admin/onizleme?kapat=1" className="underline underline-offset-4">{t.previewOff}</a></div>;
}
