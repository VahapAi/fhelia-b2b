/** Sitenin dışarıdan görünen adresi: paylaşım bağlantıları, SEO ve WhatsApp mesajları bunu kullanır. */
export const origin = () => {
  const own = process.env.SITE_URL?.replace(/\/+$/, "");
  if (own) return own;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return vercel ? `https://${vercel}` : `http://localhost:${process.env.PORT ?? 3000}`;
};
