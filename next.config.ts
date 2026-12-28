import type { NextConfig } from "next";

/** Sitede yalnızca bu adreslerden kod ve veri yüklenir. Google Etiket Yöneticisi ile başka bir servis (Meta Pixel, Yandex Metrica) eklenirse adresi buraya da yazılmalıdır. Panelin daha sıkı kuralı src/proxy.ts dosyasındadır. */
const dev = process.env.NODE_ENV === "development", GOOGLE = "https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com";
const SITE_CSP = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://*.googletagmanager.com`, "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://*.public.blob.vercel-storage.com ${GOOGLE}`, "font-src 'self'", `connect-src 'self' ${GOOGLE}`, "frame-src 'self' https://www.googletagmanager.com https://www.google.com https://maps.google.com",
  "frame-ancestors 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Neon bağlı değilken geçici içerik bellek içi veritabanından okunur (src/lib/db/index.ts)
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingIncludes: { "/**": ["./drizzle/**", "./node_modules/@electric-sql/pglite/dist/*.{wasm,data}"] },
  experimental: { globalNotFound: true, serverActions: { bodySizeLimit: "4mb" } },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
      ],
    }, { source: "/((?!admin(?:/|$)).*)", headers: [{ key: "Content-Security-Policy", value: SITE_CSP }] }];
  },
};

export default nextConfig;
