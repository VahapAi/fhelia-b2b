import type { ReactNode } from "react";
import { TgIcon, WaIcon } from "@/components/ui/icons";
import { pick, type Lang } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import type { Settings } from "@/lib/types";
import { TgLink, WaLink } from "./context";
import { socials } from "./footer";

export function ContactDetails({ lang, settings: s }: { lang: Lang; settings: Settings }) {
  const t = dict(lang), address = pick(s.address, lang), hours = pick(s.hours, lang), social = socials(s).filter(([n]) => n !== "Telegram"), link = "underline underline-offset-4";
  const rows: [string, ReactNode][] = [
    ...(s.phone ? [[t.phone, <a key="p" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className={link}><bdi>{s.phone}</bdi></a>] as [string, ReactNode]] : []), ...(s.email ? [[t.email, <a key="e" href={`mailto:${s.email}`} className={link}>{s.email}</a>] as [string, ReactNode]] : []),
    ...(address ? [[t.address, <span key="a" className="whitespace-pre-line">{address}{s.mapUrl && <><br /><a href={s.mapUrl} target="_blank" rel="noopener" className={link}>{t.map}</a></>}</span>] as [string, ReactNode]] : []),
    ...(hours ? [[t.hours, <span key="h" className="whitespace-pre-line">{hours}</span>] as [string, ReactNode]] : []), ...(social.length ? [[t.social, <span key="s" className="flex flex-wrap gap-x-4">{social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener" className={link}>{n}</a>)}</span>] as [string, ReactNode]] : []),
  ];
  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-3"><WaLink where="contact" className="inline-flex min-h-13 items-center gap-2 bg-wa px-7 font-semibold hover:bg-wa-dark"><WaIcon />{t.waWrite}</WaLink>{s.telegram && <TgLink className="inline-flex min-h-13 items-center gap-2 border border-ink px-7 font-semibold hover:bg-ink hover:text-paper"><TgIcon />Telegram</TgLink>}</div>
      {rows.length ? <dl className="mt-10 divide-y divide-line border-y border-line">{rows.map(([k, v]) => <div key={k} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]"><dt className="text-soft">{k}</dt><dd>{v}</dd></div>)}</dl> : <p className="mt-8 text-soft">{t.contactSoon}</p>}
    </div>
  );
}
