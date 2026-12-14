import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { OPEN_ROUTES, PREVIEW_COOKIE, SITE_LOCKED } from "./lib/site-lock";

const handleI18n = createMiddleware(routing);

/**
 * Redirects "/" to the visitor's locale and maps localized URLs
 * (e.g. /es/tienda) to the internal routes (/es/shop).
 *
 * The site opens in English wherever it's viewed from: the browser's
 * Accept-Language is ignored, so only the locale cookie (set when the
 * visitor switches language) or the URL can choose Spanish.
 */
export default function proxy(request: NextRequest) {
  if (SITE_LOCKED) {
    const locked = waitlistGate(request);
    if (locked) return locked;
  }

  const headers = new Headers(request.headers);
  headers.delete("accept-language");
  return handleI18n(new NextRequest(request, { headers }));
}

/** Public URLs (both locales) of the routes open while the site is locked. */
const openPaths = new Set(
  routing.locales.flatMap((locale) =>
    OPEN_ROUTES.map((route) => {
      const path = routing.pathnames[route];
      const localized = typeof path === "string" ? path : path[locale];
      return localized === "/" ? `/${locale}` : `/${locale}${localized}`;
    }),
  ),
);

/**
 * Waitlist mode (lib/site-lock.ts): handles ?preview=, lets through the open
 * pages and browsers with the preview cookie, and sends everything else home.
 * Returns nothing when the request may go on.
 */
function waitlistGate(request: NextRequest): NextResponse | undefined {
  const token = process.env.PREVIEW_TOKEN;
  const { pathname, searchParams } = request.nextUrl;
  const preview = searchParams.get("preview");

  if (preview !== null) {
    const clean = request.nextUrl.clone();
    clean.searchParams.delete("preview");
    const response = NextResponse.redirect(clean);
    if (preview === "off") response.cookies.delete(PREVIEW_COOKIE);
    else if (token && preview === token) {
      response.cookies.set(PREVIEW_COOKIE, token, {
        path: "/",
        maxAge: 60 * 60 * 24 * 60,
        sameSite: "lax",
        secure: request.nextUrl.protocol === "https:",
      });
    }
    return response;
  }

  if (token && request.cookies.get(PREVIEW_COOKIE)?.value === token) return;
  if (pathname === "/" || openPaths.has(pathname.replace(/\/$/, ""))) return;

  const segment = pathname.split("/")[1];
  const locale = routing.locales.find((l) => l === segment) ?? routing.defaultLocale;
  return NextResponse.redirect(new URL(`/${locale}`, request.url));
}

export const config = {
  // Everything except API routes, PostHog's /ingest (next.config.ts), Next.js
  // internals and files with an extension.
  matcher: "/((?!api|ingest|_next|_vercel|.*\\..*).*)",
};
