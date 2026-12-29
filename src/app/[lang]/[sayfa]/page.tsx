import { langParam } from "@/lib/i18n/param";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs, JsonLd } from "@/components/shop/bits";
import { AboutPage } from "@/components/shop/about";
import { ContactDetails } from "@/components/shop/contact";
import { WaLink } from "@/components/shop/context";
import { look } from "@/components/ui/button";
import { Icon, WaIcon } from "@/components/ui/icons";
import { Rich } from "@/components/ui/rich";
import { getPage, getPageSlugs, getSettings } from "@/lib/catalog";
import { fill, pick } from "@/lib/i18n/config";
import { showPhone } from "@/lib/contact";
import { dict } from "@/lib/i18n/dict";
import { meta, seoText } from "@/lib/seo";

export const generateStaticParams = async () => (await getPageSlugs()).map((p) => ({ sayfa: p.slug }));
type P = PageProps<"/[lang]/[sayfa]">;
async function load(params: P["params"]) {
  const { lang: l, sayfa } = await params, lang = langParam(l), [page, s] = await Promise.all([getPage(sayfa), getSettings()]);
  if (!page) notFound();
  const values = { marka: s.name, unvan: s.company.title || s.name, adres: pick(s.address, lang).replace(/\s*\n\s*/g, " ") || "-", eposta: s.email || "-", telefon: s.phone || showPhone(s.whatsapp) || "-" };
  return { lang, page, s, put: (v: string) => fill(v, values) };
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, page, put } = await load(params);
  return meta({ lang, path: `/${page.slug}`, title: seoText(page.seoTitle, page.title, lang), description: put(seoText(page.seoDescription, pick(page.body, lang).replace(/[#*[\]]|\([^)]*\)/g, ""), lang)), noindex: page.needsReview });
}
export default async function Page({ params }: P) {
  const { lang, page, s, put } = await load(params), t = dict(lang), title = pick(page.title, lang), body = put(pick(page.body, lang));
  const faqs = page.faqs.map((f) => ({ q: put(pick(f.q, lang)), a: put(pick(f.a, lang)) })).filter((f) => f.q && f.a);
  if ((page.slug === "hakkimizda" || page.slug === "uretim") && body && !faqs.length) return <AboutPage lang={lang} title={title} body={body} draft={page.needsReview} />;
  return (
    <div className="px-gutter pt-5 md:pt-7">
      <Crumbs lang={lang} items={[{ name: title }]} />
      <div className="mt-5 grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_2fr] lg:pt-6">
        <h1 className="text-[clamp(1.875rem,1.4rem+2vw,3.25rem)] leading-[1.05] tracking-[-0.035em]">{title}</h1>
        <div className="max-w-2xl">
          {page.needsReview && <p className="mb-7 bg-sand px-4 py-3 text-sm">{t.draftText}</p>}
          {body && <Rich text={body} lang={lang} />}
          {page.slug === "iade-ve-toptan-satis-kosullari" && <WaLink where="iade" text={t.waTerms} className={look({ kind: "wa", className: "mt-8 w-full sm:w-auto" })}><WaIcon className="size-5" />{t.waWrite}</WaLink>}
          {faqs.length > 0 && <div className={`divide-y divide-line border-y border-line ${body ? "mt-10" : ""}`}>{faqs.map((f, i) => <details key={i} className="group" open={i === 0}><summary className="flex items-center justify-between gap-6 py-4 font-semibold">{f.q}<Icon name="plus" className="size-4 shrink-0 transition-transform group-open:rotate-45" /></summary><div className="pb-5"><Rich text={f.a} lang={lang} /></div></details>)}</div>}
        </div>
      </div>
      {page.slug === "iletisim" && <ContactDetails lang={lang} settings={s} />}
      {faqs.length > 0 && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />}
    </div>
  );
}
