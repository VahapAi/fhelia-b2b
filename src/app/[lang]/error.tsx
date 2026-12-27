"use client";
import { useEffect } from "react";
import { useShop } from "@/components/shop/context";
import { Button } from "@/components/ui/button";

export default function ShopError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useShop();
  useEffect(() => { console.error(error); }, [error]);
  return <div className="px-gutter py-28 text-center md:py-40"><h1 className="text-title">{t.errTitle}</h1><p className="mx-auto mt-3 max-w-md text-soft">{t.errText}</p><Button className="mt-8" onClick={reset}>{t.retry}</Button></div>;
}
