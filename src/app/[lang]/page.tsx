import { JsonLd } from "@/components/shop/bits";
import { socials } from "@/components/shop/footer";
import { Sections } from "@/components/shop/sections";
import { getSettings, getSite } from "@/lib/catalog";
import type { Lang } from "@/lib/i18n/config";
import { origin } from "@/lib/origin";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = (await params).lang as Lang, [site, s] = await Promise.all([getSite(), getSettings()]), base = origin();
  return (
    <>
      <Sections sections={site.sections} lang={lang} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: s.company.title || s.name, url: `${base}/${lang}`, ...(s.logo && { logo: s.logo.startsWith("http") ? s.logo : base + s.logo }), ...(s.email && { email: s.email }), ...(s.phone && { telephone: s.phone }), sameAs: socials(s).map((x) => x[1]) }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: s.name, url: `${base}/${lang}`, potentialAction: { "@type": "SearchAction", target: `${base}/${lang}/arama?q={search_term_string}`, "query-input": "required name=search_term_string" } }} />
    </>
  );
}
