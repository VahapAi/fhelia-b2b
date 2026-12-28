import { NextResponse, type NextRequest } from "next/server";
import { isLang } from "./lib/i18n/config";

/** Panelde yalnızca sunucunun o istek için imzaladığı kod çalışır; bir metin alanından sızan kod çalışmaz, veri başka siteye gönderilemez. */
function panel(req: NextRequest) {
  const nonce = btoa(crypto.randomUUID()), dev = process.env.NODE_ENV === "development", headers = new Headers(req.headers);
  const csp = ["default-src 'self'", `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
    "font-src 'self'", "connect-src 'self'", "frame-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join("; ");
  headers.set("content-security-policy", csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("content-security-policy", csp);
  return res;
}
/** Dil öneki olmayan adresleri tamamlar: / → /tr, /urunler → /tr/urunler. Daha önce dil seçildiyse o dil kullanılır. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl, first = pathname.split("/")[1];
  if (first === "admin") return panel(req);
  if (isLang(first)) return NextResponse.next();
  const saved = req.cookies.get("dil")?.value, url = req.nextUrl.clone();
  url.pathname = `/${isLang(saved) ? saved : "tr"}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url, 307);
}
export const config = { matcher: ["/((?!api|admin|medya|_next|_vercel|.*\\.).*)", "/admin", "/admin/:path*"] };
