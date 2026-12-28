import type { ReactNode } from "react";
import { Icon, TgIcon, WaIcon } from "@/components/ui/icons";
import { mapLinks, showPhone } from "@/lib/contact";
import { pick, type Lang } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import type { Settings } from "@/lib/types";
import { TgLink, WaLink } from "./context";
import { AddressLines, socials } from "./footer";

/** Instagram adresinden kullanıcı adı: …/fhelia.giyim/ → @fhelia.giyim */
const handle = (url: string) => { const name = new URL(url).pathname.split("/").filter(Boolean)[0]?.replace(/^@/, ""); return name ? `@${name}` : ""; };

export function ContactDetails({ lang, settings: s }: { lang: Lang; settings: Settings }) {
  const t = dict(lang), address = pick(s.address, lang), [hours, ...hoursNote] = pick(s.hours, lang).split("\n"), social = socials(s).filter(([n]) => n !== "Telegram");
  const map = mapLinks({ address: s.address.tr || address, mapUrl: s.mapUrl, lang }), big = "text-lg font-semibold underline-offset-4", link = `${big} hover:underline`;
  const rows: [string, ReactNode, string?][] = [];
  if (s.whatsapp) rows.push([t.wa, <WaLink key="w" where="contact" className={link}><bdi dir="ltr">{showPhone(s.whatsapp)}</bdi></WaLink>, t.waNote]);
  if (s.phone) rows.push([t.phone, <a key="p" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className={link}><bdi dir="ltr">{s.phone}</bdi></a>]);
  if (s.email) rows.push([t.email, <a key="e" href={`mailto:${s.email}`} className={`${link} break-all`}><bdi>{s.email}</bdi></a>, t.emailNote]);
  if (hours) rows.push([t.hours, <span key="h" className={big}>{hours}</span>, hoursNote.join("\n")]);
  if (address) rows.push([t.address, <address key="a" className="leading-relaxed not-italic"><AddressLines text={address} /></address>]);
  if (social.length) rows.push([t.social, <span key="s" className="flex flex-wrap gap-x-6 gap-y-1">{social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener" className={link}>{n === "Instagram" ? <><span className="sr-only">Instagram: </span><bdi>{handle(u) || n}</bdi></> : n}</a>)}</span>]);
  return (
    <div className="mt-8 grid gap-x-12 gap-y-8 lg:mt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        {rows.length ? <dl className="divide-y divide-line border-y border-line">{rows.map(([k, v, note]) => <div key={k} className="grid gap-x-4 gap-y-1 py-4.5 sm:grid-cols-[9rem_1fr]"><dt className="text-sm text-soft sm:pt-0.5">{k}</dt><dd>{v}{note && <p className="mt-0.5 text-sm whitespace-pre-line text-soft">{note}</p>}</dd></div>)}</dl> : <p className="text-soft">{t.contactSoon}</p>}
        <div className="mt-6 flex flex-wrap gap-3"><WaLink where="contact" className="inline-flex min-h-13 items-center gap-2 bg-wa px-7 font-semibold hover:bg-wa-dark"><WaIcon />{t.waWrite}</WaLink>{s.telegram && <TgLink className="inline-flex min-h-13 items-center gap-2 border border-ink px-7 font-semibold hover:bg-ink hover:text-paper"><TgIcon />Telegram</TgLink>}</div>
      </div>
      {map.frame && <div className="flex flex-col">
        <iframe src={map.frame} title={`${s.name}, ${t.mapTitle}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen className="block h-88 w-full border-0 bg-fill lg:h-auto lg:min-h-120 lg:flex-1" />
        <a href={map.open} target="_blank" rel="noopener" className="mt-3 inline-flex min-h-11 items-center gap-2 self-start font-semibold underline-offset-4 hover:underline">{t.map}<Icon name="external" className="size-4" /></a>
      </div>}
    </div>
  );
}
