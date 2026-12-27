"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function PanelError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <div className="p-10"><h1 className="text-xl">Sayfa açılamadı</h1><p className="mt-2 text-sm text-soft">Kısa süreli bir sorun oluştu. Yeniden deneyin.</p><Button className="mt-5" onClick={reset}>Yeniden dene</Button></div>;
}
