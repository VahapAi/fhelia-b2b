/** Tabloların tek kaynağı. Değiştirdikten sonra `npm run db:degisiklik` çalıştırın ve oluşan dosyayı da kaydedin.
 *  Her tabloda satır güvenliği (RLS) açıktır ve hiç izin tanımlanmaz: tablolara yalnızca sunucunun bağlantısı erişir. */
import { sql } from "drizzle-orm";
import { bigint, bigserial, boolean, check, date, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp, unique, uniqueIndex, type AnyPgColumn } from "drizzle-orm/pg-core";
import type { Currency, CustomerStage, Method, OrderLine, OrderStatus, Source, StockUse } from "../crm.ts";
import type { L10n, Lang } from "../i18n/config.ts";
import type { Faq, ListItem, PackItem, Role, SaleUnit, Season, Status } from "../types.ts";

const l10n = (name: string) => jsonb(name).$type<L10n>().notNull().default({});
/** Makinenin son çevirisi ve çevirdiği Türkçe metin (alan → diller). Bundan farklı duran çeviri elle yazılmıştır, otomatik değişmez. */
const auto = () => jsonb("auto").$type<Record<string, L10n>>().notNull().default({});
const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updated = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

export const colors = pgTable("colors", {
  id: serial("id").primaryKey(), slug: text("slug").notNull().unique(), name: l10n("name"), hex: text("hex").notNull(), position: integer("position").notNull().default(0), auto: auto(),
}).enableRLS();

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(), parentId: integer("parent_id").references((): AnyPgColumn => categories.id, { onDelete: "restrict" }),
  slug: text("slug").notNull(), name: l10n("name"), intro: l10n("intro"), image: text("image").notNull().default(""),
  seoTitle: l10n("seo_title"), seoDescription: l10n("seo_description"), position: integer("position").notNull().default(0), visible: boolean("visible").notNull().default(true), auto: auto(),
}, (t) => [unique("categories_parent_slug").on(t.parentId, t.slug).nullsNotDistinct()]).enableRLS();

export const collections = pgTable("collections", {
  id: serial("id").primaryKey(), slug: text("slug").notNull().unique(), name: l10n("name"), intro: l10n("intro"), image: text("image").notNull().default(""),
  seoTitle: l10n("seo_title"), seoDescription: l10n("seo_description"), position: integer("position").notNull().default(0), visible: boolean("visible").notNull().default(true), auto: auto(),
}).enableRLS();

export const products = pgTable("products", {
  id: serial("id").primaryKey(), slug: text("slug").notNull().unique(), code: text("code").notNull().unique(),
  categoryId: integer("category_id").notNull().references(() => categories.id, { onDelete: "restrict" }),
  status: text("status").$type<Status>().notNull().default("taslak"), season: text("season").$type<Season>().notNull().default("dort-mevsim"),
  name: l10n("name"), description: l10n("description"), fabric: l10n("fabric"), care: l10n("care"), seoTitle: l10n("seo_title"), seoDescription: l10n("seo_description"), auto: auto(),
  keywords: text("keywords").notNull().default(""), searchText: text("search_text").notNull().default(""),
  saleUnit: text("sale_unit").$type<SaleUnit>().notNull().default("adet"), pack: jsonb("pack").$type<PackItem[]>().notNull().default([]), minOrder: integer("min_order").notNull().default(1),
  madeToOrder: boolean("made_to_order").notNull().default(false), newMode: text("new_mode").$type<"oto" | "evet" | "hayir">().notNull().default("oto"),
  bestSeller: boolean("best_seller").notNull().default(false), position: integer("position").notNull().default(0),
  publishedAt: timestamp("published_at", { withTimezone: true }), createdAt: created(), updatedAt: updated(),
}, (t) => [
  index("products_status").on(t.status, t.publishedAt), index("products_category").on(t.categoryId),
  check("products_status_ok", sql`${t.status} in ('taslak','yayinda','arsiv')`), check("products_unit_ok", sql`${t.saleUnit} in ('seri','adet')`), check("products_min_ok", sql`${t.minOrder} > 0`),
]).enableRLS();

export const productColors = pgTable("product_colors", {
  id: serial("id").primaryKey(), productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  colorId: integer("color_id").notNull().references(() => colors.id, { onDelete: "restrict" }),
  /** Satış birimi cinsinden: seri satışta seri, adet satışta adet */
  stock: integer("stock").notNull().default(0), soldOutSizes: text("sold_out_sizes").array().notNull().default([]), position: integer("position").notNull().default(0),
}, (t) => [unique("product_colors_one").on(t.productId, t.colorId), check("product_colors_stock_ok", sql`${t.stock} >= 0`)]).enableRLS();

export const productImages = pgTable("product_images", {
  id: serial("id").primaryKey(), productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  colorId: integer("color_id").references(() => colors.id, { onDelete: "set null" }), url: text("url").notNull(), position: integer("position").notNull().default(0),
}, (t) => [index("product_images_product").on(t.productId, t.position)]).enableRLS();

export const collectionProducts = pgTable("collection_products", {
  collectionId: integer("collection_id").notNull().references(() => collections.id, { onDelete: "cascade" }),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }), position: integer("position").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.collectionId, t.productId] }), index("collection_products_product").on(t.productId)]).enableRLS();

/** ayarlar, site-taslak, site-yayin */
export const documents = pgTable("documents", { key: text("key").primaryKey(), data: jsonb("data").notNull(), rev: integer("rev").notNull().default(1), updatedAt: updated() }).enableRLS();
export const siteVersions = pgTable("site_versions", { id: serial("id").primaryKey(), data: jsonb("data").notNull(), author: text("author").notNull().default(""), createdAt: created() }).enableRLS();

export const pages = pgTable("pages", {
  id: serial("id").primaryKey(), slug: text("slug").notNull().unique(), kind: text("kind").$type<"kurumsal" | "yasal">().notNull().default("kurumsal"),
  title: l10n("title"), body: l10n("body"), faqs: jsonb("faqs").$type<Faq[]>().notNull().default([]), seoTitle: l10n("seo_title"), seoDescription: l10n("seo_description"),
  visible: boolean("visible").notNull().default(true), needsReview: boolean("needs_review").notNull().default(false), position: integer("position").notNull().default(0), updatedAt: updated(),
}).enableRLS();

export const media = pgTable("media", {
  id: serial("id").primaryKey(), url: text("url").notNull().unique(), name: text("name").notNull().default(""), width: integer("width").notNull().default(0), height: integer("height").notNull().default(0), size: integer("size").notNull().default(0), createdAt: created(),
}).enableRLS();

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(), email: text("email").notNull().unique(), name: text("name").notNull(), role: text("role").$type<Role>().notNull().default("izleyici"),
  passwordHash: text("password_hash").notNull(), active: boolean("active").notNull().default(true), createdAt: created(), lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
}, (t) => [check("admin_users_role_ok", sql`${t.role} in ('yonetici','editor','izleyici')`)]).enableRLS();
/** id, çerezdeki anahtarın özetidir; anahtarın kendisi saklanmaz */
export const adminSessions = pgTable("admin_sessions", {
  id: text("id").primaryKey(), userId: integer("user_id").notNull().references(() => adminUsers.id, { onDelete: "cascade" }), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(), createdAt: created(),
}).enableRLS();
export const rateLimits = pgTable("rate_limits", { key: text("key").primaryKey(), count: integer("count").notNull().default(0), resetAt: timestamp("reset_at", { withTimezone: true }).notNull() }).enableRLS();

/** Panel istatistikleri. visitor günlük değişen bir özettir; IP adresi saklanmaz. */
export const events = pgTable("events", {
  id: bigserial("id", { mode: "number" }).primaryKey(), type: text("type").notNull(), productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  lang: text("lang").notNull().default(""), country: text("country").notNull().default(""), source: text("source").notNull().default(""), device: text("device").notNull().default(""), visitor: text("visitor").notNull(), createdAt: created(),
}, (t) => [index("events_type_time").on(t.type, t.createdAt), index("events_product").on(t.productId)]).enableRLS();

/** Popüler aramalar. Yalnızca katalogda karşılığı olan sözcükler, kişi bilgisi olmadan sayılır. */
export const searchTerms = pgTable("search_terms", { term: text("term").notNull(), lang: text("lang").notNull(), hits: integer("hits").notNull().default(1), updatedAt: updated() }, (t) => [primaryKey({ columns: [t.term, t.lang] })]).enableRLS();

export const orderRequests = pgTable("order_requests", {
  token: text("token").primaryKey(), lang: text("lang").notNull(), items: jsonb("items").$type<ListItem[]>().notNull(), seen: boolean("seen").notNull().default(false), createdAt: created(), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (t) => [index("order_requests_time").on(t.createdAt)]).enableRLS();

/* ── Müşteri ve sipariş defteri: yalnızca panelde görünür. Tutarlar kuruş (sent) olarak tam sayıdır. ── */
const money = (name: string) => bigint(name, { mode: "number" }).notNull().default(0);
export const customers = pgTable("customers", {
  id: serial("id").primaryKey(), name: text("name").notNull(), contact: text("contact").notNull().default(""), phone: text("phone").notNull().default(""),
  /** Ülke koduyla, yalnızca rakam. Aynı kişinin iki kez açılmasını önler. */
  phoneKey: text("phone_key").notNull().default(""), email: text("email").notNull().default(""), lang: text("lang").$type<Lang>().notNull().default("tr"),
  country: text("country").notNull().default(""), city: text("city").notNull().default(""), address: text("address").notNull().default(""), taxOffice: text("tax_office").notNull().default(""), taxNo: text("tax_no").notNull().default(""),
  stage: text("stage").$type<CustomerStage>().notNull().default("aday"), source: text("source").$type<Source>().notNull().default("whatsapp"), currency: text("currency").$type<Currency>().notNull().default("TRY"),
  followOn: date("follow_on", { mode: "string" }), followNote: text("follow_note").notNull().default(""), searchText: text("search_text").notNull().default(""), author: text("author").notNull().default(""), createdAt: created(), updatedAt: updated(),
}, (t) => [uniqueIndex("customers_phone").on(t.phoneKey).where(sql`${t.phoneKey} <> ''`), index("customers_follow").on(t.followOn), check("customers_stage_ok", sql`${t.stage} in ('aday','aktif','pasif')`)]).enableRLS();
export const customerNotes = pgTable("customer_notes", {
  id: serial("id").primaryKey(), customerId: integer("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }), text: text("text").notNull(), author: text("author").notNull().default(""), createdAt: created(),
}, (t) => [index("customer_notes_customer").on(t.customerId, t.createdAt)]).enableRLS();
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(), customerId: integer("customer_id").notNull().references(() => customers.id, { onDelete: "restrict" }), status: text("status").$type<OrderStatus>().notNull().default("yeni"),
  orderedOn: date("ordered_on", { mode: "string" }).notNull(), currency: text("currency").$type<Currency>().notNull().default("TRY"), items: jsonb("items").$type<OrderLine[]>().notNull(),
  discount: money("discount"), shipping: money("shipping"), /** Sunucuda hesaplanır */ total: money("total"), pieces: integer("pieces").notNull().default(0),
  carrier: text("carrier").notNull().default(""), tracking: text("tracking").notNull().default(""), note: text("note").notNull().default(""),
  /** Sitedeki paylaşılan listeden açıldıysa o listenin anahtarı */
  request: text("request"), /** Boşsa sipariş stoğa dokunmamıştır (onaysız ya da stok takibi kapalıyken onaylandı) */ stockUse: jsonb("stock_use").$type<StockUse[]>(), author: text("author").notNull().default(""), createdAt: created(), updatedAt: updated(),
}, (t) => [index("orders_customer").on(t.customerId), index("orders_status").on(t.status, t.orderedOn), uniqueIndex("orders_request").on(t.request), check("orders_status_ok", sql`${t.status} in ('yeni','onaylandi','hazirlaniyor','kargoda','teslim','iptal')`), check("orders_total_ok", sql`${t.total} >= 0`)]).enableRLS();
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(), customerId: integer("customer_id").notNull().references(() => customers.id, { onDelete: "restrict" }), orderId: integer("order_id").references(() => orders.id, { onDelete: "set null" }),
  amount: money("amount"), currency: text("currency").$type<Currency>().notNull(), method: text("method").$type<Method>().notNull().default("havale"), paidOn: date("paid_on", { mode: "string" }).notNull(), note: text("note").notNull().default(""), author: text("author").notNull().default(""), createdAt: created(),
}, (t) => [index("payments_customer").on(t.customerId), index("payments_order").on(t.orderId), check("payments_amount_ok", sql`${t.amount} > 0`)]).enableRLS();
