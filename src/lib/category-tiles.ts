import type { CategoryTile } from "@/components/shop/category-strip";
import { getCards, getIndex } from "./catalog";
import { pick, to, type Lang } from "./i18n/config";
import type { Category } from "./types";

/** Kategori şeridinin kartları. Görseli olmayan kategoride en yeni ürünün fotoğrafı kullanılır; ürünsüz kategori gösterilmez. */
export async function categoryTiles(cats: { cat: Category; group?: Category }[], lang: Lang, current?: string): Promise<CategoryTile[]> {
  const shown = cats.filter(({ cat }) => cat.count > 0), index = (await getIndex()).toSorted((a, b) => b.at - a.at);
  const first = shown.map(({ cat }) => (cat.image ? undefined : index.find((r) => `${r.path.join("/")}/`.startsWith(`${cat.path}/`))?.id));
  const cards = new Map((await getCards([...new Set(first.filter((id) => id !== undefined))])).map((c) => [c.id, c.images[0] ?? ""]));
  const tiles = shown.map(({ cat, group }, i) => ({ href: to(lang, `/kategori/${cat.path}`), name: pick(cat.name, lang), group: group && pick(group.name, lang), image: cat.image || cards.get(first[i]!) || "", current: cat.path === current }));
  // Açık olan kategori şeridin başında durur
  const at = Math.max(0, tiles.findIndex((x) => x.current));
  return [...tiles.slice(at), ...tiles.slice(0, at)];
}
