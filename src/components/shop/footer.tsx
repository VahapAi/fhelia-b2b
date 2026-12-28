import Link from "next/link";
import { pick, to, type Lang } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import type { SiteDoc } from "@/lib/site/doc";
import type { Settings } from "@/lib/types";
import { ConsentLink } from "./consent";
import { WaLink } from "./context";
import { Logo } from "@/components/ui/brand";

export const socials = (s: Settings) => [["Instagram", s.social.instagram], ["Facebook", s.social.facebook], ["TikTok", s.social.tiktok], ["YouTube", s.social.youtube], ["LinkedIn", s.social.linkedin], ["Telegram", s.telegram]].filter((x): x is [string, string] => !!x[1]);

/** Latin harfli adres Arapça sayfada da soldan sağa okunur */
export const AddressLines = ({ text }: { text: string }) => text.split("\n").map((l, i) => <span key={i} className="block"><bdi>{l}</bdi></span>);

export function Footer({ lang, footer, settings: s }: { lang: Lang; footer: SiteDoc["footer"]; settings: Settings }) {
  const t = dict(lang), link = "inline-block py-1.5 text-sm text-paper/70 underline-offset-4 hover:text-paper hover:underline", social = socials(s), agency = pick(footer.agency, lang);
  return (
    <footer className="on-dark mt-24 bg-ink px-gutter pt-14 pb-24 text-paper lg:pb-10">
      <div className="grid gap-x-8 gap-y-10 lg:grid-cols-[1.4fr_3fr]">
        <div>
          {/* Yüklenen logo koyu zeminde okunmayabilir; burada çizim kullanılır */}
          <span className="text-brand-light"><Logo name={s.name} className="h-10" /></span>
          <p className="mt-4 max-w-xs text-sm text-paper/70">{pick(footer.about, lang)}</p>
          <address className="mt-6 space-y-1 text-sm not-italic text-paper/70">
            {s.phone && <p><a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="hover:text-paper"><bdi>{s.phone}</bdi></a></p>}
            {s.email && <p><a href={`mailto:${s.email}`} className="hover:text-paper">{s.email}</a></p>}
            {pick(s.address, lang) && <p className="max-w-xs"><AddressLines text={pick(s.address, lang)} /></p>}
          </address>
          <WaLink where="footer" className="mt-4 inline-block text-sm font-semibold underline underline-offset-4">{t.waWrite}</WaLink>
          {social.length > 0 && <ul className="mt-5 flex flex-wrap gap-x-5">{social.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener" className={link}>{n}</a></li>)}</ul>}
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-4">
          {footer.groups.map((g, i) => (
            <nav key={i} aria-label={pick(g.title, lang)}><h2 className="mb-2 text-sm">{pick(g.title, lang)}</h2><ul>{g.links.map((l, k) => <li key={k}><Link href={to(lang, l.href)} prefetch={false} className={link}>{pick(l.label, lang)}</Link></li>)}</ul></nav>
          ))}
        </div>
      </div>
      <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-paper/15 pt-5 text-xs text-paper/60">
        <p>© {new Date().getFullYear()} {s.company.title || s.name}. {t.rights}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-1"><ConsentLink className="underline-offset-4 hover:text-paper hover:underline" />{agency && (footer.agencyHref ? <a href={footer.agencyHref} target="_blank" rel="noopener" className="underline-offset-4 hover:text-paper hover:underline">{agency}</a> : <span>{agency}</span>)}</div>
      </div>
    </footer>
  );
}
