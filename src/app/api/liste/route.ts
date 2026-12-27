import { getCards } from "@/lib/catalog";

/** Sipariş listesindeki ürünlerin güncel hâli. Satıştan kalkan ürün yanıtta yer almaz. */
export async function GET(req: Request) {
  const ids = [...new Set((new URL(req.url).searchParams.get("ids") ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0 && n < 2 ** 31))].slice(0, 300);
  return Response.json(await getCards(ids), { headers: { "cache-control": "no-store" } });
}
