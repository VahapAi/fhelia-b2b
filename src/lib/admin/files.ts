import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import sharp from "sharp";
import { slugify } from "../i18n/config";
import { UserError } from "./run";

/** Görseller Vercel Blob'da durur. Blob bağlı değilse (yalnızca kendi bilgisayarında) .yuklenen klasörüne yazılır. */
const DIR = path.join(process.cwd(), ".yuklenen");
const hasBlob = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export async function storeImage(file: File) {
  if (file.size > 4.4 * 1024 * 1024) throw new UserError(`${file.name}: dosya çok büyük.`);
  let out;
  try {
    // Dosya adına ya da türüne güvenilmez: içerik gerçekten görselse açılır ve yeniden yazılır. Konum gibi gizli bilgiler de böylece silinir.
    const img = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000, failOn: "error" });
    if (!["jpeg", "png", "webp", "avif", "heif", "gif"].includes((await img.metadata()).format ?? "")) throw new Error("tür");
    out = await img.rotate().resize({ width: 2400, height: 3000, fit: "inside", withoutEnlargement: true }).webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
  } catch { throw new UserError(`${file.name}: görsel açılamadı. JPG, PNG, WebP ya da AVIF yükleyin.`); }
  const name = `${slugify(file.name.replace(/\.[^.]+$/, "")).slice(0, 60) || "gorsel"}-${randomBytes(5).toString("hex")}.webp`;
  let url: string;
  if (hasBlob()) url = (await put(`gorsel/${name}`, out.data, { access: "public", contentType: "image/webp", cacheControlMaxAge: 31536000 })).url;
  else if (process.env.VERCEL) throw new UserError("Görsel deposu bağlı değil. Vercel'de Blob deposunu projeye bağlayın.");
  else { await mkdir(DIR, { recursive: true }); await writeFile(path.join(DIR, name), out.data); url = `/medya/${name}`; }
  return { url, name: file.name.slice(0, 200), width: out.info.width, height: out.info.height, size: out.info.size };
}
export async function removeFile(url: string) {
  if (url.startsWith("https://")) await del(url);
  else if (/^\/medya\/[\w-]+\.webp$/.test(url)) await unlink(path.join(DIR, path.basename(url))).catch(() => {});
}
export const localFile = (name: string) => (/^[\w-]+\.webp$/.test(name) ? readFile(path.join(DIR, name)).catch(() => null) : null);
