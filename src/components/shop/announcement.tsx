"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useShop } from "./context";

export function Announcement({ items }: { items: { text: string; href: string }[] }) {
  const { t, href } = useShop(), [i, setI] = useState(0), [stop, setStop] = useState(false), n = items.length;
  useEffect(() => {
    if (n < 2 || stop || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setI((x) => (x + 1) % n), 5000);
    return () => clearInterval(timer);
  }, [n, stop]);
  if (!n) return null;
  return (
    <section aria-label={t.announcement} className="on-dark bg-ink text-paper" onMouseEnter={() => setStop(true)} onMouseLeave={() => setStop(false)} onFocus={() => setStop(true)} onBlur={() => setStop(false)}>
      <ul className="grid px-gutter text-center text-xs">
        {items.map((a, k) => <li key={k} inert={k !== i % n} className={`col-start-1 row-start-1 flex min-h-9 items-center justify-center py-1.5 transition-opacity duration-500 ${k === i % n ? "" : "opacity-0"}`}>{a.href ? <Link href={href(a.href)} className="underline-offset-4 hover:underline">{a.text}</Link> : a.text}</li>)}
      </ul>
    </section>
  );
}
