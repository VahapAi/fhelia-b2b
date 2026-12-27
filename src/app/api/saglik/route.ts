import { sql } from "drizzle-orm";
import { db, hasDb } from "@/lib/db";

export const dynamic = "force-dynamic";
/** Yayın sonrası denetim: site ayakta mı, veritabanına ulaşılıyor mu? */
export async function GET() {
  if (!hasDb()) return Response.json({ site: "calisiyor", veritabani: "bagli-degil" });
  try {
    await (await db()).execute(sql`select 1`);
    return Response.json({ site: "calisiyor", veritabani: "calisiyor" });
  } catch (error) {
    console.error("Veritabanı denetimi başarısız", error);
    return Response.json({ site: "calisiyor", veritabani: "hata" }, { status: 503 });
  }
}
