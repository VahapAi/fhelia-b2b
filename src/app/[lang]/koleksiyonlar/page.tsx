import { langParam } from "@/lib/i18n/param";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Crumbs } from "@/components/shop/bits";
import { getCollections } from "@/lib/catalog";
import { pick, to } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import { meta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/koleksiyonlar">): Promise<Metadata> {
  const lang = langParam((await params).lang), t = dict(lang);
  return meta({ lang, path: "/koleksiyonlar", title: t.collections, description: t.collectionsText });
}
export default async function Page({ params }: PageProps<"/[lang]/koleksiyonlar">) {
  const lang = langParam((await params).lang), t = dict(lang), list = await getCollections();
  return (
    <div className="px-gutter">
      <header className="pt-5 pb-8 md:pt-7 md:pb-10"><Crumbs lang={lang} items={[{ name: t.collections }]} /><h1 className="mt-5 text-[clamp(1.875rem,1.4rem+2vw,3.25rem)] leading-[1.05] tracking-[-0.035em]">{t.collections}</h1><p className="mt-3 text-soft">{t.collectionsText}</p></header>
      <ul className="grid gap-x-5 gap-y-10 md:grid-cols-2">
        {list.map((c, i) => (
          <li key={c.id}><Link href={to(lang, `/koleksiyon/${c.slug}`)} className="group/tile block"><span className="relative block aspect-4/3 overflow-hidden bg-fill">{c.image && <Image src={c.image} alt="" fill preload={i === 0} sizes="(min-width: 48rem) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover/tile:scale-[1.025]" />}</span><h2 className="mt-3 text-xl tracking-tight underline-offset-4 group-hover/tile:underline">{pick(c.name, lang)}</h2><p className="mt-1 max-w-lg text-sm text-soft">{pick(c.intro, lang)}</p></Link></li>
        ))}
      </ul>
    </div>
  );
}
