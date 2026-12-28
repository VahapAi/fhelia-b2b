import { getCards, getIndex, searchIds } from "@/lib/catalog";
import { allowLocal, ipOf } from "@/lib/limits";
import { logError } from "@/lib/log";
import { sortRows } from "@/lib/filters";

/** Anlık arama. Boş aramada en yeni ürünler gelir. */
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (!allowLocal(`arama|${ipOf(req.headers)}`, 120, 60)) return Response.json({ error: "cok-istek" }, { status: 429 });
  try {
    const cards = await getCards(q ? await searchIds(q, 8) : sortRows(await getIndex(), "yeni", "tr").slice(0, 5).map((r) => r.id));
    return Response.json(cards.map(({ id, slug, code, name, category, images }) => ({ id, slug, code, name, category, image: images[0] ?? "" })), { headers: { "cache-control": "public, max-age=60, s-maxage=60" } });
  } catch (e) {
    logError("Arama başarısız", e);
    return Response.json({ error: "arama" }, { status: 500 });
  }
}
