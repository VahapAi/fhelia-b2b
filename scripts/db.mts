/** Derlemeden önce çalışır: bekleyen tablo değişikliklerini uygular, veritabanı boşsa başlangıç içeriğini bir kez yükler. */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { seed } from "../src/lib/seed/run.ts";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) console.log("Veritabanı bağlı değil: tablolar atlandı, site geçici içerikle derlenecek.");
else {
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    // Aynı anda çalışan iki derleme birbirini beklesin
    await client.query("select pg_advisory_lock(424243)");
    const db = drizzle(client);
    await migrate(db, { migrationsFolder: "drizzle" });
    console.log((await seed(db)) ? "Tablolar kuruldu, başlangıç içeriği yüklendi." : "Veritabanı güncel.");
  } finally { await client.end(); }
}
