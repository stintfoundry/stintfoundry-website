import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);

/** Keep search engines out until launch. Set NEXT_PUBLIC_ALLOW_INDEXING=true in production. */
export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

type Href = Parameters<typeof getPathname>[0]["href"];

export function absoluteUrl(href: Href, locale: Locale) {
  return siteUrl + getPathname({ href, locale });
}

/** Canonical URL plus hreflang alternates for every locale. */
export function localizedAlternates(href: Href, locale: Locale): Metadata["alternates"] {
  const languages = Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(href, l)]));

  return {
    canonical: absoluteUrl(href, locale),
    languages: { ...languages, "x-default": absoluteUrl(href, routing.defaultLocale) },
  };
}

/** Serialize JSON-LD safely for a <script> tag. */
export function jsonLd(data: Record<string, unknown>) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/** Default share image (public/og.png): the logo mark and the claim. */
export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Stint Foundry logo mark. Leave it on.",
};

/**
 * Open Graph for one page. A page's openGraph replaces the layout's whole
 * (Next.js doesn't merge it), so every page sends the full set: site name,
 * locale, title, description and the default image unless it has its own.
 */
export function pageOpenGraph(
  locale: string,
  title: string,
  description: string,
  images: OpenGraph["images"] = [OG_IMAGE],
): OpenGraph {
  const siteName = "Stint Foundry";
  return {
    type: "website",
    siteName,
    locale: locale === "es" ? "es_ES" : "en_GB",
    title: title === siteName ? title : `${title} | ${siteName}`,
    description,
    images,
  };
}
