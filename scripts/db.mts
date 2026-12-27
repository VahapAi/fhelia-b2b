/** Derlemeden önce çalışır: bekleyen tablo değişikliklerini uygular, veritabanı boşsa başlangıç içeriğini bir kez yükler. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { seed } from "../src/lib/seed/run.ts";

/** Başka bir projenin veritabanı bağlanmışsa (örneğin perakende mağaza) hiçbir şeye dokunmadan durur. Bu sitenin veritabanı ilk değişikliğin özetinden tanınır. */
async function guard(client: Client) {
  const { rows } = await client.query<{ name: string }>("select tablename as name from pg_tables where schemaname = 'public' order by 1");
  if (!rows.length) return;
  const first = createHash("sha256").update(readFileSync("drizzle/0000_ilk.sql", "utf8")).digest("hex"), { rows: [log] } = await client.query<{ name: string | null }>("select to_regclass('drizzle.__drizzle_migrations')::text as name");
  const ours = log.name && (await client.query("select 1 from drizzle.__drizzle_migrations where hash = $1", [first])).rowCount;
  if (!ours) throw new Error(`Bu veritabanı başka bir projeye ait görünüyor, dokunulmadı. Tablolar: ${rows.slice(0, 12).map((r) => r.name).join(", ")}`);
}

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) console.log("Veritabanı bağlı değil: tablolar atlandı, site geçici içerikle derlenecek.");
else {
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    // Aynı anda çalışan iki derleme birbirini beklesin
    await client.query("select pg_advisory_lock(424243)");
    await guard(client);
    const db = drizzle(client);
    await migrate(db, { migrationsFolder: "drizzle" });
    console.log((await seed(db)) ? "Tablolar kuruldu, başlangıç içeriği yüklendi." : "Veritabanı güncel.");
  } finally { await client.end(); }
}
