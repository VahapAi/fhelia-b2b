import { notFound } from "next/navigation";
import { ButtonA, ButtonLink } from "@/components/admin/button";
import { DueText, EditCustomer, Follow, Notes } from "@/components/admin/crm-customers";
import { OrderLines, Payments } from "@/components/admin/crm-parts";
import { Sign } from "@/components/admin/icons";
import { STAGE_TONE } from "@/components/admin/labels";
import { Head } from "@/components/admin/shell";
import { Badge, Empty, Panel } from "@/components/admin/ui";
import { can, requireUser } from "@/lib/admin/auth";
import { customerCard } from "@/lib/admin/crm";
import { CURRENCIES, FIRM, formatMoney, SOURCE_NAMES, STAGE_NAMES } from "@/lib/crm";
import { LANG_NAMES } from "@/lib/i18n/config";

export const metadata = { title: "Müşteri" };
export default async function Page({ params }: PageProps<"/admin/musteriler/[id]">) {
  const user = await requireUser("editor"), { id } = await params, card = /^\d{1,9}$/.test(id) ? await customerCard(Number(id)) : null;
  if (!card) notFound();
  const { customer: c, orders, payments, notes, due } = card, firm = orders.filter((o) => FIRM.includes(o.status)), by = (list: { currency: string; v: number }[]) => CURRENCIES.map((cur) => ({ cur, v: list.filter((x) => x.currency === cur).reduce((n, x) => n + x.v, 0) })).filter((x) => x.v);
  const money = (list: { cur: (typeof CURRENCIES)[number]; v: number }[]) => (list.length ? list.map((x) => <span key={x.cur} className="block">{formatMoney(x.v, x.cur)}</span>) : "-");
  const info: [string, React.ReactNode][] = ([["Yetkili", c.contact], ["Telefon", c.phone && <a href={`tel:+${c.phoneKey}`} className="hover:text-accent">{c.phone}</a>], ["E-posta", c.email && <a href={`mailto:${c.email}`} className="break-all hover:text-accent">{c.email}</a>], ["Yer", [c.city, c.country].filter(Boolean).join(", ")], ["Adres", c.address], ["Dil", LANG_NAMES[c.lang]], ["Geldiği yer", SOURCE_NAMES[c.source]], ["Vergi", [c.taxOffice, c.taxNo].filter(Boolean).join(" / ")]] as [string, React.ReactNode][]).filter(([, v]) => v);
  const stats: [string, React.ReactNode][] = [["Onaylı sipariş", firm.length], ["Alışveriş", money(by(firm.map((o) => ({ currency: o.currency, v: o.total }))))], ["Ödenen", money(by(payments.map((p) => ({ currency: p.currency, v: p.amount }))))], ["Bakiye", <DueText key="b" list={due} empty="Borcu yok" />]];
  return (
    <div className="page">
      <Head title={c.name} back="/admin/musteriler" badge={<Badge dot tone={STAGE_TONE[c.stage]}>{STAGE_NAMES[c.stage]}</Badge>} text={[c.contact, c.city, c.country].filter(Boolean).join(", ")}>
        {c.phoneKey && <ButtonA kind="quiet" href={`https://wa.me/${c.phoneKey}`} target="_blank" rel="noreferrer"><Sign name="chat" className="size-4" />WhatsApp</ButtonA>}
        <EditCustomer key={c.updatedAt.getTime()} canDelete={can(user, "yonetici")} customer={{ id: c.id, name: c.name, contact: c.contact, phone: c.phone, email: c.email, lang: c.lang, country: c.country, city: c.city, address: c.address, taxOffice: c.taxOffice, taxNo: c.taxNo, stage: c.stage, source: c.source, currency: c.currency }} />
        <ButtonLink href={`/admin/siparisler/yeni?musteri=${c.id}`}><Sign name="plus" className="size-4" />Sipariş gir</ButtonLink>
      </Head>
      <dl className="mb-4 grid grid-cols-2 gap-3 lg:mb-5 lg:grid-cols-4 lg:gap-5">{stats.map(([k, v]) => <div key={k} className="rounded-2xl border border-line bg-white p-4 shadow-xs"><dt className="text-[0.8125rem] text-soft">{k}</dt><dd className="mt-1 text-lg leading-snug font-bold tabular-nums">{v}</dd></div>)}</dl>
      <div className="grid grid-cols-1 items-start gap-4 lg:gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4 lg:space-y-5">
          <Panel icon="bag" title="Siparişler">{orders.length ? <OrderLines rows={orders} /> : <Empty icon="bag" title="Henüz sipariş yok"><ButtonLink size="s" href={`/admin/siparisler/yeni?musteri=${c.id}`}>Sipariş gir</ButtonLink></Empty>}</Panel>
          <Panel icon="wallet" title="Ödemeler"><Payments rows={payments} customerId={c.id} currency={c.currency} left={due.find((x) => x.currency === c.currency)?.due} /></Panel>
        </div>
        <div className="space-y-4 lg:space-y-5">
          <Panel icon="bell" title="Hatırlatma"><Follow id={c.id} on={c.followOn} note={c.followNote} /></Panel>
          <Panel icon="contact" title="Bilgiler"><dl className="space-y-2.5 text-sm">{info.map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-24 shrink-0 text-soft">{k}</dt><dd className="min-w-0 flex-1 break-words whitespace-pre-line">{v}</dd></div>)}</dl></Panel>
          <Panel icon="file" title="Notlar"><Notes id={c.id} rows={notes} /></Panel>
        </div>
      </div>
    </div>
  );
}
