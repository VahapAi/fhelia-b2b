import { draftMode } from "next/headers";
import { currentUser } from "@/lib/admin/auth";

/** Taslak görünümü açar ya da kapatır. Açmak için panel oturumu gerekir. */
export async function GET(req: Request) {
  const url = new URL(req.url), draft = await draftMode(), go = (to: string) => new Response(null, { status: 307, headers: { location: to, "cache-control": "no-store" } });
  if (url.searchParams.has("kapat")) { draft.disable(); return go("/tr"); }
  if (!(await currentUser())) return go("/admin/giris");
  draft.enable();
  const to = url.searchParams.get("yol") ?? "/tr";
  return go(/^\/(tr|en|ru|ar)(\/[\w/-]*)?$/.test(to) ? to : "/tr");
}
