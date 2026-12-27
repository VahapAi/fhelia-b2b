import { ProductList } from "@/components/admin/product-list";
import { Head } from "@/components/admin/shell";
import { TranslateBar } from "@/components/admin/translate-bar";
import { ButtonLink } from "@/components/admin/button";
import { Icon } from "@/components/ui/icons";
import { can, requireUser } from "@/lib/admin/auth";
import { pendingCount } from "@/lib/admin/auto-translate";
import { options, productTable } from "@/lib/admin/queries";
import { getSettings } from "@/lib/catalog";

export const metadata = { title: "Ürünler" };
export default async function Page({ searchParams }: PageProps<"/admin/urunler">) {
  const user = await requireUser(), sp = await searchParams, s = (k: string) => String(sp[k] ?? "").slice(0, 80);
  const q = { q: s("q"), durum: s("durum"), kategori: s("kategori"), stok: s("stok"), sayfa: Math.max(1, Math.min(9999, parseInt(s("sayfa"), 10) || 1)) };
  const editor = can(user, "editor"), [table, opts, left] = await Promise.all([productTable(q, await getSettings()), options(), editor ? pendingCount() : 0]);
  return <div className="page"><Head title="Ürünler"><ButtonLink kind="quiet" href="/admin/urunler/aktar">Excel ile aktar</ButtonLink>{can(user, "editor") && <ButtonLink href="/admin/urunler/yeni"><Icon name="plus" className="size-4" />Ürün ekle</ButtonLink>}</Head>{editor && <TranslateBar count={left} />}<ProductList key={JSON.stringify(q)} {...table} q={q} options={opts} canEdit={can(user, "editor")} /></div>;
}
