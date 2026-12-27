import { SettingsForm } from "@/components/admin/other-forms";
import { Head } from "@/components/admin/shell";
import { requireUser } from "@/lib/admin/auth";
import { getSettings } from "@/lib/catalog";

export const metadata = { title: "Ayarlar" };
export default async function Page() {
  await requireUser("yonetici");
  return <div className="page"><Head title="Ayarlar" text="Değişiklikler kaydedince tüm sitede geçerli olur." /><SettingsForm initial={await getSettings()} /></div>;
}
