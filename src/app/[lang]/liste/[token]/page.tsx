import { langParam } from "@/lib/i18n/param";
import { and, eq, gt } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SharedList } from "@/components/shop/shared-list";
import { db, hasDb, orderRequests } from "@/lib/db";
import { fill } from "@/lib/i18n/config";
import { dict } from "@/lib/i18n/dict";

export const dynamic = "force-dynamic";
type P = PageProps<"/[lang]/liste/[token]">;
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: dict(langParam((await params).lang)).sharedTitle, robots: { index: false, follow: false } }; }
export default async function Page({ params }: P) {
  const { lang: l, token } = await params, lang = langParam(l), t = dict(lang);
  if (!hasDb() || !/^[\w-]{10,40}$/.test(token)) notFound();
  const [row] = await (await db()).select().from(orderRequests).where(and(eq(orderRequests.token, token), gt(orderRequests.expiresAt, new Date())));
  if (!row) notFound();
  const date = row.createdAt.toLocaleDateString({ tr: "tr-TR", en: "en-GB", ru: "ru-RU", ar: "ar" }[lang], { dateStyle: "long", timeZone: "Europe/Istanbul" });
  return <div className="mx-auto max-w-3xl px-gutter pt-10"><h1 className="text-title">{t.sharedTitle}</h1><p className="mt-2 text-soft">{fill(t.sharedText, { date })}</p><SharedList items={row.items} /></div>;
}
