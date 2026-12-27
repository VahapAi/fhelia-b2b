/** Sunucu ve tarayıcı bileşenlerinin ortak kullandığı değerler */
export const STATUS_TONE: Record<string, "good" | "warn" | "plain"> = { yayinda: "good", taslak: "warn", arsiv: "plain" };
export const SEG = "flex shrink-0 gap-0.5 rounded-lg bg-fill p-1";
export const SEG_ITEM = "grid min-h-8 place-items-center rounded-md px-3 text-xs font-semibold text-soft transition hover:text-ink aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm aria-[current]:bg-white aria-[current]:text-ink aria-[current]:shadow-sm";
export const THUMB = "relative shrink-0 overflow-hidden rounded-lg bg-fill";
export const KILL = "grid size-9 shrink-0 place-items-center rounded-lg text-soft transition hover:bg-danger/10 hover:text-danger";
export const STAGE_TONE = { aday: "accent", aktif: "good", pasif: "plain" } as const;
export const ORDER_TONE = { yeni: "accent", onaylandi: "warn", hazirlaniyor: "warn", kargoda: "warn", teslim: "good", iptal: "plain" } as const;
