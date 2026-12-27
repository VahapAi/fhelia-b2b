import { can, currentUser } from "@/lib/admin/auth";
import { storeImage } from "@/lib/admin/files";
import { failure } from "@/lib/admin/run";
import { db, media } from "@/lib/db";

export const maxDuration = 60;
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user || !can(user, "editor")) return Response.json({ ok: false, error: "Görsel yüklemek için yetkiniz yok." }, { status: 403 });
  // Başka bir siteden gönderilen form kabul edilmez
  const from = req.headers.get("origin");
  if (!from || new URL(from).host !== req.headers.get("host")) return Response.json({ ok: false, error: "Geçersiz istek." }, { status: 403 });
  try {
    const file = (await req.formData()).get("dosya");
    if (!(file instanceof File)) return Response.json({ ok: false, error: "Dosya seçilmedi." }, { status: 400 });
    const [row] = await (await db()).insert(media).values(await storeImage(file)).returning();
    return Response.json({ ok: true, data: row });
  } catch (e) { return Response.json(failure(e), { status: 400 }); }
}
