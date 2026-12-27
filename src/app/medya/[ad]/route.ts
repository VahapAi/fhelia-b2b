import { localFile } from "@/lib/admin/files";

/** Kendi bilgisayarında yüklenen görseller. Canlı sitede görseller Vercel Blob'dan gelir. */
export async function GET(_: Request, { params }: RouteContext<"/medya/[ad]">) {
  const file = await localFile((await params).ad);
  return file ? new Response(new Uint8Array(file), { headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable" } }) : new Response(null, { status: 404 });
}
