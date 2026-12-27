import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { STATUS_TONE } from "@/components/admin/labels";
import { ProductForm } from "@/components/admin/product-form";
import { Head } from "@/components/admin/shell";
import { Badge } from "@/components/admin/ui";
import { can, requireUser } from "@/lib/admin/auth";
import { options } from "@/lib/admin/queries";
import type { ProductInput } from "@/lib/admin/schemas";
import * as s from "@/lib/db";

export const metadata = { title: "Ürün" };
const EMPTY: ProductInput = { code: "", slug: "", categoryId: 0, status: "taslak", season: "dort-mevsim", name: {}, description: {}, fabric: {}, care: {}, seoTitle: {}, seoDescription: {}, keywords: "", saleUnit: "adet", pack: [], minOrder: 1, madeToOrder: false, newMode: "oto", bestSeller: false, colors: [], images: [], collectionIds: [] };
async function load(id: number): Promise<ProductInput | null> {
  const d = await s.db(), [p] = await d.select().from(s.products).where(eq(s.products.id, id));
  if (!p) return null;
  const [colors, images, cols] = await Promise.all([d.select({ colorId: s.productColors.colorId, stock: s.productColors.stock, soldOutSizes: s.productColors.soldOutSizes }).from(s.productColors).where(eq(s.productColors.productId, id)).orderBy(asc(s.productColors.position), asc(s.productColors.id)), d.select({ url: s.productImages.url, colorId: s.productImages.colorId }).from(s.productImages).where(eq(s.productImages.productId, id)).orderBy(asc(s.productImages.position), asc(s.productImages.id)), d.select({ id: s.collectionProducts.collectionId }).from(s.collectionProducts).where(eq(s.collectionProducts.productId, id))]);
  return { id, code: p.code, slug: p.slug, categoryId: p.categoryId, status: p.status, season: p.season, name: p.name, description: p.description, fabric: p.fabric, care: p.care, seoTitle: p.seoTitle, seoDescription: p.seoDescription, keywords: p.keywords, saleUnit: p.saleUnit, pack: p.pack, minOrder: p.minOrder, madeToOrder: p.madeToOrder, newMode: p.newMode, bestSeller: p.bestSeller, colors: colors.map((c) => ({ ...c, was: c.stock })), images, collectionIds: cols.map((c) => c.id) };
}
export default async function Page({ params }: PageProps<"/admin/urunler/[id]">) {
  const user = await requireUser(), { id } = await params, fresh = id === "yeni";
  if (!fresh && !/^\d{1,9}$/.test(id)) notFound();
  const [p, opts] = await Promise.all([fresh ? EMPTY : load(Number(id)), options()]);
  if (!p) notFound();
  return <div className="page"><Head title={p.name.tr || "Yeni ürün"} text={p.code || "Ad, model kodu, kategori ve en az bir beden gerekli."} badge={p.id && <Badge dot tone={STATUS_TONE[p.status]}>{{ yayinda: "Yayında", taslak: "Taslak", arsiv: "Arşiv" }[p.status]}</Badge>} back="/admin/urunler" /><ProductForm key={id} initial={p} options={opts} canEdit={can(user, "editor")} /></div>;
}
