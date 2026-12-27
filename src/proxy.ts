import { NextResponse, type NextRequest } from "next/server";
import { isLang } from "./lib/i18n/config";

/** Dil öneki olmayan adresleri tamamlar: / → /tr, /urunler → /tr/urunler. Daha önce dil seçildiyse o dil kullanılır. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (isLang(pathname.split("/")[1])) return NextResponse.next();
  const saved = req.cookies.get("dil")?.value, url = req.nextUrl.clone();
  url.pathname = `/${isLang(saved) ? saved : "tr"}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url, 307);
}
export const config = { matcher: ["/((?!api|admin|medya|_next|_vercel|.*\\.).*)"] };
