import { redirect } from "next/navigation";
import { SetupForm } from "@/components/admin/auth-forms";
import { hasUsers } from "@/lib/admin/auth";
import { hasDb } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kurulum" };
export default async function Page() {
  if (!hasDb() || (await hasUsers())) redirect("/admin/giris");
  return <SetupForm />;
}
