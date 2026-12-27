"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { CONSENT_KEY, count, gtag, readConsent, type Consent } from "@/lib/track";
import { useShop } from "./context";

const EVENT = "cerez-degisti", OPEN = "cerez-ac";
const subscribe = (f: () => void) => { addEventListener(EVENT, f); return () => removeEventListener(EVENT, f); };
const snapshot = () => { try { return localStorage.getItem(CONSENT_KEY) ?? "yok"; } catch { return "yok"; } };
const grant = (c: Consent) => ({ analytics_storage: c.analytics ? "granted" : "denied", ad_storage: c.marketing ? "granted" : "denied", ad_user_data: c.marketing ? "granted" : "denied", ad_personalization: c.marketing ? "granted" : "denied" });

/** Google etiketleri ancak ziyaretçi izin verirse yüklenir. */
export function Measure({ ga4, gtm }: { ga4: string; gtm: string }) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "sunucu"), path = usePathname();
  const consent: Consent | null = raw === "yok" || raw === "sunucu" ? null : readConsent();
  useEffect(() => { (window as unknown as { __olcum: object }).__olcum = { ga4: !!ga4, gtm: !!gtm }; }, [ga4, gtm]);
  useEffect(() => { count("page_view", undefined, { ref: document.referrer }); }, [path]);
  const load = !!(consent?.analytics || consent?.marketing);
  useEffect(() => { if (load && consent) gtag("consent", "update", grant(consent)); }, [raw]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!load || !consent || (!ga4 && !gtm)) return null;
  return (
    <>
      <Script id="olcum-baslangic" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',${JSON.stringify(grant(consent))});gtag('js',new Date());${ga4 ? `gtag('config',${JSON.stringify(ga4)});` : ""}${gtm ? "dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});" : ""}`}</Script>
      {ga4 && <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`} strategy="afterInteractive" />}
      {gtm && <Script src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`} strategy="afterInteractive" />}
    </>
  );
}

export function ConsentBar() {
  const { t, href } = useShop(), raw = useSyncExternalStore(subscribe, snapshot, () => "sunucu");
  const [forced, setForced] = useState(false), [choose, setChoose] = useState(false), [c, setC] = useState<Consent>({ analytics: false, marketing: false });
  useEffect(() => { const f = () => { setC(readConsent() ?? { analytics: false, marketing: false }); setChoose(true); setForced(true); }; addEventListener(OPEN, f); return () => removeEventListener(OPEN, f); }, []);
  if (raw === "sunucu" || (raw !== "yok" && !forced)) return null;
  const save = (v: Consent) => {
    const had = readConsent();
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(v)); } catch {}
    setForced(false); setChoose(false); dispatchEvent(new Event(EVENT));
    // İzin geri alınınca yüklenmiş etiketler ancak sayfa yenilenince durur
    if (had && ((had.analytics && !v.analytics) || (had.marketing && !v.marketing))) location.reload();
  };
  return (
    <section aria-label={t.ck_title} className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white p-4 sm:inset-x-auto sm:start-5 sm:bottom-5 sm:max-w-md sm:border sm:p-5">
      <p className="text-sm leading-relaxed"><strong className="font-semibold">{t.ck_title}.</strong> {t.ck_text} <a href={href("/cerez-politikasi")} className="underline underline-offset-4">{t.ck_policy}</a></p>
      {choose && <div className="mt-3 space-y-2 text-sm"><label className="flex items-center gap-2.5 text-soft"><input type="checkbox" checked disabled className="size-4 accent-ink" />{t.ck_need}</label>{(["analytics", "marketing"] as const).map((k) => <label key={k} className="flex items-center gap-2.5"><input type="checkbox" checked={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.checked })} className="size-4 accent-ink" />{t[`ck_${k}`]}</label>)}</div>}
      <div className="mt-4 flex flex-wrap gap-2">
        {choose ? <Button size="s" className="min-h-10" onClick={() => save(c)}>{t.ck_save}</Button> : <><Button size="s" className="min-h-10" onClick={() => save({ analytics: true, marketing: true })}>{t.ck_all}</Button><Button size="s" className="min-h-10" onClick={() => save({ analytics: false, marketing: false })}>{t.ck_none}</Button><Button kind="quiet" size="s" className="min-h-10" onClick={() => setChoose(true)}>{t.ck_choose}</Button></>}
      </div>
    </section>
  );
}
export const ConsentLink = ({ className }: { className?: string }) => { const { t } = useShop(); return <button type="button" className={className} onClick={() => dispatchEvent(new Event(OPEN))}>{t.cookiePrefs}</button>; };
