import writeXlsxFile from "write-excel-file/node";
import { currentUser } from "@/lib/admin/auth";
import { COLUMNS, exportRows, toCsv } from "@/lib/admin/transfer";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  if (!(await currentUser())) return new Response("Giriş yapın.", { status: 401 });
  const rows = [COLUMNS, ...(await exportRows(await db()))], name = `fhelia-urunler-${new Date().toISOString().slice(0, 10)}`, csv = new URL(req.url).searchParams.get("bicim") === "csv";
  const head = (ext: string, type: string) => ({ "content-type": type, "content-disposition": `attachment; filename="${name}.${ext}"`, "cache-control": "no-store" });
  if (csv) return new Response(toCsv(rows), { headers: head("csv", "text/csv; charset=utf-8") });
  const file = await writeXlsxFile(rows.map((r, i) => r.map((value) => ({ value, type: String, ...(i === 0 && { fontWeight: "bold" as const }) }))), { columns: COLUMNS.map((c) => ({ width: /^(Ad|Açıklama|Kumaş|Yıkama|Renk|Seri)/.test(c) ? 30 : 18 })), stickyRowsCount: 1 }).toBuffer();
  return new Response(new Uint8Array(file), { headers: head("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") });
}
