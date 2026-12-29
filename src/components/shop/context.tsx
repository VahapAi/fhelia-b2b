"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { to, type Lang } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dict";
import { track } from "@/lib/track";
import { waUrl, type WaConfig } from "@/lib/whatsapp";

type Shop = { lang: Lang; t: Dict; wa: WaConfig; telegram: string };
const Ctx = createContext<Shop | null>(null);
export const ShopProvider = ({ children, ...value }: Shop & { children: ReactNode }) => {
  const { lang, t, wa, telegram } = value;
  return <Ctx.Provider value={useMemo(() => ({ lang, t, wa, telegram }), [lang, t, wa, telegram])}>{children}</Ctx.Provider>;
};
export function useShop() {
  const c = useContext(Ctx);
  if (!c) throw new Error("ShopProvider eksik");
  return { ...c, href: (path: string) => to(c.lang, path) };
}
/** Genel WhatsApp bağlantısı */
export function WaLink({ className, children, label, where, text }: { className?: string; children: ReactNode; label?: string; where: string; /** Boşsa genel karşılama mesajı gider */ text?: string }) {
  const { t, wa } = useShop();
  return <a href={waUrl(wa.number, text ?? t.waHello)} target="_blank" rel="noopener" aria-label={label} className={className} onClick={() => track("whatsapp_click", { placement: where })}>{children}</a>;
}
export function TgLink({ className, children }: { className?: string; children: ReactNode }) {
  const { telegram } = useShop();
  return <a href={telegram} target="_blank" rel="noopener" className={className} onClick={() => track("telegram_click")}>{children}</a>;
}
