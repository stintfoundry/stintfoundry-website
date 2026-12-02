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
