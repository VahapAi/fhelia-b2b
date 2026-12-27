import { ImportForm } from "@/components/admin/import-form";
import { Head } from "@/components/admin/shell";
import { Panel } from "@/components/admin/ui";
import { ButtonA } from "@/components/admin/button";
import { can, requireUser } from "@/lib/admin/auth";

export const metadata = { title: "Excel ile aktar" };
export default async function Page() {
  const user = await requireUser();
  return <div className="page"><Head title="Excel ile aktar" back="/admin/urunler" /><div className="grid grid-cols-1 items-start gap-4 lg:gap-5 lg:grid-cols-2">
    <Panel icon="sheet" title="Dışa aktar"><p className="mb-4 text-sm text-soft">Tüm ürünler, dört dildeki metinleri ve stoklarıyla iner. Bu dosyayı düzenleyip aynı biçimde geri yükleyebilirsiniz.</p><div className="flex flex-wrap gap-2"><ButtonA href="/admin/disa-aktar" download>Excel indir</ButtonA><ButtonA kind="quiet" href="/admin/disa-aktar?bicim=csv" download>CSV indir</ButtonA></div>
      <dl className="mt-6 space-y-2 border-t border-line pt-4 text-xs text-soft">{[["Kategori", "kadin/gomlek"], ["Seri / Bedenler", "S:1; M:2; L:1"], ["Renk ve Stok", "siyah:20; beyaz:10"], ["Koleksiyonlar", "yeni-sezon; gunluk-giyim"], ["Görseller", "Dosyayla gelmez, ürün sayfasından yüklenir."]].map(([k, v]) => <div key={k} className="grid grid-cols-[8rem_1fr]"><dt className="font-semibold text-ink">{k}</dt><dd>{v}</dd></div>)}</dl></Panel>
    {can(user, "editor") && <ImportForm />}</div></div>;
}
