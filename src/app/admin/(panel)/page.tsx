import Link from "next/link";
import { Daily, Ranked } from "@/components/admin/charts";
import { Head } from "@/components/admin/shell";
import { Panel } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/auth";
import { getStats } from "@/lib/admin/stats";
import { getSettings } from "@/lib/catalog";
import { LANG_NAMES, pick, type Lang } from "@/lib/i18n/config";

export const metadata = { title: "Özet" };
const nf = new Intl.NumberFormat("tr-TR"), RANGES = [7, 30, 90];
export default async function Page({ searchParams }: PageProps<"/admin">) {
  await requireUser();
  const sp = await searchParams, days = RANGES.includes(Number(sp.gun)) ? Number(sp.gun) : 30, [s, set] = await Promise.all([getStats(days), getSettings()]), regions = new Intl.DisplayNames("tr", { type: "region" });
  const todo = [!set.whatsapp && "WhatsApp numarası girilmedi. Müşteri düğmeye basınca kişi seçme ekranı açılıyor.", !set.telegram && "Telegram bağlantısı yok, ana sayfadaki Telegram alanı gizli.", (!set.company.title || !pick(set.address, "tr")) && "Şirket unvanı ve adresi eksik, yasal metinlerde kullanılacak.", !set.stockTracking && "Stok takibi kapalı, ürünlerde “Stok için bize sorun” yazıyor. Stokları girince Ayarlar'dan açın.", !set.siteOpen && "Site Google'a kapalı."].filter((x): x is string => !!x);
  const tiles: [string, number, string?][] = [["Toplam ürün", s.products.total, "/admin/urunler"], ["Yayında", s.products.active, "/admin/urunler?durum=yayinda"], ...(set.stockTracking ? [["Stokta", s.products.in_stock, "/admin/urunler?durum=yayinda&stok=stokta"], ["Tükenen", s.products.sold_out, "/admin/urunler?durum=yayinda&stok=tukendi"]] satisfies [string, number, string][] : []), ["Bugünkü ziyaretçi", s.visitors.today], ["Bekleyen talep", s.visitors.requests, "/admin/talepler"]];
  const wa: [string, string][] = [["whatsapp_price_request", "Fiyat sorma"], ["whatsapp_order_click", "Tek ürün siparişi"], ["whatsapp_order_list_submit", "Liste gönderme"], ["whatsapp_click", "Genel mesaj"], ["add_to_order_list", "Listeye ekleme"], ["telegram_click", "Telegram'a geçiş"]];
  return (
    <div className="px-4 py-6 lg:px-8 lg:py-8">
      <Head title="Özet"><nav aria-label="Süre" className="flex border border-line bg-white">{RANGES.map((d) => <Link key={d} href={`/admin?gun=${d}`} aria-current={d === days ? "true" : undefined} className="min-h-9 px-3 py-2 text-xs font-semibold aria-[current]:bg-ink aria-[current]:text-paper">{d} gün</Link>)}</nav></Head>
      {sp.yetki && <p role="alert" className="mb-5 bg-sand px-4 py-3 text-sm">Bu bölümü açmak için yönetici yetkisi gerekiyor.</p>}
      {todo.length > 0 && <div className="mb-5 bg-sand px-4 py-3 text-sm"><p className="font-semibold">Yayına çıkmadan önce</p><ul className="mt-1 list-disc ps-5">{todo.map((t) => <li key={t}>{t}</li>)}</ul><Link href="/admin/ayarlar" className="mt-2 inline-block font-semibold underline underline-offset-4">Ayarları aç</Link></div>}
      <dl className="mb-5 grid grid-cols-2 border-s border-t border-line bg-white md:grid-cols-3 xl:grid-cols-6">{tiles.map(([k, v, h]) => <div key={k} className="relative border-e border-b border-line p-4 hover:bg-paper"><dt className="text-xs text-soft">{h ? <Link href={h} className="after:absolute after:inset-0">{k}</Link> : k}</dt><dd className="mt-1 text-2xl font-semibold tracking-tight">{nf.format(v)}</dd></div>)}</dl>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel><Daily title="Günlük ziyaretçi" unit="ziyaretçi" data={s.byDay.map((d) => ({ day: d.day, value: d.visitors }))} /></Panel>
        <Panel><Daily title="WhatsApp'a geçiş" unit="tıklama" data={s.byDay.map((d) => ({ day: d.day, value: d.wa }))} /></Panel>
        <Panel title="En çok incelenen ürünler"><Ranked empty="Bu sürede ürün görüntülenmedi." rows={s.viewed.map((p) => ({ label: `${pick(p.name, "tr")} (${p.code})`, n: p.n, href: `/admin/urunler/${p.id}` }))} /></Panel>
        <Panel title="Listeye en çok eklenenler"><Ranked empty="Bu sürede listeye ürün eklenmedi." rows={s.asked.map((p) => ({ label: `${pick(p.name, "tr")} (${p.code})`, n: p.n, href: `/admin/urunler/${p.id}` }))} /></Panel>
        <Panel title="Müşteri işlemleri"><dl className="divide-y divide-line text-sm">{wa.map(([t, n]) => <div key={t} className="flex justify-between py-2"><dt>{n}</dt><dd className="font-semibold tabular-nums">{nf.format(s.count(t))}</dd></div>)}</dl><p className="mt-3 text-xs text-soft">Bunlar iletişim talebidir, satış değildir.</p></Panel>
        <Panel title="Nereden geldiler"><Ranked empty="Henüz ziyaret yok." rows={s.sources.map((x) => ({ label: x.k, n: x.n }))} /></Panel>
        <Panel title="Ülkeler"><Ranked empty="Ülke bilgisi canlı sitede oluşur." rows={s.countries.map((x) => ({ label: regions.of(x.k) ?? x.k, n: x.n }))} /></Panel>
        <Panel title="Dil ve cihaz"><div className="grid gap-6 sm:grid-cols-2"><Ranked empty="Henüz ziyaret yok." rows={s.langs.map((x) => ({ label: LANG_NAMES[x.k as Lang] ?? x.k, n: x.n }))} /><Ranked empty="" rows={s.devices.map((x) => ({ label: x.k === "mobil" ? "Telefon" : "Bilgisayar", n: x.n }))} /></div></Panel>
      </div>
      <p className="mt-5 text-xs text-soft">Ziyaretçi sayısı çerez kullanılmadan tutulur. Aynı kişi farklı günlerde yeniden sayılır. IP adresi saklanmaz. Son {days} günün toplamı: {nf.format(s.visitors.period)} ziyaretçi.</p>
    </div>
  );
}
