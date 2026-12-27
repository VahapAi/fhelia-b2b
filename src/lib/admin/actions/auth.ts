"use server";
import { eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { adminSessions, adminUsers, db, hasDb } from "@/lib/db";
import { allow, ipOf } from "@/lib/limits";
import { checkPassword, closeSession, currentUser, hashPassword, openSession, sameSecret } from "../auth";
import type { Result } from "../result";
import { failure, run, UserError } from "../run";
import { email, id, password, zUser, type UserInput } from "../schemas";

const no = (error: string): Result<never> => ({ ok: false, error });
const TRIES = "Çok fazla deneme yapıldı. 15 dakika sonra yeniden deneyin.";

export async function login(input: { email: string; password: string }): Promise<Result> {
  let done = false;
  try {
    if (!hasDb()) return no("Veritabanı henüz bağlı değil.");
    const p = z.object({ email, password: z.string().min(1, "Parolanızı yazın.").max(200) }).safeParse(input);
    if (!p.success) return no(p.error.issues[0].message);
    const ip = ipOf(await headers());
    if (!(await allow("giris-ip", ip, 30, 15)) || !(await allow("giris", `${ip}|${p.data.email}`, 8, 15))) return no(TRIES);
    const [u] = await (await db()).select().from(adminUsers).where(eq(adminUsers.email, p.data.email));
    if (!(await checkPassword(p.data.password, u?.passwordHash)) || !u.active) return no("E-posta ya da parola hatalı.");
    await openSession(u.id);
    done = true;
  } catch (e) { return failure(e); }
  if (done) redirect("/admin");
  return { ok: true, data: null };
}
/** Kopyalarken gelen boşluk, satır sonu, görünmeyen karakter ve tırnak kodu bozmasın. */
const tidy = (v: string) => v.normalize("NFC").replace(/[\u200b-\u200f\u2060\ufeff]/g, "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();
export async function setup(input: { code: string; name: string; email: string; password: string }): Promise<Result> {
  try {
    const secret = process.env.ADMIN_KURULUM_KODU;
    if (!hasDb() || !secret) return no("Kurulum için veritabanı ve kurulum kodu tanımlı olmalı.");
    if (!(await allow("kurulum", ipOf(await headers()), 10, 15))) return no(TRIES);
    const p = z.object({ code: z.string().max(200), name: z.string().trim().min(2, "Adınızı yazın.").max(80), email, password }).safeParse(input);
    if (!p.success) return no(p.error.issues[0].message);
    if (!sameSecret(tidy(p.data.code), tidy(secret))) return no("Kurulum kodu hatalı.");
    const hash = await hashPassword(p.data.password);
    const userId = await (await db()).transaction(async (tx) => {
      // Aynı anda iki kurulum isteği gelirse yalnızca biri hesap açar
      await tx.execute(sql`lock table ${adminUsers} in exclusive mode`);
      const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(adminUsers);
      if (n > 0) throw new UserError("Kurulum daha önce tamamlandı. Giriş yapın.");
      return (await tx.insert(adminUsers).values({ email: p.data.email, name: p.data.name, role: "yonetici", passwordHash: hash }).returning({ id: adminUsers.id }))[0].id;
    });
    await openSession(userId);
  } catch (e) { return failure(e); }
  redirect("/admin");
}
export async function logout() { await closeSession(); redirect("/admin/giris"); }

export async function saveUser(input: UserInput) {
  return run("yonetici", zUser, input, async (u, d, me) => {
    if (!u.id && !u.password) throw new UserError("Yeni kullanıcı için parola yazın.");
    if (u.id === me.id && (u.role !== "yonetici" || !u.active)) throw new UserError("Kendi yönetici yetkinizi kapatamazsınız.");
    const values = { email: u.email, name: u.name, role: u.role, active: u.active, ...(u.password && { passwordHash: await hashPassword(u.password) }) };
    if (!u.id) return (await d.insert(adminUsers).values({ ...values, passwordHash: values.passwordHash! }).returning({ id: adminUsers.id }))[0].id;
    await d.update(adminUsers).set(values).where(eq(adminUsers.id, u.id));
    if ((u.password || !u.active) && u.id !== me.id) await d.delete(adminSessions).where(eq(adminSessions.userId, u.id));
    return u.id;
  });
}
export async function deleteUser(input: number) {
  return run("yonetici", id, input, async (userId, d, me) => {
    if (userId === me.id) throw new UserError("Kendi hesabınızı silemezsiniz.");
    await d.delete(adminUsers).where(eq(adminUsers.id, userId));
  });
}
export async function changePassword(input: { old: string; next: string }) {
  return run("izleyici", z.object({ old: z.string().max(200), next: password }), input, async (p, d) => {
    const me = (await currentUser())!;
    if (!(await allow("parola", String(me.id), 10, 15))) throw new UserError(TRIES);
    const [u] = await d.select().from(adminUsers).where(eq(adminUsers.id, me.id));
    if (!(await checkPassword(p.old, u.passwordHash))) throw new UserError("Şu anki parolanız hatalı.");
    await d.update(adminUsers).set({ passwordHash: await hashPassword(p.next) }).where(eq(adminUsers.id, me.id));
    // Diğer cihazlardaki oturumlar kapanır, bu cihaz açık kalır
    await d.delete(adminSessions).where(eq(adminSessions.userId, me.id));
    await openSession(me.id);
  });
}
