import "server-only";
import { sql } from "drizzle-orm";
import { getSettings } from "../catalog";
import { db } from "../db";
import type { L10n } from "../i18n/config";

const TZ = "Europe/Istanbul";
type Row = Record<string, unknown>;
export async function getStats(days: number) {
  const d = await db(), { lowStock } = await getSettings();
  const q = async <T extends Row>(query: ReturnType<typeof sql>) => ((await d.execute(query)) as unknown as { rows: T[] }).rows;
  const from = sql`(date_trunc('day', now() at time zone ${TZ}) - make_interval(days => ${days - 1}::int)) at time zone ${TZ}`, before = sql`(date_trunc('day', now() at time zone ${TZ}) - make_interval(days => ${days * 2 - 1}::int)) at time zone ${TZ}`, today = sql`date_trunc('day', now() at time zone ${TZ}) at time zone ${TZ}`;
  const top = (t: string) => q<{ id: number; name: L10n; code: string; n: number }>(sql`select p.id, p.name, p.code, count(*)::int n from events e join products p on p.id = e.product_id where e.type = ${t} and e.created_at >= ${from} group by p.id order by n desc, p.id limit 8`);
  const [[p], [v], byDay, byType, viewed, asked, sources, countries, devices, langs] = await Promise.all([
    q<{ total: number; active: number; draft: number; sold_out: number; low: number; in_stock: number }>(sql`with st as (select p.id, p.status, p.made_to_order m, coalesce(max(c.stock), 0) s from products p left join product_colors c on c.product_id = p.id group by p.id)
      select count(*)::int total, count(*) filter (where status = 'yayinda')::int active, count(*) filter (where status = 'taslak')::int draft, count(*) filter (where status = 'yayinda' and not m and s <= 0)::int sold_out, count(*) filter (where status = 'yayinda' and not m and s between 1 and ${lowStock})::int low, count(*) filter (where status = 'yayinda' and (m or s > 0))::int in_stock from st`),
    q<{ today: number; period: number; requests: number; before: number; wa_before: number }>(sql`select (select count(distinct visitor)::int from events where type = 'page_view' and created_at >= ${before} and created_at < ${from}) before, (select count(*)::int from events where type like 'whatsapp%' and created_at >= ${before} and created_at < ${from}) wa_before, (select count(distinct visitor)::int from events where type = 'page_view' and created_at >= ${today}) today, (select count(distinct visitor)::int from events where type = 'page_view' and created_at >= ${from}) period, (select count(*)::int from order_requests where not seen and expires_at > now()) requests`),
    q<{ day: string; visitors: number; wa: number }>(sql`select to_char(g, 'YYYY-MM-DD') as day, coalesce(e.visitors, 0)::int visitors, coalesce(e.wa, 0)::int wa from generate_series((now() at time zone ${TZ})::date - ${days - 1}::int, (now() at time zone ${TZ})::date, interval '1 day') g
      left join (select (created_at at time zone ${TZ})::date d, count(distinct visitor) filter (where type = 'page_view') visitors, count(*) filter (where type like 'whatsapp%') wa from events where created_at >= ${from} group by 1) e on e.d = g::date order by g`),
    q<{ type: string; n: number }>(sql`select type, count(*)::int n from events where created_at >= ${from} group by type`),
    top("view_item"), top("add_to_order_list"),
    q<{ k: string; n: number }>(sql`select source k, count(distinct visitor)::int n from events where type = 'page_view' and source <> '' and created_at >= ${from} group by 1 order by n desc limit 8`),
    q<{ k: string; n: number }>(sql`select country k, count(distinct visitor)::int n from events where type = 'page_view' and country <> '' and created_at >= ${from} group by 1 order by n desc limit 8`),
    q<{ k: string; n: number }>(sql`select device k, count(distinct visitor)::int n from events where type = 'page_view' and created_at >= ${from} group by 1 order by n desc`),
    q<{ k: string; n: number }>(sql`select lang k, count(distinct visitor)::int n from events where type = 'page_view' and created_at >= ${from} group by 1 order by n desc`),
  ]);
  return { products: p, visitors: v, byDay, count: (t: string) => byType.find((x) => x.type === t)?.n ?? 0, viewed, asked, sources, countries, devices, langs };
}
