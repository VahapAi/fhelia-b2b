import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const BASE = "inline-flex items-center justify-center gap-2 text-center font-semibold leading-tight transition-colors duration-200 disabled:opacity-40";
const KIND = {
  ink: "bg-ink text-paper hover:bg-black/80", line: "border border-ink/80 hover:bg-ink hover:text-paper", quiet: "border border-line bg-white hover:border-ink", wa: "bg-wa text-ink hover:bg-wa-dark",
  text: "underline underline-offset-4 decoration-1 hover:decoration-2", danger: "border border-danger/40 text-danger hover:bg-danger hover:text-white",
};
const SIZE = { s: "min-h-9 px-3 py-1.5 text-xs", m: "min-h-11 px-5 py-2.5 text-sm", l: "min-h-13 px-7 py-3 text-[0.9375rem]", none: "" };
export type Look = { kind?: keyof typeof KIND; size?: keyof typeof SIZE; className?: string; children?: ReactNode };
export const look = ({ kind = "ink", size = "m", className = "" }: Look) => `${BASE} ${KIND[kind]} ${kind === "text" ? "min-h-0 text-sm" : SIZE[size]} ${className}`;

export const Button = ({ kind, size, className, ...p }: Look & ComponentProps<"button">) => <button type="button" {...p} className={look({ kind, size, className })} />;
export const ButtonLink = ({ kind, size, className, ...p }: Look & ComponentProps<typeof Link>) => <Link {...p} className={look({ kind, size, className })} />;
export const ButtonA = ({ kind, size, className, ...p }: Look & ComponentProps<"a">) => <a {...p} className={look({ kind, size, className })} />;
