import Image from "next/image";
import Link from "next/link";
import { getImageProps } from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Icon, TgIcon } from "@/components/ui/icons";
import { getCards, getCollections, getEmptyPaths, getIndex, getSettings } from "@/lib/catalog";
import { sortRows } from "@/lib/filters";
import { pick, to, type Lang, type L10n } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import type { Section, SectionData, Slide, Tile } from "@/lib/site/doc";
import { Grid } from "./card";
import { TgLink } from "./context";
import { Slides } from "./hero";
import { Rail } from "./rail";

type P<K extends keyof SectionData> = { data: SectionData[K]; lang: Lang };
const Ctas = async ({ ctas, lang, light }: { ctas: { label: L10n; href: string }[]; lang: Lang; light?: boolean }) => {
  const empty = await getEmptyPaths(), list = ctas.filter((c) => c.href && !empty.includes(c.href) && pick(c.label, lang));
  return list.length ? <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">{list.map((c, i) => <ButtonLink key={i} href={to(lang, c.href)} kind={i ? "line" : "ink"} size="l" className={light ? (i ? "!border-paper !text-paper hover:!bg-paper hover:!text-ink" : "!bg-paper !text-ink") : ""}>{pick(c.label, lang)}</ButtonLink>)}</div> : null;
};

function HeroSlide({ s, lang, first }: { s: Slide; lang: Lang; first: boolean }) {
  const light = s.tone === "acik", common = { alt: "", sizes: "100vw", quality: 85, ...(first ? { loading: "eager" as const, fetchPriority: "high" as const } : {}) };
  // Telefona yalnızca dikey, bilgisayara yalnızca yatay görsel iner
  const wide = s.image ? getImageProps({ ...common, src: s.image, width: 2000, height: 1125 }).props : null, tall = s.mobileImage ? getImageProps({ ...common, src: s.mobileImage, width: 1132, height: 1500 }).props : wide;
  const H = first ? "h1" : "h2";
  return (
    <div className="relative md:min-h-[min(82svh,46rem)] md:overflow-hidden">
      <div className="relative h-[50svh] min-h-72 bg-fill md:absolute md:inset-0 md:h-full">
        {wide && tall && <picture><source media="(min-width: 48rem)" srcSet={wide.srcSet} sizes="100vw" /><source srcSet={tall.srcSet} sizes="100vw" /><img {...wide} alt="" className="absolute inset-0 h-full w-full object-cover object-[85%_30%]" /></picture>}
        {light && <div className="absolute inset-0 hidden bg-ink/35 md:block" />}
      </div>
      <div className={`relative px-gutter pt-8 md:flex md:min-h-[min(82svh,46rem)] md:flex-col md:justify-end md:pt-20 md:pb-16 ${light ? "md:text-paper" : ""}`}>
        <div className="mr-auto md:max-w-[34rem]" dir="auto">
          <H className="text-display">{pick(s.title, lang)}</H>
          <p className={`mt-5 max-w-md text-base md:text-lg ${light ? "text-soft md:text-paper/90" : "text-ink/75"}`}>{pick(s.text, lang)}</p>
          <div className={light ? "md:hidden" : ""}><Ctas ctas={s.ctas} lang={lang} /></div>
          {light && <div className="on-dark hidden md:block"><Ctas ctas={s.ctas} lang={lang} light /></div>}
        </div>
      </div>
    </div>
  );
}
const Hero = ({ data, lang }: P<"hero">) => (data.slides.length ? <Slides>{data.slides.map((s, i) => <HeroSlide key={i} s={s} lang={lang} first={i === 0} />)}</Slides> : null);

const Title = ({ text }: { text: string }) => (text ? <h2 className="text-title">{text}</h2> : null);
const Pic = ({ t, sizes, className }: { t: Tile; sizes: string; className: string }) => <span className={`relative block overflow-hidden bg-fill ${className}`}>{t.image && <Image src={t.image} alt="" fill sizes={sizes} className="object-cover transition-transform duration-700 ease-out group-hover/tile:scale-[1.025]" />}</span>;

async function Categories({ data, lang }: P<"categories">) {
  const empty = await getEmptyPaths(), tiles = data.tiles.filter((t) => !empty.includes(t.href));
  if (!tiles.length) return null;
  return (
    <div className="px-gutter">
      {pick(data.title, lang) && <div className="mb-6 md:mb-8"><Title text={pick(data.title, lang)} /></div>}
      <ul className={`grid gap-3 md:gap-5 ${tiles.length > 1 ? "grid-cols-2" : ""} ${tiles.length > 2 ? "lg:grid-cols-4" : ""}`}>
        {tiles.map((t, i) => (
          <li key={i}><Link href={to(lang, t.href)} className="group/tile block"><Pic t={t} sizes="50vw" className="aspect-3/4 md:aspect-4/5" />
            <span className="mt-3 flex items-start justify-between gap-3 md:mt-4"><span><span className="block text-lg leading-tight font-semibold tracking-tight md:text-title">{pick(t.title, lang)}</span><span className="mt-1 block text-sm text-soft">{pick(t.text, lang)}</span></span><Icon name="right" className="mt-1 size-5 flip transition-transform group-hover/tile:translate-x-1 rtl:group-hover/tile:-translate-x-1 md:mt-2 md:size-6" /></span></Link></li>
        ))}
      </ul>
    </div>
  );
}

/** Kutuda görsel seçilmemişse bağlandığı koleksiyonun görseli gösterilir: panelde koleksiyonun görseli değişince burada da değişir. */
async function Collections({ data, lang }: P<"collections">) {
  const own = new Map((await getCollections()).map((c) => [`/koleksiyon/${c.slug}`, c.image])), tiles = data.tiles.map((t) => ({ ...t, image: t.image || own.get(t.href) || "" }));
  return (
    <div className="px-gutter">
      <div className="mb-6 md:mb-8"><Title text={pick(data.title, lang)} /></div>
      <ul className="grid gap-x-3 gap-y-8 md:grid-cols-12 md:gap-x-5 md:gap-y-12">
        {tiles.map((t, i) => {
          const full = tiles.length % 2 === 1 && i === tiles.length - 1, big = full ? "md:col-span-12" : i % 4 === 0 || i % 4 === 3 ? "md:col-span-7" : "md:col-span-5";
          return <li key={i} className={big}><Link href={to(lang, t.href)} className="group/tile block"><Pic t={t} sizes={full ? "100vw" : "(min-width: 48rem) 58vw, 100vw"} className={full ? "aspect-4/3 md:aspect-2/1 md:max-h-[56rem] md:w-full" : "aspect-4/3 md:aspect-auto md:h-[clamp(20rem,36vw,34rem)]"} /><span className="mt-3 flex items-baseline justify-between gap-4"><span className="text-lg font-semibold tracking-tight md:text-xl">{pick(t.title, lang)}</span><Icon name="right" className="flip self-center" /></span>{pick(t.text, lang) && <span className="mt-0.5 block text-sm text-soft">{pick(t.text, lang)}</span>}</Link></li>;
        })}
      </ul>
    </div>
  );
}

async function Products({ data, lang }: P<"products">) {
  const t = dict(lang), index = await getIndex(), best = data.source === "cok-satanlar";
  const rows = best ? sortRows(index.filter((r) => r.best), "cok-satan", lang) : sortRows(index, "yeni", lang);
  const cards = await getCards(rows.slice(0, data.count).map((r) => r.id));
  if (!cards.length) return null;
  const all = <Link href={to(lang, best ? "/cok-satanlar" : "/yeni-gelenler")} className="shrink-0 text-sm font-semibold underline underline-offset-4">{t.all}</Link>;
  if (data.layout === "kaydir") return <Rail cards={cards} head={<div className="flex flex-1 items-baseline justify-between gap-4 md:justify-start md:gap-7"><Title text={pick(data.title, lang)} />{all}</div>} />;
  return <div className="px-gutter"><div className="mb-6 flex items-baseline justify-between gap-4 md:mb-8"><Title text={pick(data.title, lang)} />{all}</div><Grid items={cards.map((p) => ({ p }))} /></div>;
}

async function Telegram({ data, lang }: P<"telegram">) {
  // Kanal adresi girilene kadar bölüm görünmez; çalışmayan düğme gösterilmez
  if (!(await getSettings()).telegram) return null;
  return (
    <div className="px-gutter"><div className="flex flex-col items-start gap-6 bg-sand px-6 py-10 md:flex-row md:items-center md:justify-between md:px-12 md:py-14">
      <div className="max-w-xl"><Title text={pick(data.title, lang)} /><p className="mt-3 text-ink/75">{pick(data.text, lang)}</p></div>
      <TgLink className="inline-flex min-h-13 shrink-0 items-center gap-2.5 bg-ink px-7 font-semibold text-paper hover:bg-black/80"><TgIcon />{pick(data.cta, lang)}</TgLink>
    </div></div>
  );
}

const Why = ({ data, lang }: P<"why">) => (
  <div className="grid gap-x-12 gap-y-6 px-gutter lg:grid-cols-[1fr_2fr]">
    <Title text={pick(data.title, lang)} />
    <ul className="grid sm:grid-cols-2 sm:gap-x-10">{data.items.map((w, i) => <li key={i} className="border-t border-line py-5"><h3 className="text-base">{pick(w.title, lang)}</h3><p className="mt-1.5 max-w-sm text-sm text-soft">{pick(w.text, lang)}</p></li>)}</ul>
  </div>
);
const Banner = ({ data, lang }: P<"banner">) => (
  <div className="grid items-center gap-8 px-gutter md:grid-cols-2 md:gap-14">
    <div className="relative aspect-4/3 bg-fill">{data.image && <Image src={data.image} alt="" fill sizes="(min-width: 48rem) 50vw, 100vw" className="object-cover" />}</div>
    <div><Title text={pick(data.title, lang)} /><p className="mt-4 max-w-md whitespace-pre-line text-ink/75">{pick(data.text, lang)}</p><Ctas ctas={data.ctas} lang={lang} /></div>
  </div>
);

const VIEWS = { hero: Hero, categories: Categories, products: Products, collections: Collections, telegram: Telegram, why: Why, banner: Banner };
export function Sections({ sections, lang }: { sections: Section[]; lang: Lang }) {
  return sections.filter((s) => s.on).map((s, i) => {
    const View = VIEWS[s.type] as (p: { data: Section["data"]; lang: Lang }) => React.ReactNode;
    return <section key={s.id} id={s.id} className={i === 0 && s.type === "hero" ? "" : "pt-18 empty:hidden md:pt-28"}><View data={s.data} lang={lang} /></section>;
  });
}
