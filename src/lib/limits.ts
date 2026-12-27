import "server-only";
import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { db } from "./db";
import { rateLimits } from "./db/schema";

/** Ziyaretçinin IP adresi hiçbir yere yazılmaz; yalnızca gizli anahtarla alınmış özeti kullanılır. */
export const digest = (text: string) => createHmac("sha256", process.env.DATABASE_URL ?? "yerel").update(text).digest("base64url");
export const ipOf = (h: Headers) => h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "yerel";

/** Süre içinde izin verilen deneme sayısı aşıldıysa false döner. Sayaç veritabanında olduğu için tüm sunucularda ortaktır. */
export async function allow(name: string, who: string, max: number, minutes: number) {
  const d = await db(), key = `${name}:${digest(who).slice(0, 32)}`, reset = new Date(Date.now() + minutes * 6e4);
  const [r] = await d.insert(rateLimits).values({ key, count: 1, resetAt: reset }).onConflictDoUpdate({ target: rateLimits.key, set: { count: sql`case when ${rateLimits.resetAt} < now() then 1 else ${rateLimits.count} + 1 end`, resetAt: sql`case when ${rateLimits.resetAt} < now() then excluded.reset_at else ${rateLimits.resetAt} end` } }).returning({ n: rateLimits.count });
  if (r.n === 1) await d.delete(rateLimits).where(lt(rateLimits.resetAt, new Date(Date.now() - 864e5)));
  return r.n <= max;
}
/** Sayaç gibi sık çağrılan uçlar için süreç içi, hafif sınır */
const seen = new Map<string, { n: number; until: number }>();
export function allowLocal(who: string, max: number, seconds: number) {
  const now = Date.now(), e = seen.get(who);
  if (seen.size > 5000) for (const [k, v] of seen) if (v.until < now) seen.delete(k);
  if (!e || e.until < now) { seen.set(who, { n: 1, until: now + seconds * 1000 }); return true; }
  return ++e.n <= max;
}
