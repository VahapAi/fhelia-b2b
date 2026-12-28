import { draftMode } from "next/headers";
import { z } from "zod";
import { db, events, hasDb } from "@/lib/db";
import { LANGS } from "@/lib/i18n/config";
import { allowLocal, digest, ipOf } from "@/lib/limits";
import { logError } from "@/lib/log";
import { recordTerm } from "@/lib/search";

const zBody = z.object({
  type: z.enum(["page_view", "view_item", "view_item_list", "search", "search_term", "add_to_order_list", "remove_from_order_list", "whatsapp_click", "whatsapp_price_request", "whatsapp_order_click", "whatsapp_order_list_submit", "language_change", "telegram_click"]),
  productId: z.number().int().positive().optional(), lang: z.enum(LANGS).catch("tr"), ref: z.string().max(2000).optional(), term: z.string().trim().max(80).optional(),
});
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp\/|curl|wget|python|monitor/i;
const SOURCES: [RegExp, string][] = [[/(^|\.)google\./, "Google"], [/(^|\.)(yandex|ya)\./, "Yandex"], [/(^|\.)bing\./, "Bing"], [/instagram\./, "Instagram"], [/(facebook|fb)\./, "Facebook"], [/(^t\.me$|telegram\.)/, "Telegram"], [/(whatsapp\.|^wa\.me$)/, "WhatsApp"], [/tiktok\./, "TikTok"], [/(youtube\.|youtu\.be)/, "YouTube"]];
function sourceOf(ref: string | undefined, host: string | null) {
  if (!ref) return "Doğrudan";
  try { const h = new URL(ref).hostname; return h === host?.split(":")[0] ? "" : (SOURCES.find(([r]) => r.test(h))?.[1] ?? h.replace(/^www\./, "").slice(0, 80)); } catch { return "Doğrudan"; }
}
const none = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  // Panelden açılan taslak görünümü ziyaret sayılmaz
  if ((await draftMode()).isEnabled) return new Response(null, { status: 204 });
  const ua = req.headers.get("user-agent") ?? "", ip = ipOf(req.headers);
  if (!hasDb() || !ua || (BOT.test(ua) && process.env.OLAY_TEST !== "1") || !allowLocal(ip, 120, 60)) return none();
  // Tarayıcı bu alanı kendisi yazar; başka siteden gelen istek sayılmaz
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return none();
  const parsed = zBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const { type, productId, lang, ref, term } = parsed.data, day = new Date().toISOString().slice(0, 10);
  try {
    if (type === "search_term") { if (term) await recordTerm(term, lang); return none(); }
    await (await db()).insert(events).values({ type, productId, lang, country: (req.headers.get("x-vercel-ip-country") ?? "").slice(0, 2), source: type === "page_view" ? sourceOf(ref, req.headers.get("host")) : "", device: /mobi|android|iphone/i.test(ua) ? "mobil" : "masaustu", visitor: digest(`${day}|${ip}|${ua}`).slice(0, 22) });
  } catch (e) { logError("Olay kaydedilemedi", e); }
  return none();
}
