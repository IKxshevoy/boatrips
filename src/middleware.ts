import { type Locale, locales } from "@/lib/locales";
import createMiddleware from "next-intl/middleware";
import { type NextRequest, type NextResponse } from "next/server";

const nextIntlMiddleware = createMiddleware({
  locales,
  defaultLocale: "en" satisfies Locale,
  localePrefix: "always",
  // hreflang is already emitted in <head> with absolute www URLs (see
  // lib/seo). The middleware's Link header is built from the upstream host
  // behind nginx (http://127.0.0.1:…), which sent Google conflicting,
  // internal hreflang targets.
  alternateLinks: false,
});

export default function (req: NextRequest): NextResponse {
  return nextIntlMiddleware(req);
}

export const config = {
  // match only internationalized pathnames
  matcher: [
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next` or `/_vercel`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    "/((?!api|_next|_vercel|.*\\..*).*)",
  ],
};