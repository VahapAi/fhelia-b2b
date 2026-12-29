import Link from "next/link";
import { WaIcon } from "@/components/ui/icons";
import { inline, Rich } from "@/components/ui/rich";
import { to, type Lang } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";
import { Crumbs } from "./bits";
import { WaLink } from "./context";

type Part = { title: string; text: string };
/** Metni başlıklarından böler. İlk parça, ilk başlıktan önceki yazıdır. */
const split = (text: string, mark: string): [string, ...Part[]] => {
  const [lead, ...rest] = `\n${text}`.split(`\n${mark} `);
  return [lead.trim(), ...rest.map((r) => { const [title, ...lines] = r.split("\n"); return { title: title.trim(), text: lines.join("\n").trim() }; })];
};

/** Hakkımızda ve Üretim sayfaları. Düzen panelde yazılan metinden çıkar: ilk "##" bölümü koyu alan ve altındaki öne çıkan cümle, sonraki her "##" bir bölüm, "###" başlıkları o bölümün sütunlarıdır. */
export function AboutPage({ lang, title, body, draft = false }: { lang: Lang; title: string; body: string; draft?: boolean }) {
  const t = dict(lang), [before, ...all] = split(body, "##"), first = before ? { title, text: before } : all[0], sections = before ? all : all.slice(1);
  const [intro, ...statement] = first.text.split(/\n\s*\n/);
  return (
    <div className="pt-5 md:pt-7">
      <div className="px-gutter"><Crumbs lang={lang} items={[{ name: title }]} />{draft && <p className="mt-5 bg-sand px-4 py-3 text-sm">{t.draftText}</p>}</div>
      <div className="on-dark mt-5 bg-ink px-gutter py-16 text-paper lg:py-28">
        <div className="grid gap-x-12 gap-y-7 lg:grid-cols-2 lg:items-end">
          <div>{first.title !== title && <h1 className="mb-4 text-sm text-brand-light">{title}</h1>}{first.title === title ? <h1 className="text-[clamp(2.5rem,1.6rem+4vw,5rem)] leading-none tracking-[-0.045em]">{title}</h1> : <h2 className="text-[clamp(2.5rem,1.6rem+4vw,5rem)] leading-none tracking-[-0.045em]">{first.title}</h2>}</div>
          <p className="max-w-xl text-lg leading-relaxed text-paper/75 [&_strong]:text-paper">{inline(intro, lang)}</p>
        </div>
      </div>
      <div className="px-gutter">
        {statement.length > 0 && <p className="max-w-5xl py-16 text-[clamp(1.375rem,1.1rem+1.4vw,2.25rem)] leading-snug tracking-[-0.025em] text-balance lg:py-24">{inline(statement.join(" "), lang)}</p>}
        {sections.map((s) => { const [lead, ...cards] = split(s.text, "###"), two = cards.length === 2; return (
          <section key={s.title} className="border-t border-ink py-12 lg:py-16">
            <div className="grid gap-x-12 gap-y-4 lg:grid-cols-2"><h2 className="max-w-lg text-[clamp(1.5rem,1.25rem+1vw,2.125rem)] leading-tight tracking-[-0.03em] text-balance">{s.title}</h2>{lead && <div className="max-w-xl"><Rich text={lead} lang={lang} /></div>}</div>
            {cards.length > 0 && <div className={`mt-9 grid gap-x-12 lg:mt-14 ${two ? "lg:grid-cols-2" : "lg:grid-cols-3"}`}>{cards.map((c) => (
              <div key={c.title} className="border-t border-line py-6 lg:pb-0"><h3 className={`mb-2.5 font-semibold tracking-tight ${two ? "text-xl" : "text-lg"}`}>{c.title}</h3><div className="max-w-xl"><Rich text={c.text} lang={lang} /></div></div>
            ))}</div>}
          </section>
        ); })}
        <div className="flex flex-wrap gap-3 border-t border-ink pt-10">
          <Link href={to(lang, "/urunler")} className="inline-flex min-h-13 items-center bg-ink px-7 font-semibold text-paper hover:bg-ink/85">{t.allProducts}</Link>
          <WaLink where="about" className="inline-flex min-h-13 items-center gap-2 bg-wa px-7 font-semibold hover:bg-wa-dark"><WaIcon />{t.waWrite}</WaLink>
        </div>
      </div>
    </div>
  );
}
