import { and, eq, gt, sql } from "drizzle-orm";
import { Shell } from "@/components/admin/shell";
import { requireUser } from "@/lib/admin/auth";
import { getSettings } from "@/lib/catalog";
import { db, orderRequests } from "@/lib/db";

export const dynamic = "force-dynamic";
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(), [s, [w]] = await Promise.all([getSettings(), (await db()).select({ n: sql<number>`count(*)::int` }).from(orderRequests).where(and(eq(orderRequests.seen, false), gt(orderRequests.expiresAt, new Date())))]);
  return <div className="lg:flex"><Shell name={s.name} user={{ name: user.name, role: user.role }} waiting={w.n} /><main className="min-w-0 flex-1">{children}</main></div>;
}
