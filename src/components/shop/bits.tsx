import Link from "next/link";
import { pick, to, type Lang, type L10n } from "@/lib/i18n/config";
import { dict, type Dict } from "@/lib/i18n/dict";
import type { Stock } from "@/lib/types";

const TONE: Record<Stock, string> = { stokta: "text-good", sinirli: "text-warn", sor: "text-soft", uretim: "text-soft", tukendi: "text-danger" };
/** "Çok renkli" tek renkle anlatılamaz, dilimli gösterilir */
const PARTS: Record<string, string> = { siyah: "#24272a", beyaz: "#f1f0ec", bordo: "#66303a", lacivert: "#29364f", kahverengi: "#5e4033", pembe: "#eda3b8", antrasit: "#474a4e" };
/** Çoklu paketlerin (ör. bordo-lacivert-kahverengi) kutucuğu paketteki renklere bölünür. */
export const swatch = (slug: string, hex?: string) => {
  if (slug === "cok-renkli") return "conic-gradient(#f1f0ec 0 25%, #29364f 0 50%, #24272a 0 75%, #eda3b8 0)";
  const parts = slug.split("-").map((p) => PARTS[p]);
  return parts.length > 1 && parts.every(Boolean) ? `conic-gradient(${parts.map((c, i) => `${c} 0 ${((i + 1) * 100) / parts.length}%`).join(", ")})` : hex;
};
export const StockText = ({ stock, t, className = "" }: { stock: Stock; t: Dict; className?: string }) => (
  <span className={`inline-flex items-center gap-1.5 ${TONE[stock]} ${className}`}><i className="size-1.5 rounded-full bg-current" aria-hidden />{t[`stock_${stock}`]}</span>
);
export function Crumbs({ lang, items }: { lang: Lang; items: { name: string; href?: string }[] }) {
  const t = dict(lang);
  return (
    <nav aria-label={t.breadcrumb} className="text-xs text-soft">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {[{ name: t.home, href: "/" }, ...items].map((c, i) => (
          <li key={i} className="flex items-center gap-2">{i > 0 && <span aria-hidden className="text-line">/</span>}{c.href ? <Link href={to(lang, c.href)} className="hover:text-ink hover:underline underline-offset-4">{c.name}</Link> : <span aria-current="page" className="text-ink">{c.name}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
export const localized = (v: L10n, lang: Lang) => pick(v, lang);
