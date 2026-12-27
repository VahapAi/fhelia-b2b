import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { adminSessions, adminUsers, db, hasDb } from "../db";
import type { Role } from "../types";

const COOKIE = "panel", DAYS = 14, COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const derive = (password: string, salt: Buffer) => new Promise<Buffer>((ok, no) => scrypt(password.normalize("NFKC"), salt, 32, COST, (e, k) => (e ? no(e) : ok(k))));
export async function hashPassword(password: string) { const salt = randomBytes(16); return `${salt.toString("base64url")}.${(await derive(password, salt)).toString("base64url")}`; }
export async function checkPassword(password: string, stored: string | undefined) {
  // Kayıtlı olmayan e-postada da aynı hesap yapılır; yanıt süresi hesabın varlığını ele vermez
  const [salt, key] = (stored ?? `${"A".repeat(22)}.${"A".repeat(43)}`).split(".").map((v) => Buffer.from(v, "base64url"));
  return timingSafeEqual(await derive(password, salt), key) && !!stored;
}
export const sha = (v: string) => createHash("sha256").update(v).digest("base64url");
export const sameSecret = (a: string, b: string) => timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));

export type User = { id: number; email: string; name: string; role: Role };
const LEVEL: Record<Role, number> = { izleyici: 0, editor: 1, yonetici: 2 };
export const can = (user: { role: Role }, role: Role) => LEVEL[user.role] >= LEVEL[role];

export async function openSession(userId: number) {
  const d = await db(), token = randomBytes(32).toString("base64url"), expires = new Date(Date.now() + DAYS * 864e5);
  await d.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date()));
  await d.insert(adminSessions).values({ id: sha(token), userId, expiresAt: expires });
  await d.update(adminUsers).set({ lastLoginAt: new Date() }).where(eq(adminUsers.id, userId));
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires });
}
export async function closeSession() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await (await db()).delete(adminSessions).where(eq(adminSessions.id, sha(token)));
  jar.delete(COOKIE);
}
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !hasDb()) return null;
  const [u] = await (await db()).select({ id: adminUsers.id, email: adminUsers.email, name: adminUsers.name, role: adminUsers.role }).from(adminSessions).innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
    .where(and(eq(adminSessions.id, sha(token)), gt(adminSessions.expiresAt, new Date()), eq(adminUsers.active, true)));
  return u ?? null;
});
/** Panel sayfalarının ilk satırı. Yetkisi yetmeyen kullanıcı özet sayfasına döner. */
export async function requireUser(role: Role = "izleyici"): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/admin/giris");
  if (!can(user, role)) redirect("/admin?yetki=yok");
  return user;
}
export const hasUsers = async () => (await (await db()).select({ n: sql<number>`count(*)::int` }).from(adminUsers))[0].n > 0;
