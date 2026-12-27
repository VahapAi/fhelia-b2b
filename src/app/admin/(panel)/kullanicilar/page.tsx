import { asc } from "drizzle-orm";
import { Users } from "@/components/admin/other-forms";
import { Head } from "@/components/admin/shell";
import { requireUser } from "@/lib/admin/auth";
import { when } from "@/lib/admin/queries";
import { adminUsers, db } from "@/lib/db";

export const metadata = { title: "Kullanıcılar" };
export default async function Page() {
  const me = await requireUser("yonetici"), rows = await (await db()).select().from(adminUsers).orderBy(asc(adminUsers.id));
  return <div className="px-4 py-6 lg:px-8 lg:py-8"><Head title="Kullanıcılar" /><Users me={me.id} rows={rows.map((u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, active: u.active, last: when(u.lastLoginAt) }))} /></div>;
}
