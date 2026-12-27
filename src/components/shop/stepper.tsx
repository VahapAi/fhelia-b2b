"use client";
import { useState } from "react";
import { Icon } from "@/components/ui/icons";
import { useShop } from "./context";

export function Stepper({ value, min, onChange, label, small, disabled }: { value: number; min: number; onChange: (n: number) => void; label: string; small?: boolean; disabled?: boolean }) {
  const { t } = useShop();
  const [draft, setDraft] = useState<string | null>(null);
  const box = small ? "size-9" : "size-11";
  const commit = () => { if (draft !== null) { onChange(Math.min(9999, Math.max(min, parseInt(draft, 10) || min))); setDraft(null); } };
  return (
    <div className="inline-flex items-center border border-line bg-white" role="group" aria-label={label}>
      <button type="button" className={`grid ${box} place-items-center disabled:opacity-30`} aria-label={t.decrease} disabled={disabled || value <= min} onClick={() => onChange(value - 1)}><Icon name="minus" className="size-4" /></button>
      <input inputMode="numeric" aria-label={label} disabled={disabled} value={draft ?? value} onFocus={(e) => e.target.select()} onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 4))} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") commit(); }} className={`${small ? "h-9 w-10 text-sm" : "h-11 w-12"} bg-transparent text-center font-semibold tabular-nums disabled:text-soft ${value ? "" : "text-soft"}`} />
      <button type="button" className={`grid ${box} place-items-center disabled:opacity-30`} aria-label={t.increase} disabled={disabled} onClick={() => onChange(Math.min(9999, value + 1))}><Icon name="plus" className="size-4" /></button>
    </div>
  );
}
