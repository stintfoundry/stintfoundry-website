import createMiddleware from "next-intl/middleware";
import { NextRequest } from "next/server";
import { routing } from "./i18n/routing";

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
  const headers = new Headers(request.headers);
  headers.delete("accept-language");
  return handleI18n(new NextRequest(request, { headers }));
}

export const config = {
  // Everything except API routes, Next.js internals and files with an extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
