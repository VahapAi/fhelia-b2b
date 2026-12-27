import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/admin/button";
import { OrderLines } from "@/components/admin/crm-parts";
import { Daily, Ranked } from "@/components/admin/charts";
import { Sign, Tile, type SignName } from "@/components/admin/icons";
import { SEG, SEG_ITEM, STATUS_TONE, THUMB } from "@/components/admin/labels";
import { Head } from "@/components/admin/shell";
import { Badge, Empty, Panel } from "@/components/admin/ui";
import { Icon } from "@/components/ui/icons";
import { can, requireUser } from "@/lib/admin/auth";
import { salesSummary } from "@/lib/admin/crm";
import { recent } from "@/lib/admin/queries";
import { getStats } from "@/lib/admin/stats";
import { getSettings } from "@/lib/catalog";
import { day, formatMoney, type Currency } from "@/lib/crm";
import { LANG_NAMES, pick, type Lang } from "@/lib/i18n/config";
import { totals } from "@/lib/pack";

export const metadata = { title: "Özet" };
const nf = new Intl.NumberFormat("tr-TR"), RANGES = [7, 30, 90], STATE: Record<string, string> = { yayinda: "Yayında", taslak: "Taslak", arsiv: "Arşiv" };

/** Önceki eşit süreyle karşılaştırma. Önceki sürede kayıt yoksa oran yazılmaz. */
function Change({ now, before, days }: { now: number; before: number; days: number }) {
  if (!before) return <span className="text-xs text-soft">Son {days} gün</span>;
  const p = Math.round(((now - before) / before) * 100);
  return <span className="flex flex-wrap items-center gap-x-1.5 text-xs text-soft">{p !== 0 && <span className={`inline-flex items-center gap-0.5 font-semibold ${p > 0 ? "text-good" : "text-danger"}`}><Sign name="up" className={`size-3.5 ${p < 0 ? "rotate-180" : ""}`} />%{nf.format(Math.abs(p))}</span>}{p === 0 ? "Önceki süreyle aynı" : p > 0 ? "arttı" : "azaldı"}</span>;
}
function Kpi({ icon, label, value, href, children }: { icon: SignName; label: string; value: number; href?: string; children: React.ReactNode }) {
  return <div className="relative rounded-2xl border border-line bg-white p-4 shadow-xs transition has-[a:hover]:border-ink/25 md:p-5"><div className="flex items-start justify-between gap-2"><dt className="text-[0.8125rem] font-medium text-soft">{href ? <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl">{label}</Link> : label}</dt><Tile name={icon} className="size-9 rounded-xl bg-accent/10 text-accent max-sm:hidden" /></div><dd><span className="mt-1 mb-1.5 block text-[1.75rem] leading-none font-bold tracking-tight tabular-nums">{nf.format(value)}</span>{children}</dd></div>;
}

export default async function Page({ searchParams }: PageProps<"/admin">) {
  const user = await requireUser(), sp = await searchParams, days = RANGES.includes(Number(sp.gun)) ? Number(sp.gun) : 30;
  const [s, set, last, sales] = await Promise.all([getStats(days), getSettings(), recent(), can(user, "editor") ? salesSummary() : null]), regions = new Intl.DisplayNames("tr", { type: "region" }), boss = can(user, "yonetici"), editor = can(user, "editor");
  const steps: { done: boolean; icon: SignName; title: string; text: string; href: string }[] = [
    { done: s.products.active > 0, icon: "box", title: "Ürünleri yayınlayın", text: s.products.active ? `${nf.format(s.products.active)} ürün yayında.` : "Sitede henüz ürün görünmüyor.", href: "/admin/urunler" },
    { done: !!set.whatsapp, icon: "chat", title: "WhatsApp numarasını girin", text: set.whatsapp ? "Siparişler bu numaraya geliyor." : "Numara yokken müşteride kişi seçme ekranı açılıyor.", href: "/admin/ayarlar#iletisim" },
    { done: !!(set.company.title && pick(set.address, "tr")), icon: "company", title: "Şirket bilgilerini yazın", text: "Unvan ve adres yasal metinlerde kullanılır.", href: "/admin/ayarlar#sirket" },
    { done: set.stockTracking, icon: "list", title: "Stok takibini açın", text: set.stockTracking ? "Tükenen renkler sipariş edilemiyor." : "Şimdi ürünlerde “Stok için bize sorun” yazıyor.", href: "/admin/ayarlar#katalog" },
    { done: !!set.telegram, icon: "send", title: "Telegram kanalını bağlayın", text: set.telegram ? "Ana sayfada görünüyor." : "Bağlantı yokken ana sayfadaki alan gizli.", href: "/admin/ayarlar#iletisim" },
    { done: set.siteOpen, icon: "globe", title: "Siteyi Google'a açın", text: set.siteOpen ? "Arama motorları siteyi görebiliyor." : "Hazır olunca açın, aramalarda çıkmaya başlar.", href: "/admin/ayarlar#yayin" },
  ];
  const done = steps.filter((x) => x.done).length, archive = s.products.total - s.products.active - s.products.draft, all = Math.max(1, s.products.total);
  const bars: [string, number, string, string][] = [["Yayında", s.products.active, "bg-good", "yayinda"], ["Taslak", s.products.draft, "bg-[#f5a524]", "taslak"], ["Arşiv", archive, "bg-[#a9b0bc]", "arsiv"]];
  const wa: [string, string][] = [["whatsapp_price_request", "Fiyat sorma"], ["whatsapp_order_click", "Tek ürün siparişi"], ["whatsapp_order_list_submit", "Liste gönderme"], ["whatsapp_click", "Genel mesaj"], ["add_to_order_list", "Listeye ekleme"], ["telegram_click", "Telegram'a geçiş"]], clicks = s.byDay.reduce((n, d) => n + d.wa, 0);
  const more = (href: string) => <Link href={href} className="rounded-md text-[0.8125rem] font-semibold text-accent hover:underline">Hepsini gör</Link>;
  const owed = Object.entries(sales?.receivable ?? {}) as [Currency, number][], cash = (list: [Currency, number][]) => (list.length ? list.map(([c, v]) => <span key={c} className="block">{formatMoney(v, c)}</span>) : "0");
  return (
    <div className="page">
      <Head title={`Merhaba, ${user.name.split(" ")[0]}`} text={new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long", timeZone: "Europe/Istanbul" })}><nav aria-label="Süre" className={`${SEG} !bg-[#e6e8ec]`}>{RANGES.map((d) => <Link key={d} href={`/admin?gun=${d}`} scroll={false} aria-current={d === days ? "true" : undefined} className={SEG_ITEM}>{d} gün</Link>)}</nav></Head>
      {sp.yetki && <p role="alert" className="mb-5 flex items-center gap-2.5 rounded-xl bg-[#f5a524]/15 px-4 py-3 text-sm font-semibold text-warn"><Sign name="lock" />Bu bölümü açmak için yetkiniz yok.</p>}

      {done < steps.length && (
        <Panel className="mb-4 lg:mb-5">
          <div className="flex items-center gap-4"><svg viewBox="0 0 44 44" className="size-14 shrink-0 -rotate-90" aria-hidden><circle cx="22" cy="22" r="19" fill="none" strokeWidth="5" className="stroke-fill" /><circle cx="22" cy="22" r="19" fill="none" strokeWidth="5" strokeLinecap="round" pathLength={steps.length} strokeDasharray={`${done} ${steps.length}`} className={done ? "stroke-accent" : "stroke-transparent"} /></svg><div><h2 className="text-base">Siteniz satışa ne kadar hazır?</h2><p className="text-[0.8125rem] text-soft">{steps.length} adımın {done} tanesi tamam.</p></div></div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{steps.map((x) => { const body = <><Tile name={x.done ? "check" : x.icon} className={`size-9 rounded-full ${x.done ? "bg-good/10 text-good" : "bg-accent/10 text-accent"}`} /><span className="min-w-0 flex-1"><span className={`block text-sm font-semibold ${x.done ? "text-soft" : ""}`}>{x.title}{x.done && <span className="sr-only"> (tamam)</span>}</span><span className="block text-xs text-soft">{x.text}</span></span></>, cls = `flex h-full items-center gap-3 rounded-xl border p-3 ${x.done ? "border-transparent bg-paper" : "border-line"}`; return <li key={x.title}>{x.done || !(boss || x.href === "/admin/urunler") ? <div className={cls}>{body}</div> : <Link href={x.href} className={`${cls} transition hover:border-accent hover:bg-accent/4`}>{body}<Icon name="right" className="size-4 text-accent" /></Link>}</li>; })}</ul>
        </Panel>
      )}

      <dl className="mb-4 grid grid-cols-2 gap-3 lg:mb-5 lg:grid-cols-4 lg:gap-5">
        <Kpi icon="users" label="Ziyaretçi" value={s.visitors.period}><Change now={s.visitors.period} before={s.visitors.before} days={days} /><span className="block text-xs text-soft">Bugün {nf.format(s.visitors.today)}</span></Kpi>
        <Kpi icon="chat" label="WhatsApp'a geçiş" value={clicks}><Change now={clicks} before={s.visitors.wa_before} days={days} /></Kpi>
        <Kpi icon="list" label="Listeye ekleme" value={s.count("add_to_order_list")}><span className="text-xs text-soft">Son {days} gün</span></Kpi>
        <Kpi icon="inbox" label="Bekleyen talep" value={s.visitors.requests} href="/admin/talepler"><span className="text-xs text-soft">{s.visitors.requests ? "Yanıtınızı bekliyor" : "Hepsi görüldü"}</span></Kpi>
      </dl>

      {sales && (
        <div className="mb-4 grid grid-cols-1 gap-4 lg:mb-5 lg:grid-cols-2 lg:gap-5 xl:grid-cols-3">
          <Panel icon="wallet" title="Satış" aside={<ButtonLink size="s" href="/admin/siparisler/yeni"><Sign name="plus" className="size-4" />Sipariş gir</ButtonLink>}><dl className="divide-y divide-line text-sm">
            <div className="flex items-center justify-between py-2.5"><dt><Link href="/admin/siparisler?durum=acik" className="hover:text-accent">Açık sipariş</Link></dt><dd className="font-semibold tabular-nums">{nf.format(sales.open)}</dd></div>
            <div className="flex items-center justify-between py-2.5"><dt>Bu ay onaylanan sipariş</dt><dd className="font-semibold tabular-nums">{nf.format(sales.month.reduce((n, m) => n + m.n, 0))}</dd></div>
            <div className="flex items-start justify-between py-2.5"><dt>Bu ayın satışı</dt><dd className="text-end font-semibold tabular-nums">{cash(sales.month.map((m) => [m.currency, Number(m.total)]))}</dd></div>
            <div className="flex items-start justify-between py-2.5"><dt><Link href="/admin/musteriler?liste=borc" className="hover:text-accent">Toplam alacak</Link></dt><dd className="text-end font-semibold tabular-nums">{cash(owed)}</dd></div></dl></Panel>
          <Panel icon="bag" title="Son siparişler" aside={sales.last.length > 0 && more("/admin/siparisler")}>{sales.last.length ? <OrderLines rows={sales.last} named /> : <Empty icon="bag" title="Henüz sipariş yok" text="WhatsApp'tan gelen ilk siparişi girince burada görünür." />}</Panel>
          <Panel icon="bell" title="Aranacak müşteriler" className="lg:max-xl:col-span-2">{sales.follow.length ? <ul className="-mx-2 space-y-0.5">{sales.follow.map((c) => <li key={c.id}><Link href={`/admin/musteriler/${c.id}`} className="block rounded-xl p-2 text-sm hover:bg-paper"><span className="flex justify-between gap-3"><span className="min-w-0 truncate font-semibold">{c.name}</span><span className="shrink-0 text-xs text-warn">{c.on && day(c.on)}</span></span>{c.note && <span className="block truncate text-xs text-soft">{c.note}</span>}</Link></li>)}</ul> : <Empty icon="bell" title="Bugün aranacak müşteri yok" text="Müşteri kartından hatırlatma kurabilirsiniz." />}</Panel>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
        <Panel><Daily icon="users" title="Günlük ziyaretçi" unit="ziyaretçi" data={s.byDay.map((d) => ({ day: d.day, value: d.visitors }))} /></Panel>
        <Panel><Daily icon="chat" title="WhatsApp'a geçiş" unit="tıklama" data={s.byDay.map((d) => ({ day: d.day, value: d.wa }))} /></Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-5 lg:grid-cols-2 lg:gap-5 xl:grid-cols-3">
        <Panel icon="box" title="Katalog" aside={more("/admin/urunler")}>
          <p className="text-[1.75rem] leading-none font-bold tracking-tight">{nf.format(s.products.total)} <span className="text-sm font-medium tracking-normal text-soft">ürün</span></p>
          <div aria-hidden className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-fill">{bars.map(([k, v, c]) => v > 0 && <span key={k} className={c} style={{ width: `${(v / all) * 100}%` }} />)}</div>
          <ul className="mt-3 divide-y divide-line text-sm">{bars.map(([k, v, c, d]) => <li key={k}><Link href={`/admin/urunler?durum=${d}`} className="flex items-center gap-2.5 py-2.5 hover:text-accent"><span aria-hidden className={`size-2 rounded-full ${c}`} />{k}<strong className="ms-auto tabular-nums">{nf.format(v)}</strong></Link></li>)}{set.stockTracking && <><li><Link href="/admin/urunler?durum=yayinda&stok=tukendi" className="flex items-center justify-between py-2.5 hover:text-accent">Tükenen<strong className={`tabular-nums ${s.products.sold_out ? "text-danger" : ""}`}>{nf.format(s.products.sold_out)}</strong></Link></li><li><Link href="/admin/urunler?durum=yayinda&stok=sinirli" className="flex items-center justify-between py-2.5 hover:text-accent">Stoğu azalan<strong className={`tabular-nums ${s.products.low ? "text-warn" : ""}`}>{nf.format(s.products.low)}</strong></Link></li></>}</ul>
        </Panel>
        <Panel icon="clock" title="Son düzenlenen ürünler">
          {last.items.length ? <ul className="-mx-2 space-y-0.5">{last.items.map((p) => <li key={p.id}><Link href={`/admin/urunler/${p.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-paper"><span className={`${THUMB} h-11 w-9`}>{p.image && <Image src={p.image} alt="" fill sizes="36px" className="object-cover" />}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="block truncate text-xs text-soft">{p.code}, {p.at}</span></span><Badge dot tone={STATUS_TONE[p.status]}>{STATE[p.status]}</Badge></Link></li>)}</ul>
            : <Empty icon="box" title="Henüz ürün yok" text="İlk ürününüzü ekleyin ya da Excel dosyanızı yükleyin.">{editor && <ButtonLink size="s" href="/admin/urunler/yeni">Yeni ürün</ButtonLink>}</Empty>}
        </Panel>
        <Panel icon="inbox" title="Son sipariş talepleri" aside={last.requests.length > 0 && more("/admin/talepler")} className="lg:max-xl:col-span-2">
          {last.requests.length ? <ul className="-mx-2 space-y-0.5">{last.requests.map((r) => { const t = totals(r.items); return <li key={r.token}><Link href="/admin/talepler" className="flex items-center gap-3 rounded-xl p-2 hover:bg-paper"><Tile name="list" className={`size-9 rounded-full ${r.seen ? "bg-fill text-soft" : "bg-accent/10 text-accent"}`} /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{t.models} model, {nf.format(t.pieces)} adet</span><span className="block text-xs text-soft">{r.at}, {LANG_NAMES[r.lang as Lang]}</span></span>{!r.seen && <Badge tone="accent">Yeni</Badge>}</Link></li>; })}</ul>
            : <Empty icon="inbox" title="Henüz talep yok" text="Müşteri uzun bir sipariş listesini bağlantıyla paylaşınca burada görünür. Kısa listeler doğrudan WhatsApp'a gelir." />}
        </Panel>
      </div>

      {s.visitors.period === 0 ? <Panel className="mt-4 lg:mt-5"><Empty icon="chart" title="Ziyaret raporları burada oluşacak" text="En çok bakılan ürünler, müşterilerin nereden geldiği, ülkeler ve diller ilk ziyaretle birlikte görünür." /></Panel> : (
        <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-5 lg:grid-cols-2 lg:gap-5 xl:grid-cols-3">
          <Panel icon="eye" title="En çok incelenen ürünler"><Ranked empty="Bu sürede ürün görüntülenmedi." rows={s.viewed.map((p) => ({ label: `${pick(p.name, "tr")} (${p.code})`, n: p.n, href: `/admin/urunler/${p.id}` }))} /></Panel>
          <Panel icon="list" title="Listeye en çok eklenenler"><Ranked empty="Bu sürede listeye ürün eklenmedi." rows={s.asked.map((p) => ({ label: `${pick(p.name, "tr")} (${p.code})`, n: p.n, href: `/admin/urunler/${p.id}` }))} /></Panel>
          <Panel icon="chat" title="Müşteri işlemleri" text="İletişim talebidir, satış değildir"><dl className="divide-y divide-line text-sm">{wa.map(([t, n]) => <div key={t} className="flex justify-between py-2"><dt>{n}</dt><dd className="font-semibold tabular-nums">{nf.format(s.count(t))}</dd></div>)}</dl></Panel>
          <Panel icon="share" title="Nereden geldiler"><Ranked empty="Kaynak bilgisi henüz yok." rows={s.sources.map((x) => ({ label: x.k, n: x.n }))} /></Panel>
          <Panel icon="globe" title="Ülkeler"><Ranked empty="Ülke bilgisi canlı sitede oluşur." rows={s.countries.map((x) => ({ label: regions.of(x.k) ?? x.k, n: x.n }))} /></Panel>
          <Panel icon="device" title="Dil ve cihaz"><div className="space-y-6"><Ranked empty="Henüz ziyaret yok." rows={s.langs.map((x) => ({ label: LANG_NAMES[x.k as Lang] ?? x.k, n: x.n }))} /><Ranked empty="" rows={s.devices.map((x) => ({ label: x.k === "mobil" ? "Telefon" : "Bilgisayar", n: x.n }))} /></div></Panel>
        </div>
      )}
      <p className="mt-5 text-xs text-soft">Ziyaretçi sayısı çerez kullanılmadan tutulur. Aynı kişi farklı günlerde yeniden sayılır. IP adresi saklanmaz.</p>
    </div>
  );
}
