"use client";
import { useEffect } from "react";
import { Button } from "@/components/admin/button";
import { Empty } from "@/components/admin/ui";

export default function PanelError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <div className="page"><Empty icon="alert" title="Sayfa açılamadı" text="Kısa süreli bir sorun oluştu. Yeniden deneyin."><Button onClick={reset}>Yeniden dene</Button></Empty></div>;
}
