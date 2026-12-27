"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, WaIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { fill, LANG_NAMES, type Lang } from "@/lib/i18n/config";
import { track } from "@/lib/track";
import { useShop, WaLink } from "./context";
import { setListOpen, useList } from "./list-store";
import { SearchBox } from "./search";

export type NavCat = { name: string; path: string; count: number; children: NavCat[] };
export type NavItem = { label: string; href: string; mega?: { items: NavCat[]; image: string; all: string } };
type Props = { name: string; logo: string; nav: NavItem[]; langs: Lang[]; popular: { name: string; href: string }[] };

export const Logo = ({ name, logo }: { name: string; logo: string }) => logo
  // eslint-disable-next-line @next/next/no-img-element -- ölçüsü bilinmeyen logo
  ? <img src={logo} alt={name} className="h-7 w-auto max-w-40 object-contain" /> : <span className="text-[1.625rem] leading-none font-bold tracking-[-0.055em] lowercase">{name}</span>;

const saveLang = (l: Lang) => { document.cookie = `dil=${l}; path=/; max-age=31536000; samesite=lax`; };
function LangSwitch({ langs, full }: { langs: Lang[]; full?: boolean }) {
  const { lang, t } = useShop(), path = usePathname(), box = useRef<HTMLDetailsElement>(null);
  const url = (l: Lang) => path.replace(/^\/[a-z]{2}(?=\/|$)/, `/${l}`);
  // Dil değişince <html lang dir> de değişir; bu yüzden tam sayfa geçişi yapılır
  const links = langs.map((l) => <a key={l} href={url(l)} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} onClick={(e) => { track("language_change", { from: lang, to: l }); saveLang(l); e.currentTarget.href = url(l) + location.search; }} className={full ? `grid min-h-11 place-items-center border px-2 text-sm ${l === lang ? "border-ink font-semibold" : "border-line"}` : `flex min-h-10 items-center justify-between gap-6 px-4 text-sm hover:bg-fill ${l === lang ? "font-semibold" : ""}`}>{LANG_NAMES[l]}{!full && l === lang && <Icon name="check" className="size-4" />}</a>);
  useEffect(() => {
    const close = (e: Event) => { const d = box.current; if (d?.open && (e instanceof KeyboardEvent ? e.key === "Escape" : !d.contains(e.target as Node))) d.open = false; };
    document.addEventListener("click", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", close); };
  }, []);
  if (langs.length < 2) return null;
  if (full) return <nav aria-label={t.language} className="grid grid-cols-2 gap-2">{links}</nav>;
  return <details ref={box} className="relative"><summary aria-label={`${t.language}: ${LANG_NAMES[lang]}`} className="flex h-11 items-center gap-1.5 px-2 text-sm font-semibold uppercase"><Icon name="globe" />{lang}</summary><nav aria-label={t.language} className="absolute end-0 top-full z-50 min-w-44 border border-line bg-white py-1.5">{links}</nav></details>;
}

function ListButton() {
  const items = useList(), { t } = useShop(), n = items.length;
  return <button type="button" onClick={() => setListOpen(true)} aria-label={fill(t.listCount, { n })} className="relative grid size-11 place-items-center"><Icon name="list" className="size-6" />{n > 0 && <span className="absolute end-0 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-micro font-bold text-paper tabular-nums" aria-hidden>{n}</span>}</button>;
}

export function Header({ name, logo, nav, langs, popular }: Props) {
  const { t, href } = useShop(), path = usePathname();
  const [mega, setMega] = useState<number | null>(null), [menu, setMenu] = useState(false), [search, setSearch] = useState(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [seen, setSeen] = useState(path);
  if (seen !== path) { setSeen(path); setMega(null); setMenu(false); setSearch(false); }
  const hover = (i: number | null) => { clearTimeout(timer.current); timer.current = setTimeout(() => setMega(i), i === null ? 180 : 90); };
  useEffect(() => { const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMega(null); }; addEventListener("keydown", esc); return () => { removeEventListener("keydown", esc); clearTimeout(timer.current); }; }, []);
  const active = (h: string) => { const p = href(h); return path === p || path.startsWith(`${p}/`); };
  const current = mega === null ? undefined : nav[mega];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper" onMouseLeave={() => hover(null)}>
      <div className="flex h-15 items-center gap-2 px-gutter lg:h-17 lg:gap-6">
        <button type="button" onClick={() => setMenu(true)} aria-label={t.menu} className="-ms-2.5 grid size-11 place-items-center lg:hidden"><Icon name="menu" className="size-6" /></button>
        <Link href={href("/")} aria-label={`${name}, ${t.home}`} className="me-auto lg:me-0 lg:min-w-40"><Logo name={name} logo={logo} /></Link>
        <div className="hidden flex-1 justify-center lg:flex"><div className="w-full max-w-xl"><SearchBox popular={popular} /></div></div>
        <button type="button" onClick={() => setSearch(true)} aria-label={t.search} className="grid size-11 place-items-center lg:hidden"><Icon name="search" className="size-6" /></button>
        <div className="hidden lg:block"><LangSwitch langs={langs} /></div>
        <WaLink where="header" label={t.waWrite} className="grid size-11 place-items-center text-ink max-sm:hidden lg:flex lg:w-auto lg:items-center lg:gap-2 lg:bg-wa lg:px-4 lg:text-sm lg:font-semibold lg:transition-colors lg:hover:bg-wa-dark"><WaIcon className="size-6 lg:size-5" /><span className="hidden lg:inline">{t.wa}</span></WaLink>
        <div className="-me-2.5 lg:me-0"><ListButton /></div>
      </div>
      <nav aria-label={t.mainNav} className="hidden px-gutter lg:block">
        <ul className="flex h-12 items-stretch justify-center gap-x-7 text-sm xl:gap-x-9">
          {nav.map((n, i) => (
            <li key={n.href + i} className="flex items-center" onMouseEnter={() => hover(n.mega ? i : null)}>
              <Link href={href(n.href)} aria-current={active(n.href) ? "page" : undefined} className={`flex h-full items-center border-b-2 pt-0.5 whitespace-nowrap ${active(n.href) || mega === i ? "border-ink" : "border-transparent hover:border-ink/30"}`}>{n.label}</Link>
              {n.mega && <button type="button" aria-label={`${n.label}: ${t.menu}`} aria-expanded={mega === i} onClick={() => setMega(mega === i ? null : i)} className="grid h-8 w-6 place-items-center"><Icon name="down" className={`size-3.5 transition-transform ${mega === i ? "rotate-180" : ""}`} /></button>}
            </li>
          ))}
        </ul>
      </nav>
      {current?.mega && (
        <div className="absolute inset-x-0 top-full hidden border-y border-line bg-paper lg:block" onMouseEnter={() => hover(mega)}>
          <div className="mx-auto grid max-w-6xl grid-cols-[1fr_18rem] gap-12 px-gutter py-10">
            <div>
              <Link href={href(current.href)} className="text-title font-semibold underline-offset-8 hover:underline">{current.label}</Link>
              <ul className="mt-7 grid grid-cols-3 gap-x-8 gap-y-1">
                {current.mega.items.map((c) => (
                  <li key={c.path}><Link href={href(`/kategori/${c.path}`)} className="flex items-baseline gap-2 py-2 underline-offset-4 hover:underline">{c.name}{c.count > 0 && <span className="text-xs text-soft tabular-nums">{c.count}</span>}</Link>
                    {c.children.length > 0 && <ul className="mb-2 text-sm text-soft">{c.children.map((x) => <li key={x.path}><Link href={href(`/kategori/${x.path}`)} className="block py-1 hover:text-ink">{x.name}</Link></li>)}</ul>}
                  </li>
                ))}
              </ul>
            </div>
            {current.mega.image && <Link href={href(current.href)} className="relative block aspect-3/4 overflow-hidden bg-fill" tabIndex={-1} aria-hidden><Image src={current.mega.image} alt="" fill sizes="18rem" className="object-cover" /></Link>}
          </div>
        </div>
      )}
      <Sheet open={menu} onClose={() => setMenu(false)} label={t.menu} side="start">
        <div className="flex h-full flex-col">
          <div className="flex h-15 items-center justify-between border-b border-line px-4"><Logo name={name} logo={logo} /><button type="button" onClick={() => setMenu(false)} aria-label={t.close} className="-me-2 grid size-11 place-items-center"><Icon name="close" /></button></div>
          <nav aria-label={t.mainNav} className="flex-1 overflow-y-auto overscroll-contain px-4 py-2">
            <ul className="divide-y divide-line">
              {nav.map((n, i) => n.mega ? (
                <li key={i}><details name="menu" open={active(n.href)}><summary className="flex min-h-13 items-center justify-between text-lg font-semibold">{n.label}<Icon name="plus" className="size-4" /></summary>
                  <ul className="pb-4 ps-3"><li><Link href={href(n.href)} onClick={() => setMenu(false)} className="block py-2.5 font-semibold">{n.mega.all}</Link></li>{n.mega.items.map((c) => <li key={c.path}><Link href={href(`/kategori/${c.path}`)} onClick={() => setMenu(false)} className="flex justify-between py-2.5">{c.name}{c.count > 0 && <span className="text-xs text-soft">{c.count}</span>}</Link>{c.children.map((x) => <Link key={x.path} href={href(`/kategori/${x.path}`)} onClick={() => setMenu(false)} className="block py-2 ps-4 text-sm text-soft">{x.name}</Link>)}</li>)}</ul>
                </details></li>
              ) : <li key={i}><Link href={href(n.href)} onClick={() => setMenu(false)} className="flex min-h-13 items-center text-lg font-semibold">{n.label}</Link></li>)}
            </ul>
          </nav>
          <div className="space-y-3 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"><LangSwitch langs={langs} full /><WaLink where="menu" className="flex min-h-12 items-center justify-center gap-2 bg-wa font-semibold"><WaIcon />{t.waWrite}</WaLink></div>
        </div>
      </Sheet>
      <Sheet open={search} onClose={() => setSearch(false)} label={t.search} side="full"><SearchBox popular={popular} full onClose={() => setSearch(false)} /></Sheet>
    </header>
  );
}
