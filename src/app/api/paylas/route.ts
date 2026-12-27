import { randomBytes } from "node:crypto";
import { lt } from "drizzle-orm";
import { z } from "zod";
import { getCards, getSettings } from "@/lib/catalog";
import { db, hasDb, orderRequests } from "@/lib/db";
import { LANGS } from "@/lib/i18n/config";
import { allow, ipOf } from "@/lib/limits";
import { origin } from "@/lib/origin";
import { itemKey, lineMin } from "@/lib/pack";
import type { ListItem } from "@/lib/types";

const zBody = z.object({ lang: z.enum(LANGS), items: z.array(z.object({ productId: z.number().int().positive(), color: z.string().max(60), size: z.string().max(20), units: z.number().int().min(1).max(9999) })).min(1).max(1000) });
const DAYS = 90;

/** Uzun listeler için bağlantı üretir. Ad, renk ve seri bilgisi tarayıcıdan değil, veritabanından yazılır. */
export async function POST(req: Request) {
  if (!hasDb()) return Response.json({ error: "veritabani" }, { status: 503 });
  const body = zBody.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "gecersiz" }, { status: 400 });
  if (!(await allow("paylas", ipOf(req.headers), 20, 60))) return Response.json({ error: "cok-istek" }, { status: 429 });
  const { lang, items } = body.data, cards = await getCards([...new Set(items.map((i) => i.productId))]), s = await getSettings();
  const list = items.flatMap((i): ListItem[] => {
    const p = cards.find((c) => c.id === i.productId), c = p?.colors.find((x) => x.slug === i.color);
    if (!p || !c) return [];
    const size = p.saleUnit === "adet" ? i.size : "";
    if (p.saleUnit === "adet" && !p.pack.some((x) => x.size === size)) return [];
    return [{ key: itemKey(p.id, c.slug, size), productId: p.id, slug: p.slug, code: p.code, name: p.name, image: c.image, color: c.slug, colorName: c.name, size, saleUnit: p.saleUnit, pack: p.pack, minOrder: p.minOrder, units: Math.max(i.units, lineMin(p)) }];
  });
  if (!list.length) return Response.json({ error: "bos" }, { status: 400 });
  const d = await db(), token = randomBytes(12).toString("base64url");
  await d.insert(orderRequests).values({ token, lang, items: list, expiresAt: new Date(Date.now() + DAYS * 864e5) });
  await d.delete(orderRequests).where(lt(orderRequests.expiresAt, new Date()));
  return Response.json({ url: `${origin()}/${s.langs.includes(lang) ? lang : "tr"}/liste/${token}` });
}
