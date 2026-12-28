import { langParam } from "@/lib/i18n/param";
import { JsonLd } from "@/components/shop/bits";
import { socials } from "@/components/shop/footer";
import { Sections } from "@/components/shop/sections";
import { getSettings, getSite } from "@/lib/catalog";
import { origin } from "@/lib/origin";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = langParam((await params).lang), [site, s] = await Promise.all([getSite(), getSettings()]), base = origin();
  return (
    <>
      <Sections sections={site.sections} lang={lang} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: s.company.title || s.name, url: `${base}/${lang}`, logo: s.logo.startsWith("http") ? s.logo : base + (s.logo || "/marka/fhelia-logo.png"), ...(s.email && { email: s.email }), ...(s.phone && { telephone: s.phone }), sameAs: socials(s).map((x) => x[1]) }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: s.name, url: `${base}/${lang}`, potentialAction: { "@type": "SearchAction", target: `${base}/${lang}/arama?q={search_term_string}`, "query-input": "required name=search_term_string" } }} />
    </>
  );
}
