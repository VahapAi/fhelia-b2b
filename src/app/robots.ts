import type { MetadataRoute } from "next";
import { origin } from "@/lib/origin";

/** Yayına kapalı sitede sayfalar "noindex" taşır; arama motorunun bunu görebilmesi için tarama açık kalır. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/*/liste/"] }, sitemap: `${origin()}/sitemap.xml` };
}
