import { defineRouting } from "next-intl/routing";

/**
 * Locales and localized URLs.
 *
 * Keys are the internal routes (folders under `src/app/[locale]`),
 * values are the public URLs per locale. English is the default; Spanish only
 * when the visitor picks it (remembered in the locale cookie).
 */
export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "en",
  localePrefix: "always",
  pathnames: {
    "/": "/",
    "/shop": { es: "/tienda", en: "/shop" },
    "/products/[handle]": {
      es: "/productos/[handle]",
      en: "/products/[handle]",
    },
    "/about": { es: "/sobre-nosotros", en: "/about" },
    "/contact": { es: "/contacto", en: "/contact" },
    "/notify": { es: "/avisame", en: "/notify" },
    "/faq": { es: "/preguntas-frecuentes", en: "/faq" },
    "/size-guide": { es: "/guia-de-tallas", en: "/size-guide" },
    "/shipping": { es: "/envios", en: "/shipping" },
    "/legal/notice": { es: "/legal/aviso-legal", en: "/legal/legal-notice" },
    "/legal/privacy": { es: "/legal/privacidad", en: "/legal/privacy" },
    "/legal/cookies": { es: "/legal/cookies", en: "/legal/cookies" },
    "/legal/terms": {
      es: "/legal/condiciones-de-venta",
      en: "/legal/terms-of-sale",
    },
    "/legal/returns": {
      es: "/legal/devoluciones-y-garantia",
      en: "/legal/returns-and-warranty",
    },
  },
});

export type Locale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;

/** Static routes, used by the sitemap. Dynamic routes are added separately. */
export const staticPathnames = Object.keys(routing.pathnames).filter(
  (pathname) => !pathname.includes("["),
) as Exclude<AppPathname, "/products/[handle]">[];
