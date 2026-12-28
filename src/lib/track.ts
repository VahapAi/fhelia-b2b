"use client";
/** Ölçüm. WhatsApp tıklamaları satış değil, iletişim talebi olarak kaydedilir: hiçbir olaya tutar ya da "purchase" yazılmaz. */
export type EventName = "view_item" | "view_item_list" | "search" | "add_to_order_list" | "remove_from_order_list" | "whatsapp_click" | "whatsapp_price_request" | "whatsapp_order_click" | "whatsapp_order_list_submit" | "language_change" | "telegram_click";
type W = Window & { dataLayer?: unknown[]; __olcum?: { ga4: boolean; gtm: boolean } };

export const CONSENT_KEY = "cerez-tercihi";
export type Consent = { analytics: boolean; marketing: boolean };
export const readConsent = (): Consent | null => { try { return JSON.parse(localStorage.getItem(CONSENT_KEY) ?? "null"); } catch { return null; } };

// gtag, dataLayer'a "arguments" nesnesi bekler; dizi gönderilirse Google komutu tanımaz
export const gtag: (...a: unknown[]) => void = function () { const w = window as W; (w.dataLayer ??= []).push(arguments); }; // eslint-disable-line prefer-rest-params

const lang = () => document.documentElement.lang;
/** Sitenin kendi sayacı: çerez kullanmaz, kişiyi tanımlamaz. */
export function count(type: string, productId?: number, extra?: { ref?: string; term?: string }) {
  const body = JSON.stringify({ type, productId, lang: lang(), ...extra });
  if (!navigator.sendBeacon?.("/api/olay", new Blob([body], { type: "application/json" }))) void fetch("/api/olay", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
}
export function track(event: EventName, params: Record<string, unknown> = {}, productId?: number) {
  count(event, productId);
  const w = window as W, on = w.__olcum;
  if (!on || !readConsent()?.analytics) return;
  if (on.ga4) gtag("event", event, params);
  if (on.gtm) (w.dataLayer ??= []).push({ event, ...params });
}
