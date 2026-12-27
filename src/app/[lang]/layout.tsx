import type { Metadata, Viewport } from "next";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Announcement } from "@/components/shop/announcement";
import { ConsentBar, Measure } from "@/components/shop/consent";
import { ShopProvider } from "@/components/shop/context";
import { DraftBar } from "@/components/shop/draft-bar";
import { Footer } from "@/components/shop/footer";
import { Header, type NavCat, type NavItem } from "@/components/shop/header";
import { OrderList } from "@/components/shop/order-list";
import { flat, getCategories, getEmptyPaths, getSettings, getSite } from "@/lib/catalog";
import { dirOf, isLang, LANGS, pick } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import { origin } from "@/lib/origin";
import { meta } from "@/lib/seo";
import type { Category } from "@/lib/types";
import { fonts } from "../fonts";
import "../globals.css";

export const revalidate = 3600;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#faf9f6" };
export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? meta({ lang, path: "/" }) : {};
}

export default async function ShopLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const [settings, site, tree, empty, draft] = await Promise.all([getSettings(), getSite(), getCategories(), getEmptyPaths(), draftMode()]);
  if (lang !== "tr" && !settings.langs.includes(lang)) redirect("/tr");
  const t = dict(lang);
  const nav = (c: Category): NavCat => ({ name: pick(c.name, lang), path: c.path, count: c.count, children: c.children.filter((x) => !empty.includes(`/kategori/${x.path}`)).map(nav) });
  const items = site.nav.items.map((n): NavItem => {
    const cat = tree.find((c) => n.href === `/kategori/${c.path}`), label = pick(n.label, lang);
    return { label, href: n.href, ...(cat?.children.length && { mega: { items: nav(cat).children, image: cat.image, all: t.all } }) };
  }).filter((n) => n.label && n.href && !empty.includes(n.href));
  const popular = flat(tree).filter((c) => c.parentId && c.count > 0).sort((a, b) => b.count - a.count).slice(0, 6).map((c) => ({ name: `${pick(tree.find((r) => c.path.startsWith(`${r.path}/`))?.name, lang)} · ${pick(c.name, lang)}`, href: `/kategori/${c.path}` }));
  return (
    <html lang={lang} dir={dirOf(lang)} className={fonts}>
      <body>
        <ShopProvider lang={lang} t={t} telegram={settings.telegram} wa={{ number: settings.whatsapp, greeting: settings.messages.greeting, closing: settings.messages.closing, base: origin() }}>
          <a href="#icerik" className="sr-only z-60 bg-ink px-4 py-3 text-paper focus:not-sr-only focus:absolute">{t.skip}</a>
          {settings.placeholder && <p className="bg-sand px-gutter py-1.5 text-center text-xs">{t.placeholder}</p>}
          {site.announcement.on && <Announcement items={site.announcement.items.map((a) => ({ text: pick(a.text, lang), href: a.href })).filter((a) => a.text)} />}
          <Header name={settings.name} logo={settings.logo} nav={items} langs={settings.langs} popular={popular} />
          <main id="icerik" tabIndex={-1} className="min-h-[55svh] outline-none">{children}</main>
          <Footer lang={lang} footer={site.footer} settings={settings} />
          <OrderList />
          {!draft.isEnabled && <ConsentBar />}
          <Measure ga4={settings.ga4} gtm={settings.gtm} />
          {draft.isEnabled && <DraftBar />}
        </ShopProvider>
      </body>
    </html>
  );
}
