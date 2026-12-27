import { ProductList } from "@/components/admin/product-list";
import { Head } from "@/components/admin/shell";
import { ButtonLink } from "@/components/ui/button";
import { can, requireUser } from "@/lib/admin/auth";
import { options, productTable } from "@/lib/admin/queries";
import { getSettings } from "@/lib/catalog";

export const metadata = { title: "Ürünler" };
export default async function Page({ searchParams }: PageProps<"/admin/urunler">) {
  const user = await requireUser(), sp = await searchParams, s = (k: string) => String(sp[k] ?? "").slice(0, 80);
  const q = { q: s("q"), durum: s("durum"), kategori: s("kategori"), stok: s("stok"), sayfa: Math.max(1, Math.min(9999, parseInt(s("sayfa"), 10) || 1)) };
  const [table, opts] = await Promise.all([productTable(q, (await getSettings()).lowStock), options()]);
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title="Ürünler"><ButtonLink kind="quiet" href="/admin/urunler/aktar">Excel ile aktar</ButtonLink>{can(user, "editor") && <ButtonLink href="/admin/urunler/yeni">Ürün ekle</ButtonLink>}</Head><ProductList key={JSON.stringify(q)} {...table} q={q} options={opts} canEdit={can(user, "editor")} /></div>;
}
