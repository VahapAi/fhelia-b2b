import { isLang } from "@/lib/i18n/config";
import { allowLocal, ipOf } from "@/lib/limits";
import { logError } from "@/lib/log";
import { searchAll, searchStart } from "@/lib/search";

/** Anlık arama. Sözcük yoksa panelin açılış içeriği gelir. */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams, q = (p.get("q") ?? "").trim().slice(0, 80), dil = p.get("dil"), lang = isLang(dil) ? dil : "tr";
  if (!allowLocal(`arama|${ipOf(req.headers)}`, 120, 60)) return Response.json({ error: "cok-istek" }, { status: 429 });
  try {
    return Response.json(q ? await searchAll(q, lang) : await searchStart(lang), { headers: { "cache-control": "public, max-age=60, s-maxage=60, stale-while-revalidate=600" } });
  } catch (e) {
    logError("Arama başarısız", e);
    return Response.json({ error: "arama" }, { status: 500 });
  }
}
