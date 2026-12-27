import "server-only";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;
/** Gerçek veritabanı bağlı mı? Değilse site geçici içerikle açılır, panel ve kayıt gerektiren işlemler kapalı kalır. */
export const hasDb = () => !!process.env.DATABASE_URL;

async function connect(): Promise<DB> {
  if (hasDb()) {
    const [{ drizzle }, { Pool }, { attachDatabasePool }] = await Promise.all([import("drizzle-orm/node-postgres"), import("pg"), import("@vercel/functions")]);
    const pool = new Pool({ connectionString: process.env.DATABASE_URL!.replace(/sslmode=(require|prefer|verify-ca)\b/, "sslmode=verify-full"), max: 5, idleTimeoutMillis: 5000 });
    attachDatabasePool(pool);
    return drizzle(pool, { schema }) as unknown as DB;
  }
  const [{ PGlite }, { drizzle }, { migrate }, { seed }] = await Promise.all([import("@electric-sql/pglite"), import("drizzle-orm/pglite"), import("drizzle-orm/pglite/migrator"), import("../seed/run")]);
  const memory = drizzle(new PGlite(), { schema });
  await migrate(memory, { migrationsFolder: "drizzle" });
  await seed(memory as never);
  return memory as unknown as DB;
}

const store = globalThis as unknown as { __db?: Promise<DB> };
/** Bağlantı süreç başına bir kez kurulur; kurulamazsa sonraki istek yeniden dener. */
export const db = () => (store.__db ??= connect().catch((e) => { store.__db = undefined; throw e; }));
export * from "./schema";
