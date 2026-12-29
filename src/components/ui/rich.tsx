import type { ReactNode } from "react";
import { to, type Lang } from "@/lib/i18n/config";

/** Güvenli, küçük metin biçimi: ## başlık, ### alt başlık, - madde, **kalın**, [yazı](bağlantı). HTML çalıştırılmaz. */
export function inline(text: string, lang: Lang): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    const b = /^\*\*([^*]+)\*\*$/.exec(part), a = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (b) return <strong key={i} className="font-semibold">{b[1]}</strong>;
    if (a && /^(\/(?!\/)|https:\/\/|mailto:|tel:)/.test(a[2])) return <a key={i} href={to(lang, a[2])} className="underline underline-offset-4">{a[1]}</a>;
    return a ? a[1] : part;
  });
}
export function Rich({ text, lang }: { text: string; lang: Lang }) {
  return (
    <div className="space-y-4 leading-relaxed text-ink/85">
      {text.split(/\n\s*\n|\n(?=###? )|(?<=^###? .*)\n/m).map((block, i) => {
        const b = block.trim();
        if (!b) return null;
        if (b.startsWith("## ")) return <h2 key={i} className="pt-5 text-xl font-semibold tracking-tight text-ink">{inline(b.slice(3), lang)}</h2>;
        if (b.startsWith("### ")) return <h3 key={i} className="pt-2 font-semibold text-ink">{inline(b.slice(4), lang)}</h3>;
        if (b.split("\n").every((l) => l.startsWith("- "))) return <ul key={i} className="list-disc space-y-1.5 ps-5">{b.split("\n").map((l, k) => <li key={k}>{inline(l.slice(2), lang)}</li>)}</ul>;
        return <p key={i}>{b.split("\n").map((l, k) => <span key={k}>{k > 0 && <br />}{inline(l, lang)}</span>)}</p>;
      })}
    </div>
  );
}
