import { PasswordForm } from "@/components/admin/auth-forms";
import { Head } from "@/components/admin/shell";
import { requireUser } from "@/lib/admin/auth";

export const metadata = { title: "Hesabım" };
export default async function Page() {
  const user = await requireUser();
  return <div className="page"><Head title={user.name} text={user.email} /><PasswordForm /></div>;
}
