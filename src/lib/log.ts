/** Veritabanı hatasının kodu (varsa) */
export const pgCode = (e: unknown): string | undefined => { const x = e as { code?: string; cause?: unknown }; return typeof x?.code === "string" && /^\d{5}$/.test(x.code) ? x.code : x?.cause ? pgCode(x.cause) : undefined; };
/** Günlüğe hatanın kendisi yazılır; sorgunun değerleri (müşteri adı, telefon, parola özeti) yazılmaz. */
export function logError(what: string, e: unknown) {
  const x = e as { params?: unknown; cause?: unknown } | null, inner = x?.params !== undefined ? x.cause : e;
  console.error(what, pgCode(e) ?? "", inner instanceof Error ? `${inner.name}: ${inner.message}` : "ayrıntı yok", inner instanceof Error ? (inner.stack ?? "").split("\n").slice(1, 6).join("\n") : "");
}
