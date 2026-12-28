import { getCards } from "@/lib/catalog";
import { allowLocal, ipOf } from "@/lib/limits";

/** Sipariş listesindeki ürünlerin güncel hâli. Satıştan kalkan ürün yanıtta yer almaz. */
export async function GET(req: Request) {
  if (!allowLocal(`liste|${ipOf(req.headers)}`, 60, 60)) return Response.json({ error: "cok-istek" }, { status: 429 });
  const ids = [...new Set((new URL(req.url).searchParams.get("ids") ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0 && n < 2 ** 31))].slice(0, 300);
  return Response.json(await getCards(ids), { headers: { "cache-control": "no-store" } });
}
