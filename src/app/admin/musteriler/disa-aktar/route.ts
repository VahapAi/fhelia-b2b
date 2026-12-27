import { asc } from "drizzle-orm";
import writeXlsxFile from "write-excel-file/node";
import { can, currentUser } from "@/lib/admin/auth";
import { dues } from "@/lib/admin/crm";
import { CURRENCIES, SOURCE_NAMES, STAGE_NAMES, today } from "@/lib/crm";
import { customers, db } from "@/lib/db";
import { LANG_NAMES } from "@/lib/i18n/config";

const COLUMNS = ["Müşteri", "Yetkili", "Telefon", "E-posta", "Ülke", "Şehir", "Adres", "Vergi dairesi", "Vergi no", "Durum", "Geldiği yer", "Dil", ...CURRENCIES.map((c) => `Bakiye ${c}`)];
/** Müşteri listesini yalnızca yönetici indirebilir. */
export async function GET() {
  const user = await currentUser();
  if (!user || !can(user, "yonetici")) return new Response("Bu dosyayı yalnızca yönetici indirebilir.", { status: user ? 403 : 401 });
  const d = await db(), [rows, open] = await Promise.all([d.select().from(customers).orderBy(asc(customers.name)), dues(d)]);
  const text = (value: string, bold = false) => ({ value, type: String, ...(bold && { fontWeight: "bold" as const }) });
  const body = rows.map((c) => [...[c.name, c.contact, c.phone, c.email, c.country, c.city, c.address, c.taxOffice, c.taxNo, STAGE_NAMES[c.stage], SOURCE_NAMES[c.source], LANG_NAMES[c.lang]].map((v) => text(v)), ...CURRENCIES.map((cur) => ({ value: (open.find((x) => x.customerId === c.id && x.currency === cur)?.due ?? 0) / 100, type: Number, format: "#,##0.00" }))]);
  const file = await writeXlsxFile([COLUMNS.map((c) => text(c, true)), ...body], { columns: COLUMNS.map((c) => ({ width: /^(Müşteri|Adres)$/.test(c) ? 34 : 18 })), stickyRowsCount: 1 }).toBuffer();
  return new Response(new Uint8Array(file), { headers: { "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "content-disposition": `attachment; filename="fhelia-musteriler-${today()}.xlsx"`, "cache-control": "no-store" } });
}
