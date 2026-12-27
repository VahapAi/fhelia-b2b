import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/* Panelin düğmeleri. Mağazanınki ayrıdır (components/ui/button.tsx). */
const BASE = "inline-flex items-center justify-center gap-2 text-center font-semibold leading-tight whitespace-nowrap transition duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";
const KIND = {
  ink: "bg-ink text-white shadow-sm hover:bg-black", line: "border border-ink/30 bg-white hover:border-ink hover:bg-fill", quiet: "border border-line bg-white shadow-xs hover:border-ink/25 hover:bg-fill",
  danger: "border border-danger/25 bg-white text-danger shadow-xs hover:border-danger hover:bg-danger hover:text-white", text: "text-soft hover:text-ink",
};
const SIZE = { s: "min-h-9 rounded-lg px-3 py-1.5 text-[0.8125rem]", m: "min-h-10 rounded-lg px-4 py-2 text-sm", l: "min-h-12 rounded-xl px-6 py-3 text-[0.9375rem]" };
type Look = { kind?: keyof typeof KIND; size?: keyof typeof SIZE; className?: string; children?: ReactNode };
const look = ({ kind = "ink", size = "m", className = "" }: Look) => `${BASE} ${KIND[kind]} ${kind === "text" ? "min-h-9 rounded-lg px-2 text-[0.8125rem]" : SIZE[size]} ${className}`;

export const Button = ({ kind, size, className, ...p }: Look & ComponentProps<"button">) => <button type="button" {...p} className={look({ kind, size, className })} />;
export const ButtonLink = ({ kind, size, className, ...p }: Look & ComponentProps<typeof Link>) => <Link {...p} className={look({ kind, size, className })} />;
export const ButtonA = ({ kind, size, className, ...p }: Look & ComponentProps<"a">) => <a {...p} className={look({ kind, size, className })} />;
