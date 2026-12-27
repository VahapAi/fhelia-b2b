import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import type { z } from "zod";
import { TAG } from "../catalog";
import { db, type DB } from "../db";
import type { Role } from "../types";
import { can, currentUser, type User } from "./auth";
import type { Result } from "./result";

/** Kullanıcıya olduğu gibi gösterilecek hata */
export class UserError extends Error {}
const pgCode = (e: unknown): string | undefined => { const x = e as { code?: string; cause?: unknown }; return typeof x?.code === "string" && /^\d{5}$/.test(x.code) ? x.code : x?.cause ? pgCode(x.cause) : undefined; };
export const failure = (e: unknown): { ok: false; error: string } => {
  if (e instanceof UserError) return { ok: false, error: e.message };
  const code = pgCode(e);
  if (code === "23505") return { ok: false, error: "Aynı kod ya da adres başka bir kayıtta kullanılıyor." };
  if (code === "23503") return { ok: false, error: "Bu kayıt başka yerde kullanıldığı için işlem yapılamadı." };
  console.error("Panel işlemi başarısız", e);
  return { ok: false, error: "İşlem tamamlanamadı. Biraz sonra yeniden deneyin." };
};

/** Paneldeki her yazma işlemi buradan geçer: oturum, yetki ve veri denetimi tek yerdedir. */
export async function run<S extends z.ZodType, R>(role: Role, schema: S, input: unknown, fn: (data: z.output<S>, d: DB, user: User) => Promise<R>): Promise<Result<R>> {
  try {
    const user = await currentUser();
    if (!user) return { ok: false, error: "Oturumunuz kapandı. Yeniden giriş yapın." };
    if (!can(user, role)) return { ok: false, error: "Bu işlem için yetkiniz yok." };
    const p = schema.safeParse(input);
    if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? "Bilgiler eksik ya da hatalı." };
    return { ok: true, data: await fn(p.data, await db(), user) };
  } catch (e) { return failure(e); }
}
/** Sitedeki kayıtlı sayfaları yeniler. Yayındaki içeriği değiştiren her işlemin sonunda çağrılır. */
export function refresh() { updateTag(TAG); revalidatePath("/", "layout"); }
