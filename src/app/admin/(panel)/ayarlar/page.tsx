import { SettingsForm } from "@/components/admin/other-forms";
import { Head } from "@/components/admin/shell";
import { requireUser } from "@/lib/admin/auth";
import { getSettings } from "@/lib/catalog";

export const metadata = { title: "Ayarlar" };
export default async function Page() {
  await requireUser("yonetici");
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title="Ayarlar" /><SettingsForm initial={await getSettings()} /></div>;
}
